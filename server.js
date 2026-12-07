const http = require("http");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { getDefaultData, svgCard } = require("./default-data");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_DIR = path.join(__dirname, "data");
const STATE_FILE = path.join(DATA_DIR, "game-state.json");
const UPLOADS_DIR = path.join(PUBLIC_DIR, "uploads");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// ======================================================
// ВСТРОЕННЫЙ RFC 6455 WEBSOCKET СЕРВЕР (БЕЗ NPM-ПАКЕТОВ)
// ======================================================
const wsClients = new Set();

function encodeWsBuffer(payload, opcode = 0x01) {
  const buf = Buffer.isBuffer(payload) ? payload : Buffer.from(payload || "", "utf8");
  const len = buf.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(len, 6);
  }
  return Buffer.concat([header, buf]);
}

function encodeWsFrame(str) {
  return encodeWsBuffer(Buffer.from(str, "utf8"), 0x01);
}

function attachWebSocket(server, onMessage, onConnect) {
  server.on("upgrade", (req, socket) => {
    const key = req.headers["sec-websocket-key"];
    if (!key) {
      socket.destroy();
      return;
    }
    const acceptKey = crypto
      .createHash("sha1")
      .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
      .digest("base64");

    socket.write(
      "HTTP/1.1 101 Switching Protocols\r\n" +
        "Upgrade: websocket\r\n" +
        "Connection: Upgrade\r\n" +
        `Sec-WebSocket-Accept: ${acceptKey}\r\n\r\n`
    );

    socket.isAlive = true;
    wsClients.add(socket);
    if (onConnect) onConnect(socket);

    let buffer = Buffer.alloc(0);
    let fragOpcode = null;
    let fragChunks = [];

    socket.on("data", (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);

      while (buffer.length >= 2) {
        const firstByte = buffer[0];
        const secondByte = buffer[1];
        const fin = Boolean(firstByte & 0x80);
        const opcode = firstByte & 0x0f;
        const isMasked = Boolean(secondByte & 0x80);
        let payloadLen = secondByte & 0x7f;
        let offset = 2;

        if (payloadLen === 126) {
          if (buffer.length < 4) return;
          payloadLen = buffer.readUInt16BE(2);
          offset = 4;
        } else if (payloadLen === 127) {
          if (buffer.length < 10) return;
          payloadLen = buffer.readUInt32BE(6);
          offset = 10;
        }

        const maskOffset = offset;
        if (isMasked) offset += 4;

        if (buffer.length < offset + payloadLen) return;

        const payload = Buffer.alloc(payloadLen);
        if (isMasked) {
          const mask = buffer.subarray(maskOffset, maskOffset + 4);
          for (let i = 0; i < payloadLen; i++) {
            payload[i] = buffer[offset + i] ^ mask[i % 4];
          }
        } else {
          buffer.copy(payload, 0, offset, offset + payloadLen);
        }

        buffer = buffer.subarray(offset + payloadLen);

        // Close frame
        if (opcode === 0x08) {
          wsClients.delete(socket);
          socket.end();
          return;
        }

        // Ping frame -> echo payload in Pong (RFC 6455 §5.5.3)
        if (opcode === 0x09) {
          socket.write(encodeWsBuffer(payload.subarray(0, 125), 0x0a));
          continue;
        }

        // Pong frame
        if (opcode === 0x0a) {
          socket.isAlive = true;
          continue;
        }

        if (opcode === 0x01) {
          if (fin) {
            fragOpcode = null;
            fragChunks = [];
            onMessage(payload.toString("utf8"), socket);
          } else {
            fragOpcode = 0x01;
            fragChunks = [payload];
          }
        } else if (opcode === 0x00 && fragOpcode === 0x01) {
          fragChunks.push(payload);
          if (fin) {
            const fullText = Buffer.concat(fragChunks).toString("utf8");
            fragOpcode = null;
            fragChunks = [];
            onMessage(fullText, socket);
          }
        }
      }
    });

    socket.on("close", () => wsClients.delete(socket));
    socket.on("error", () => wsClients.delete(socket));
  });
}

// ======================================================
// ЛОГИКА ИГРЫ И СОХРАНЕНИЯ СОСТОЯНИЯ
// ======================================================
function parsePoints(val, fallback = 100) {
  if (val === "" || val === null || val === undefined) return fallback;
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
}

function buildLetterPool(word) {
  const clean = (word || "ENGLISH").toUpperCase().replace(/[^A-Z]/g, "");
  const letters = clean.split("");
  const alphabet = "AEIOURSTLNMDCPBGHJKFVWXYZ";
  const targetLen = Math.max(12, letters.length + 4);
  let i = 0;
  while (letters.length < targetLen) {
    const candidate = alphabet[(clean.charCodeAt(i % clean.length) + i * 7) % alphabet.length];
    letters.push(candidate);
    i++;
  }
  for (let j = letters.length - 1; j > 0; j--) {
    const k = (j * 17 + clean.charCodeAt(0)) % (j + 1);
    const tmp = letters[j];
    letters[j] = letters[k];
    letters[k] = tmp;
  }
  return letters;
}

function saveState(state) {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch (err) {
    console.error("Ошибка сохранения состояния:", err.message);
  }
}

function getR4WordsPerPlayer(r4) {
  return Math.max(1, Number(r4?.wordsPerPlayer) || 10);
}

function getR4PlayersPerTeam(r4) {
  return Math.max(1, Number(r4?.playersPerTeam) || 3);
}

function getR4BlockCount(r4) {
  const total = (r4?.printableCards || []).length;
  if (total === 0) return 0;
  return Math.ceil(total / getR4WordsPerPlayer(r4));
}

function getR4BlockRange(r4, blockIdx) {
  const wpp = getR4WordsPerPlayer(r4);
  const total = (r4?.printableCards || []).length;
  const safeBlock = Math.max(0, Math.min(Math.max(0, getR4BlockCount(r4) - 1), Number(blockIdx) || 0));
  const start = safeBlock * wpp;
  const end = Math.min(total, start + wpp);
  return { blockIndex: safeBlock, start, end, count: Math.max(0, end - start) };
}

function getR4CardPoints(card, settings) {
  const basePts = Number(settings?.round4PointsPerWord) || 100;
  const bonusPts = Number(settings?.round4BonusPoints) || basePts * 2;
  if (!card) return basePts;
  if (card.points !== undefined && card.points !== null && !isNaN(Number(card.points)) && Number(card.points) > 0) {
    return Number(card.points);
  }
  return card.bonus ? bonusPts : basePts;
}

function getR4BlockMeta(r4, blockIdx, teams) {
  const playersPerTeam = getR4PlayersPerTeam(r4);
  const { start } = getR4BlockRange(r4, blockIdx);
  const firstCard = (r4.printableCards || [])[start];
  const teamIndex =
    typeof firstCard?.teamIndex === "number"
      ? firstCard.teamIndex
      : Math.floor(blockIdx / playersPerTeam);
  const playerNumber =
    typeof firstCard?.playerNumber === "number"
      ? firstCard.playerNumber
      : (blockIdx % playersPerTeam) + 1;
  const team = Array.isArray(teams) && teams.length > 0 ? teams[teamIndex % teams.length] : null;
  return {
    blockIndex: blockIdx,
    blockNumber: blockIdx + 1,
    teamIndex,
    playerNumber,
    team
  };
}

function syncActiveTeamToR4Block(blockIdx) {
  const meta = getR4BlockMeta(gameState.round4, blockIdx, gameState.teams);
  if (meta.team) {
    gameState.settings.activeTeamId = meta.team.id;
  }
}

function normalizeRound4State(r4) {
  if (!r4 || typeof r4 !== "object") return;
  r4.timerRunning = false;
  if (!Array.isArray(r4.printableCards)) r4.printableCards = [];
  if (!Array.isArray(r4.history)) r4.history = [];
  if (!Array.isArray(r4.usedWordIndices)) r4.usedWordIndices = [];
  if (!Array.isArray(r4.completedBlocks)) r4.completedBlocks = [];
  if (!Array.isArray(r4.currentTurnActions)) r4.currentTurnActions = [];
  if (typeof r4.wordsPerPlayer !== "number" || r4.wordsPerPlayer < 1) r4.wordsPerPlayer = 10;
  if (typeof r4.playersPerTeam !== "number" || r4.playersPerTeam < 1) r4.playersPerTeam = 3;
  if (typeof r4.currentTurnSkippedCount !== "number") r4.currentTurnSkippedCount = 0;
  if (typeof r4.turnCompleted !== "boolean") r4.turnCompleted = false;
  if (typeof r4.wordVisible !== "boolean") r4.wordVisible = false;
  if (typeof r4.showTranslationOnBoard !== "boolean") r4.showTranslationOnBoard = true;
  if (typeof r4.showHintsOnBoard !== "boolean") r4.showHintsOnBoard = true;

  const wpp = getR4WordsPerPlayer(r4);
  const ppt = getR4PlayersPerTeam(r4);
  r4.printableCards = r4.printableCards.map((c, idx) => {
    const bIdx = Math.floor(idx / wpp);
    const posInBlock = idx % wpp;
    const isBonus = typeof c.bonus === "boolean" ? c.bonus : posInBlock === wpp - 1;
    const pts =
      c.points !== undefined && c.points !== null && !isNaN(Number(c.points)) && Number(c.points) > 0
        ? Number(c.points)
        : isBonus
          ? 200
          : 100;
    return {
      word: String(c.word || "").trim().toUpperCase(),
      translation: String(c.translation || ""),
      hints: String(c.hints || ""),
      points: pts,
      bonus: isBonus,
      blockIndex: bIdx,
      teamIndex: typeof c.teamIndex === "number" ? c.teamIndex : Math.floor(bIdx / ppt),
      playerNumber: typeof c.playerNumber === "number" ? c.playerNumber : (bIdx % ppt) + 1
    };
  });

  const blockCount = getR4BlockCount(r4);
  if (typeof r4.currentBlockIndex !== "number" || r4.currentBlockIndex < 0 || r4.currentBlockIndex >= Math.max(1, blockCount)) {
    r4.currentBlockIndex = 0;
  }
  r4.completedBlocks = r4.completedBlocks.filter((b) => typeof b === "number" && b >= 0 && b < blockCount);
  r4.usedWordIndices = r4.usedWordIndices.filter((i) => typeof i === "number" && i >= 0 && i < r4.printableCards.length);
  if (typeof r4.currentWordIndex !== "number" || r4.currentWordIndex < 0 || r4.currentWordIndex >= r4.printableCards.length) {
    r4.currentWordIndex = getR4BlockRange(r4, r4.currentBlockIndex).start;
  }
}

function getNextUnusedR4WordInBlock(r4, blockIdx, fromIndex) {
  const { start, end } = getR4BlockRange(r4, blockIdx);
  const count = end - start;
  if (count <= 0) return -1;
  const used = new Set(r4.usedWordIndices || []);
  const relFrom = fromIndex >= start && fromIndex < end ? fromIndex - start : -1;
  for (let offset = 1; offset <= count; offset++) {
    const candidate = start + ((relFrom + offset) % count);
    if (!used.has(candidate)) return candidate;
  }
  return -1;
}

function getNextR4BlockIndex(r4, fromBlockIdx) {
  const blockCount = getR4BlockCount(r4);
  if (blockCount <= 1) return 0;
  const completed = new Set(r4.completedBlocks || []);
  for (let offset = 1; offset <= blockCount; offset++) {
    const candidate = (fromBlockIdx + offset) % blockCount;
    if (!completed.has(candidate)) return candidate;
  }
  return (fromBlockIdx + 1) % blockCount;
}

const LEGACY_R3_TITLES = new Set([
  "GRAMMAR BASICS",
  "EVERYDAY WORDS",
  "TRANSLATE IT",
  "EASY RIDDLES"
]);

function normalizeR3TitleForMatch(title) {
  return String(title || "")
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "")
    .replace(/[!?.]+$/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function isLegacyDefaultR3Categories(categories) {
  if (!Array.isArray(categories) || categories.length !== LEGACY_R3_TITLES.size) return false;
  const titles = new Set(categories.map((c) => normalizeR3TitleForMatch(c?.title)));
  if (titles.size !== LEGACY_R3_TITLES.size) return false;
  for (const t of LEGACY_R3_TITLES) {
    if (!titles.has(t)) return false;
  }
  return true;
}

function normalizeRound3Question(q, idx = 0, isBackup = false) {
  const questionText = String(q?.question || "");
  const qImg = String(q?.questionImage || "").trim();
  const aImg = String(q?.answerImage || "").trim();
  let layout = String(q?.mediaLayout || "").trim();
  if (!["text", "side", "frame"].includes(layout)) {
    if (qImg || aImg) {
      layout = questionText.trim().length <= 80 ? "frame" : "side";
    } else {
      layout = "text";
    }
  }
  const normalized = {
    id: q?.id || `${isBackup ? "r3_backup" : "q"}_${Date.now()}_${idx}`,
    points: parsePoints(q?.points, isBackup ? 200 : (idx + 1) * 100),
    question: questionText,
    translation: String(q?.translation || ""),
    answer: String(q?.answer || ""),
    questionImage: qImg,
    answerImage: aImg,
    mediaLayout: layout,
    opened: Boolean(q?.opened),
    wonByTeamId: q?.wonByTeamId || null
  };
  if (isBackup) {
    normalized.categoryTitle = String(q?.categoryTitle || "Запасной вопрос");
  }
  return normalized;
}

function normalizeRound3State(r3) {
  if (!r3 || typeof r3 !== "object") return;
  if (!Array.isArray(r3.categories)) r3.categories = [];
  if (!Array.isArray(r3.backupQuestions)) r3.backupQuestions = [];
  if (typeof r3.showAnswerOnBoard !== "boolean") r3.showAnswerOnBoard = false;

  r3.categories = r3.categories.map((cat, cIdx) => ({
    id: cat?.id || `cat_${Date.now()}_${cIdx}`,
    title: String(cat?.title || `Category ${cIdx + 1}`),
    questions: Array.isArray(cat?.questions)
      ? cat.questions.map((q, qIdx) => normalizeRound3Question(q, qIdx, false))
      : []
  }));

  r3.backupQuestions = r3.backupQuestions.map((q, bIdx) => normalizeRound3Question(q, bIdx, true));

  if (r3.activeCell) {
    if (typeof r3.activeCell.backupIndex === "number") {
      if (!r3.backupQuestions[r3.activeCell.backupIndex]) {
        r3.activeCell = null;
        r3.showAnswerOnBoard = false;
      }
    } else {
      const cat = r3.categories[r3.activeCell.catIndex];
      if (!cat || !cat.questions[r3.activeCell.qIndex]) {
        r3.activeCell = null;
        r3.showAnswerOnBoard = false;
      }
    }
  }
}

function getR3TargetQuestion(r3, cell) {
  if (!r3 || !cell) return null;
  if (cell.backupIndex !== undefined && cell.backupIndex !== null) {
    const bIdx = Number(cell.backupIndex);
    const q = (r3.backupQuestions || [])[bIdx];
    return q ? { question: q, isBackup: true, backupIndex: bIdx } : null;
  }
  const cat = (r3.categories || [])[cell.catIndex];
  const q = cat && (cat.questions || [])[cell.qIndex];
  return q ? { question: q, isBackup: false, catIndex: cell.catIndex, qIndex: cell.qIndex } : null;
}

const LEGACY_R4_WORDS = new Set([
  "UMBRELLA", "AIRPORT", "BREAKFAST", "BICYCLE", "HOSPITAL", "BIRTHDAY",
  "SANDWICH", "ELEPHANT", "COMPUTER", "SUPERMARKET", "GLASSES", "TEACHER",
  "CHOCOLATE", "BEDROOM", "FOOTBALL", "PASSPORT", "PIZZA", "GUITAR",
  "CINEMA", "REFRIGERATOR", "MONKEY", "HOMEWORK", "SWIMMING", "CAMERA"
]);

function isLegacyDefaultR4Cards(cards) {
  if (!Array.isArray(cards) || cards.length !== LEGACY_R4_WORDS.size) return false;
  const words = new Set(cards.map((c) => String(c?.word || "").trim().toUpperCase()));
  if (words.size !== LEGACY_R4_WORDS.size) return false;
  for (const w of LEGACY_R4_WORDS) {
    if (!words.has(w)) return false;
  }
  return true;
}

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && parsed.teams && parsed.round1 && parsed.round2 && parsed.round3 && parsed.round4) {
        let migrated = false;
        let fresh = null;

        if (isLegacyDefaultR3Categories(parsed.round3.categories)) {
          fresh = fresh || getDefaultData();
          parsed.round3 = fresh.round3;
          migrated = true;
        }

        if (isLegacyDefaultR4Cards(parsed.round4.printableCards)) {
          fresh = fresh || getDefaultData();
          const savedDur = Number(parsed.settings?.round4Duration) || 60;
          parsed.round4 = {
            ...fresh.round4,
            timerRemaining: savedDur
          };
          parsed.settings = {
            ...parsed.settings,
            round4PointsPerWord: 100,
            round4BonusPoints: 200
          };
          migrated = true;
        }

        normalizeRound3State(parsed.round3);
        normalizeRound4State(parsed.round4);
        if (migrated) saveState(parsed);
        return parsed;
      }
    }
  } catch (err) {
    console.error("Ошибка чтения game-state.json, загружаем по умолчанию:", err.message);
  }
  const initial = getDefaultData();
  initial.round1.items.forEach((item) => {
    item.word = item.word.toUpperCase().trim();
    item.letterPool = buildLetterPool(item.word);
  });
  normalizeRound3State(initial.round3);
  normalizeRound4State(initial.round4);
  saveState(initial);
  return initial;
}

let gameState = loadState();

function resetRound1WordProgress() {
  const currentItem = gameState.round1.items[gameState.round1.currentIndex];
  const len = currentItem ? currentItem.word.length : 0;
  gameState.round1.guessedIndices = Array(len).fill("");
  gameState.round1.usedLetterPoolIndices = [];
  gameState.round1.revealedPositions = [];
  gameState.round1.hiddenPoolIndices = [];
  gameState.round1.answerRevealed = false;
  gameState.round1.zoomedImageIndex = null;
}

if (
  !Array.isArray(gameState.round1.guessedIndices) ||
  gameState.round1.guessedIndices.length !==
    (gameState.round1.items[gameState.round1.currentIndex]?.word.length || 0)
) {
  resetRound1WordProgress();
}

function broadcast(event = null) {
  const frame = encodeWsFrame(
    JSON.stringify({
      type: "STATE_UPDATE",
      state: gameState,
      event
    })
  );
  for (const sock of wsClients) {
    if (!sock.destroyed) {
      try {
        sock.write(frame);
      } catch (_) {
        wsClients.delete(sock);
      }
    }
  }
}

function advanceToNextTeam() {
  const teams = gameState.teams;
  if (!teams || teams.length === 0) return;
  const idx = teams.findIndex((t) => t.id === gameState.settings.activeTeamId);
  const nextIdx = (idx + 1) % teams.length;
  gameState.settings.activeTeamId = teams[nextIdx].id;
}

// Серверный таймер для Раунда 4
setInterval(() => {
  if (gameState.round4.timerRunning) {
    if (gameState.round4.timerRemaining > 0) {
      gameState.round4.timerRemaining -= 1;
      let ev = null;
      if (gameState.round4.timerRemaining <= 5 && gameState.round4.timerRemaining > 0) {
        ev = { type: "SOUND", sound: "tick" };
      } else if (gameState.round4.timerRemaining === 0) {
        gameState.round4.timerRunning = false;
        gameState.round4.wordVisible = false;
        ev = { type: "SOUND", sound: "alarm" };
      }
      broadcast(ev);
    } else {
      gameState.round4.timerRunning = false;
      gameState.round4.wordVisible = false;
      broadcast();
    }
  }
}, 1000);

function handleAction(action, payload = {}) {
  let event = null;

  switch (action) {
    case "SET_SCREEN": {
      const prevScreen = gameState.settings.currentScreen;
      const nextScreen = payload.screen || "lobby";
      gameState.settings.currentScreen = nextScreen;
      if (nextScreen !== "round4") {
        gameState.round4.timerRunning = false;
        gameState.round4.wordVisible = false;
      }
      if (nextScreen === "podium") {
        event = { type: "SOUND", sound: "podium" };
      } else if (["round1", "round2", "round3", "round4"].includes(nextScreen) && nextScreen !== prevScreen) {
        event = {
          type: "SOUND",
          sound: "roundStart",
          stopSound: prevScreen === "podium" ? "podium" : null
        };
      } else if (prevScreen === "podium") {
        event = { type: "STOP_SOUND", sound: "podium" };
      }
      break;
    }

    case "TOGGLE_LOBBY_MUSIC": {
      const nextVal =
        payload.enabled !== undefined
          ? Boolean(payload.enabled)
          : !Boolean(gameState.settings.lobbyMusicEnabled);
      gameState.settings.lobbyMusicEnabled = nextVal;
      if (!nextVal) {
        event = { type: "STOP_SOUND", sound: "lobbyMusic" };
      }
      break;
    }

    case "PODIUM_REPLAY": {
      gameState.settings.currentScreen = "podium";
      gameState.round4.timerRunning = false;
      gameState.round4.wordVisible = false;
      event = { type: "PODIUM_REPLAY", sound: "podium" };
      break;
    }

    case "STOP_SOUND": {
      event = { type: "STOP_SOUND", sound: payload.sound || null };
      break;
    }

    case "SET_ACTIVE_TEAM": {
      if (payload.teamId) {
        gameState.settings.activeTeamId = payload.teamId;
      }
      break;
    }

    case "NEXT_TEAM": {
      advanceToNextTeam();
      break;
    }

    case "ADJUST_SCORE": {
      const team = gameState.teams.find((t) => t.id === payload.teamId);
      const delta = Number(payload.delta) || 0;
      if (team && delta !== 0) {
        team.score += delta;
        event = {
          type: "SCORE_CHANGE",
          teamId: team.id,
          teamName: team.name,
          delta,
          sound: delta > 0 ? "correct" : "wrong"
        };
      }
      break;
    }

    case "SET_SCORE": {
      const team = gameState.teams.find((t) => t.id === payload.teamId);
      if (team && payload.score !== undefined) {
        team.score = Number(payload.score) || 0;
      }
      break;
    }

    case "UPDATE_TEAMS": {
      if (Array.isArray(payload.teams) && payload.teams.length > 0) {
        gameState.teams = payload.teams.map((t, i) => ({
          id: t.id || `team_${Date.now()}_${i}`,
          name: (t.name || `Team ${i + 1}`).trim(),
          color: t.color || "#3b82f6",
          icon: t.icon || "⭐",
          score: Number(t.score) || 0
        }));
        if (!gameState.teams.some((t) => t.id === gameState.settings.activeTeamId)) {
          gameState.settings.activeTeamId = gameState.teams[0].id;
        }
      }
      break;
    }

    case "UPDATE_SETTINGS": {
      gameState.settings = {
        ...gameState.settings,
        ...payload.settings
      };
      if (payload.settings && payload.settings.round4PointsPerWord !== undefined) {
        const basePts = Math.max(1, Number(payload.settings.round4PointsPerWord) || 100);
        const bonusPts =
          payload.settings.round4BonusPoints !== undefined
            ? Math.max(1, Number(payload.settings.round4BonusPoints) || basePts * 2)
            : basePts * 2;
        gameState.settings.round4PointsPerWord = basePts;
        gameState.settings.round4BonusPoints = bonusPts;
        if (Array.isArray(gameState.round4?.printableCards)) {
          gameState.round4.printableCards.forEach((c) => {
            c.points = c.bonus ? bonusPts : basePts;
          });
        }
      }
      break;
    }

    case "SHOW_ANNOUNCEMENT": {
      gameState.settings.announcement = payload.text || "";
      if (payload.text) {
        event = { type: "SOUND", sound: "fanfare" };
      }
      break;
    }

    case "TRIGGER_SOUND": {
      const snd = payload.sound || "correct";
      let url = (gameState.settings.customSounds && gameState.settings.customSounds[snd]) || "";
      if (!url && Array.isArray(gameState.settings.customSoundButtons)) {
        const btn = gameState.settings.customSoundButtons.find((b) => b.id === snd);
        if (btn && btn.url) url = btn.url;
      }
      event = { type: "SOUND", sound: snd, url, preview: Boolean(payload.preview) };
      break;
    }

    // РАУНД 1: 4 ФОТО 1 СЛОВО
    case "R1_SELECT_WORD": {
      const idx = Number(payload.index);
      if (idx >= 0 && idx < gameState.round1.items.length) {
        gameState.round1.currentIndex = idx;
        resetRound1WordProgress();
      }
      break;
    }

    case "R1_SHUFFLE_WORDS": {
      const arr = [...gameState.round1.items];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      gameState.round1.items = arr;
      gameState.round1.currentIndex = 0;
      resetRound1WordProgress();
      break;
    }

    case "R1_REORDER_WORDS": {
      const fromIdx = Number(payload.fromIndex);
      const toIdx = Number(payload.toIndex);
      const items = gameState.round1.items;
      if (
        Number.isInteger(fromIdx) &&
        Number.isInteger(toIdx) &&
        fromIdx >= 0 &&
        toIdx >= 0 &&
        fromIdx < items.length &&
        toIdx < items.length &&
        fromIdx !== toIdx
      ) {
        const currentItem = items[gameState.round1.currentIndex];
        const nextItems = [...items];
        if (payload.mode === "swap") {
          [nextItems[fromIdx], nextItems[toIdx]] = [nextItems[toIdx], nextItems[fromIdx]];
        } else {
          const [moved] = nextItems.splice(fromIdx, 1);
          nextItems.splice(toIdx, 0, moved);
        }
        gameState.round1.items = nextItems;
        if (currentItem) {
          const newCurrentIdx = nextItems.indexOf(currentItem);
          if (newCurrentIdx !== -1) {
            gameState.round1.currentIndex = newCurrentIdx;
          }
        }
      }
      break;
    }

    case "R1_CLICK_POOL_LETTER": {
      const item = gameState.round1.items[gameState.round1.currentIndex];
      if (!item || gameState.round1.answerRevealed) break;
      const poolIdx = Number(payload.poolIndex);
      const usedPool = gameState.round1.usedLetterPoolIndices.map((u) =>
        typeof u === "object" ? u.poolIndex : u
      );
      if (
        isNaN(poolIdx) ||
        poolIdx < 0 ||
        poolIdx >= item.letterPool.length ||
        usedPool.includes(poolIdx) ||
        gameState.round1.hiddenPoolIndices.includes(poolIdx)
      ) {
        break;
      }
      const emptySlot = gameState.round1.guessedIndices.findIndex((ch) => !ch);
      if (emptySlot === -1) break;

      gameState.round1.guessedIndices[emptySlot] = item.letterPool[poolIdx];
      gameState.round1.usedLetterPoolIndices.push({ slotIndex: emptySlot, poolIndex: poolIdx });

      const isComplete = gameState.round1.guessedIndices.every((ch) => ch !== "");
      if (isComplete) {
        const currentAttempt = gameState.round1.guessedIndices.join("");
        event = { type: "SOUND", sound: currentAttempt === item.word ? "correct" : "wrong" };
      } else {
        event = { type: "SOUND", sound: "flip" };
      }
      break;
    }

    case "R1_REMOVE_SLOT_LETTER": {
      const slotIdx = Number(payload.slotIndex);
      if (
        gameState.round1.answerRevealed ||
        gameState.round1.revealedPositions.includes(slotIdx)
      ) {
        break;
      }
      gameState.round1.guessedIndices[slotIdx] = "";
      gameState.round1.usedLetterPoolIndices = gameState.round1.usedLetterPoolIndices.filter(
        (entry) => entry.slotIndex !== slotIdx
      );
      break;
    }

    case "R1_CLEAR_LETTERS": {
      const item = gameState.round1.items[gameState.round1.currentIndex];
      if (!item) break;
      gameState.round1.answerRevealed = false;
      gameState.round1.guessedIndices = item.word.split("").map((ch, idx) =>
        gameState.round1.revealedPositions.includes(idx) ? ch : ""
      );
      gameState.round1.usedLetterPoolIndices = gameState.round1.usedLetterPoolIndices.filter((entry) =>
        gameState.round1.revealedPositions.includes(entry.slotIndex)
      );
      break;
    }

    case "R1_HINT_OPEN_LETTER": {
      const item = gameState.round1.items[gameState.round1.currentIndex];
      if (!item) break;
      let targetSlot =
        payload.slotIndex !== undefined ? Number(payload.slotIndex) : -1;
      if (targetSlot < 0 || targetSlot >= item.word.length) {
        targetSlot = gameState.round1.guessedIndices.findIndex(
          (ch, idx) => ch !== item.word[idx] && !gameState.round1.revealedPositions.includes(idx)
        );
      }
      if (targetSlot !== -1) {
        gameState.round1.guessedIndices[targetSlot] = item.word[targetSlot];
        if (!gameState.round1.revealedPositions.includes(targetSlot)) {
          gameState.round1.revealedPositions.push(targetSlot);
        }
        event = { type: "SOUND", sound: "bonus" };
      }
      break;
    }

    case "R1_HINT_REMOVE_EXTRA": {
      const item = gameState.round1.items[gameState.round1.currentIndex];
      if (!item) break;
      const neededCounts = {};
      for (const ch of item.word) {
        neededCounts[ch] = (neededCounts[ch] || 0) + 1;
      }
      const extraPoolIndices = [];
      item.letterPool.forEach((ch, idx) => {
        if (neededCounts[ch] > 0) {
          neededCounts[ch]--;
        } else {
          extraPoolIndices.push(idx);
        }
      });
      gameState.round1.hiddenPoolIndices = extraPoolIndices;
      event = { type: "SOUND", sound: "bonus" };
      break;
    }

    case "R1_REVEAL_ANSWER": {
      const item = gameState.round1.items[gameState.round1.currentIndex];
      if (!item) break;
      gameState.round1.guessedIndices = item.word.split("");
      gameState.round1.answerRevealed = true;
      event = { type: "SOUND", sound: "correct" };
      break;
    }

    case "R1_WRONG_NEXT_TEAM": {
      advanceToNextTeam();
      event = { type: "SOUND", sound: "wrong" };
      break;
    }

    case "R1_AWARD_WORD": {
      const item = gameState.round1.items[gameState.round1.currentIndex];
      if (!item) break;
      if (item.solvedByTeamId && !payload.force) {
        if (payload.autoNextWord && gameState.round1.currentIndex < gameState.round1.items.length - 1) {
          gameState.round1.currentIndex += 1;
          resetRound1WordProgress();
        } else {
          gameState.round1.guessedIndices = item.word.split("");
          gameState.round1.answerRevealed = true;
        }
        break;
      }
      const teamId = payload.teamId || gameState.settings.activeTeamId;
      const team = gameState.teams.find((t) => t.id === teamId);
      const pts = parsePoints(payload.points, parsePoints(item.points, 100));
      item.solvedByTeamId = teamId;
      if (team) {
        team.score += pts;
        event = {
          type: "SCORE_CHANGE",
          teamId: team.id,
          teamName: team.name,
          delta: pts,
          sound: "correct"
        };
      }
      if (payload.nextTeam) advanceToNextTeam();
      if (payload.autoNextWord && gameState.round1.currentIndex < gameState.round1.items.length - 1) {
        gameState.round1.currentIndex += 1;
        resetRound1WordProgress();
      } else {
        gameState.round1.guessedIndices = item.word.split("");
        gameState.round1.answerRevealed = true;
      }
      break;
    }

    case "R1_ZOOM_IMAGE": {
      gameState.round1.zoomedImageIndex =
        payload.imageIndex === gameState.round1.zoomedImageIndex ? null : payload.imageIndex;
      break;
    }

    case "R1_SAVE_ITEMS": {
      if (Array.isArray(payload.items) && payload.items.length > 0) {
        gameState.round1.items = payload.items.map((item, idx) => {
          const cleanWord = (item.word || "WORD").toUpperCase().replace(/[^A-Z]/g, "") || "WORD";
          return {
            id: item.id || `r1_${Date.now()}_${idx}`,
            word: cleanWord,
            translation: item.translation || "",
            hint: item.hint || "",
            points: parsePoints(item.points, 100),
            solvedByTeamId: item.solvedByTeamId || null,
            images: Array.isArray(item.images) && item.images.length === 4 ? item.images : ["", "", "", ""],
            fallbacks:
              Array.isArray(item.fallbacks) && item.fallbacks.length === 4
                ? item.fallbacks
                : [
                    svgCard("#3b82f6", "#1d4ed8", "1️⃣", cleanWord + " #1"),
                    svgCard("#10b981", "#047857", "2️⃣", cleanWord + " #2"),
                    svgCard("#f59e0b", "#b45309", "3️⃣", cleanWord + " #3"),
                    svgCard("#8b5cf6", "#6d28d9", "4️⃣", cleanWord + " #4")
                  ],
            letterPool: buildLetterPool(cleanWord)
          };
        });
        if (gameState.round1.currentIndex >= gameState.round1.items.length) {
          gameState.round1.currentIndex = 0;
        }
        resetRound1WordProgress();
      }
      break;
    }

    // РАУНД 2: 9 КАРТОЧЕК
    case "R2_OPEN_CARD": {
      const card = gameState.round2.cards.find((c) => c.id === payload.cardId);
      if (card) {
        gameState.round2.activeCardId = card.id;
        gameState.round2.showAnswerOnBoard = false;
        card.opened = true;
        const cardSound =
          card.type === "bomb"
            ? "risk"
            : card.type === "duel"
              ? "duel"
              : card.type === "bonus" || card.type === "double"
                ? "bonus"
                : "flip";
        event = {
          type: "SOUND",
          sound: cardSound
        };
      }
      break;
    }

    case "R2_CLOSE_MODAL": {
      gameState.round2.activeCardId = null;
      gameState.round2.showAnswerOnBoard = false;
      break;
    }

    case "R2_TOGGLE_ANSWER": {
      gameState.round2.showAnswerOnBoard = !gameState.round2.showAnswerOnBoard;
      if (gameState.round2.showAnswerOnBoard) {
        event = { type: "SOUND", sound: "reveal" };
      }
      break;
    }

    case "R2_COMPLETE_CARD": {
      const card = gameState.round2.cards.find((c) => c.id === (payload.cardId || gameState.round2.activeCardId));
      if (card) {
        const teamId = payload.teamId || gameState.settings.activeTeamId;
        card.opened = true;
        if (payload.awardPoints) {
          card.completedByTeamId = teamId;
          const team = gameState.teams.find((t) => t.id === teamId);
          const pts = payload.customPoints !== undefined ? Number(payload.customPoints) : card.points;
          if (team) {
            team.score += pts;
            event = {
              type: "SCORE_CHANGE",
              teamId: team.id,
              teamName: team.name,
              delta: pts,
              sound: "correct"
            };
          }
        } else {
          event = { type: "SOUND", sound: "wrong" };
        }
        gameState.round2.activeCardId = null;
        gameState.round2.showAnswerOnBoard = false;
        if (payload.nextTeam) advanceToNextTeam();
      }
      break;
    }

    case "R2_RESET_CARD": {
      const card = gameState.round2.cards.find((c) => c.id === payload.cardId);
      if (card) {
        card.opened = false;
        card.completedByTeamId = null;
        if (gameState.round2.activeCardId === card.id) {
          gameState.round2.activeCardId = null;
        }
      }
      break;
    }

    case "R2_SHUFFLE_CARDS": {
      const arr = [...gameState.round2.cards];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      arr.forEach((c, idx) => (c.number = idx + 1));
      gameState.round2.cards = arr;
      gameState.round2.activeCardId = null;
      break;
    }

    case "R2_SAVE_CARDS": {
      if (Array.isArray(payload.cards) && payload.cards.length > 0) {
        gameState.round2.cards = payload.cards.map((c, idx) => ({
          id: c.id || `c_${Date.now()}_${idx}`,
          number: idx + 1,
          type: c.type || "question",
          badge: c.badge || "❓ Question",
          points: parsePoints(c.points, 100),
          question: c.question || "",
          hint: c.hint || "",
          answer: c.answer || "",
          opened: Boolean(c.opened),
          completedByTeamId: c.completedByTeamId || null
        }));
      }
      break;
    }

    // РАУНД 3: ВИКТОРИНА
    case "R3_OPEN_CELL": {
      if (payload.backupIndex !== undefined && payload.backupIndex !== null) {
        const bIdx = Number(payload.backupIndex);
        if ((gameState.round3.backupQuestions || [])[bIdx]) {
          gameState.round3.activeCell = { backupIndex: bIdx };
          gameState.round3.showAnswerOnBoard = false;
          event = { type: "SOUND", sound: "flip" };
        }
        break;
      }
      const { catIndex, qIndex } = payload;
      const cat = gameState.round3.categories[catIndex];
      if (cat && cat.questions[qIndex]) {
        gameState.round3.activeCell = { catIndex, qIndex };
        gameState.round3.showAnswerOnBoard = false;
        event = { type: "SOUND", sound: "flip" };
      }
      break;
    }

    case "R3_CLOSE_CELL": {
      gameState.round3.activeCell = null;
      gameState.round3.showAnswerOnBoard = false;
      break;
    }

    case "R3_TOGGLE_ANSWER": {
      gameState.round3.showAnswerOnBoard = !gameState.round3.showAnswerOnBoard;
      if (gameState.round3.showAnswerOnBoard) {
        event = { type: "SOUND", sound: "reveal" };
      }
      break;
    }

    case "R3_AWARD_CELL": {
      const cell =
        payload.backupIndex !== undefined || payload.catIndex !== undefined
          ? payload
          : gameState.round3.activeCell;
      const target = getR3TargetQuestion(gameState.round3, cell);
      if (target && target.question) {
        const q = target.question;
        const teamId = payload.teamId || gameState.settings.activeTeamId;
        q.opened = true;
        if (payload.awardPoints) {
          q.wonByTeamId = teamId;
          const team = gameState.teams.find((t) => t.id === teamId);
          const pts =
            payload.customPoints !== undefined
              ? parsePoints(payload.customPoints, q.points)
              : parsePoints(q.points, 100);
          if (team) {
            team.score += pts;
            event = {
              type: "SCORE_CHANGE",
              teamId: team.id,
              teamName: team.name,
              delta: pts,
              sound: "correct"
            };
          }
        } else {
          event = { type: "SOUND", sound: "wrong" };
        }
        gameState.round3.activeCell = null;
        gameState.round3.showAnswerOnBoard = false;
        if (payload.nextTeam) advanceToNextTeam();
      }
      break;
    }

    case "R3_RESET_CELL": {
      const target = getR3TargetQuestion(gameState.round3, payload);
      if (target && target.question) {
        target.question.opened = false;
        target.question.wonByTeamId = null;
        const ac = gameState.round3.activeCell;
        if (
          ac &&
          ((target.isBackup && ac.backupIndex === target.backupIndex) ||
            (!target.isBackup && ac.catIndex === target.catIndex && ac.qIndex === target.qIndex))
        ) {
          gameState.round3.activeCell = null;
          gameState.round3.showAnswerOnBoard = false;
        }
      }
      break;
    }

    case "R3_SAVE_CATEGORIES": {
      if (Array.isArray(payload.categories) && payload.categories.length > 0) {
        gameState.round3.categories = payload.categories;
        if (Array.isArray(payload.backupQuestions)) {
          gameState.round3.backupQuestions = payload.backupQuestions;
        }
        gameState.round3.activeCell = null;
        gameState.round3.showAnswerOnBoard = false;
        normalizeRound3State(gameState.round3);
      }
      break;
    }

    // РАУНД 4: ALIAS CARDS (10 СЛОВ НА УЧАСТНИКА -> СМЕНА УЧАСТНИКА)
    case "R4_SELECT_BLOCK": {
      const r4 = gameState.round4;
      const blockCount = getR4BlockCount(r4);
      const targetBlock = Number(payload.blockIndex);
      if (blockCount > 0 && Number.isInteger(targetBlock) && targetBlock >= 0 && targetBlock < blockCount) {
        if (targetBlock === r4.currentBlockIndex && !payload.resetBlock) {
          if (payload.syncTeam !== false) {
            syncActiveTeamToR4Block(targetBlock);
          }
          break;
        }
        r4.timerRunning = false;
        r4.wordVisible = false;
        r4.currentBlockIndex = targetBlock;
        r4.turnCompleted = false;
        r4.currentTurnGuessedCount = 0;
        r4.currentTurnSkippedCount = 0;
        r4.currentTurnPointsEarned = 0;
        r4.currentTurnActions = [];
        r4.timerRemaining = Number(gameState.settings.round4Duration) || 60;
        const { start, end } = getR4BlockRange(r4, targetBlock);
        let firstUnused = getNextUnusedR4WordInBlock(r4, targetBlock, start - 1);
        if (firstUnused === -1 || payload.resetBlock) {
          r4.usedWordIndices = (r4.usedWordIndices || []).filter((i) => i < start || i >= end);
          r4.completedBlocks = (r4.completedBlocks || []).filter((b) => b !== targetBlock);
          firstUnused = start;
        }
        r4.currentWordIndex = firstUnused;
        if (payload.syncTeam !== false) {
          syncActiveTeamToR4Block(targetBlock);
        }
      }
      break;
    }

    case "R4_TIMER_START": {
      const r4 = gameState.round4;
      if (r4.turnCompleted) break;
      if (r4.timerRemaining <= 0) {
        r4.timerRemaining = Number(gameState.settings.round4Duration) || 60;
      }
      r4.timerRunning = true;
      if ((r4.printableCards || []).length > 0) {
        r4.wordVisible = true;
      }
      event = { type: "SOUND", sound: "timerStart" };
      break;
    }

    case "R4_TIMER_PAUSE": {
      gameState.round4.timerRunning = false;
      break;
    }

    case "R4_TIMER_RESET": {
      gameState.round4.timerRunning = false;
      const dur =
        payload.duration !== undefined
          ? Number(payload.duration)
          : (Number(gameState.settings.round4Duration) || 60);
      gameState.round4.timerRemaining = dur;
      if (payload.resetTurnCounter) {
        gameState.round4.currentTurnGuessedCount = 0;
        gameState.round4.currentTurnSkippedCount = 0;
        gameState.round4.currentTurnPointsEarned = 0;
        gameState.round4.currentTurnActions = [];
        gameState.round4.turnCompleted = false;
      }
      break;
    }

    case "R4_TIMER_ADD": {
      const sec = Number(payload.seconds) || 10;
      gameState.round4.timerRemaining = Math.max(0, gameState.round4.timerRemaining + sec);
      break;
    }

    case "R4_TOGGLE_WORD": {
      if (typeof payload.visible === "boolean") {
        gameState.round4.wordVisible = payload.visible;
      } else {
        gameState.round4.wordVisible = !gameState.round4.wordVisible;
      }
      break;
    }

    case "R4_TOGGLE_OPTION": {
      const key = payload.key;
      if (key === "showTranslationOnBoard" || key === "showHintsOnBoard") {
        gameState.round4[key] = !gameState.round4[key];
      }
      break;
    }

    case "R4_SELECT_WORD": {
      const r4 = gameState.round4;
      const idx = Number(payload.index);
      if (!isNaN(idx) && idx >= 0 && idx < (r4.printableCards || []).length) {
        const wpp = getR4WordsPerPlayer(r4);
        const nextBlock = Math.floor(idx / wpp);
        r4.currentWordIndex = idx;
        if (nextBlock !== r4.currentBlockIndex) {
          r4.currentBlockIndex = nextBlock;
          syncActiveTeamToR4Block(nextBlock);
        }
        r4.turnCompleted = false;
      }
      break;
    }

    case "R4_SKIP_WORD": {
      const r4 = gameState.round4;
      const total = (r4.printableCards || []).length;
      if (total > 0 && !r4.turnCompleted) {
        const prevIdx = r4.currentWordIndex;
        if (!Array.isArray(r4.usedWordIndices)) r4.usedWordIndices = [];
        if (!r4.usedWordIndices.includes(prevIdx)) {
          r4.usedWordIndices.push(prevIdx);
        }
        if (!Array.isArray(r4.currentTurnActions)) r4.currentTurnActions = [];
        r4.currentTurnActions.push({ wordIndex: prevIdx, points: 0, type: "skipped" });
        r4.currentTurnSkippedCount = (r4.currentTurnSkippedCount || 0) + 1;

        const nextIdx = getNextUnusedR4WordInBlock(r4, r4.currentBlockIndex, prevIdx);
        if (nextIdx === -1) {
          r4.timerRunning = false;
          r4.wordVisible = false;
          r4.turnCompleted = true;
          if (!r4.completedBlocks.includes(r4.currentBlockIndex)) {
            r4.completedBlocks.push(r4.currentBlockIndex);
          }
          event = { type: "SOUND", sound: "alarm" };
        } else {
          r4.currentWordIndex = nextIdx;
          event = { type: "SOUND", sound: "flip" };
        }
      }
      break;
    }

    case "R4_SHUFFLE_WORDS": {
      const r4 = gameState.round4;
      const wpp = getR4WordsPerPlayer(r4);
      const cards = [...(r4.printableCards || [])];
      const blockCount = getR4BlockCount(r4);
      // Перемешиваем слова 1–9 внутри каждого 10-словного блока, сохраняя №10 BONUS на последнем месте блока
      for (let b = 0; b < blockCount; b++) {
        const start = b * wpp;
        const end = Math.min(cards.length, start + wpp);
        const slice = cards.slice(start, end);
        const lastIsBonus = slice.length > 1 && slice[slice.length - 1].bonus;
        const shuffleLen = lastIsBonus ? slice.length - 1 : slice.length;
        for (let i = shuffleLen - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [slice[i], slice[j]] = [slice[j], slice[i]];
        }
        for (let k = 0; k < slice.length; k++) {
          cards[start + k] = slice[k];
        }
      }
      r4.printableCards = cards;
      r4.usedWordIndices = [];
      r4.completedBlocks = [];
      r4.currentBlockIndex = 0;
      r4.currentWordIndex = 0;
      r4.turnCompleted = false;
      r4.wordVisible = false;
      r4.timerRunning = false;
      r4.currentTurnGuessedCount = 0;
      r4.currentTurnSkippedCount = 0;
      r4.currentTurnPointsEarned = 0;
      r4.currentTurnActions = [];
      syncActiveTeamToR4Block(0);
      break;
    }

    case "R4_RESET_WORDS": {
      const r4 = gameState.round4;
      if (payload.scope === "block") {
        const { start, end } = getR4BlockRange(r4, r4.currentBlockIndex);
        r4.usedWordIndices = (r4.usedWordIndices || []).filter((i) => i < start || i >= end);
        r4.completedBlocks = (r4.completedBlocks || []).filter((b) => b !== r4.currentBlockIndex);
        r4.currentWordIndex = start;
        r4.turnCompleted = false;
        r4.wordVisible = false;
        r4.timerRunning = false;
        r4.timerRemaining = Number(gameState.settings.round4Duration) || 60;
        r4.currentTurnGuessedCount = 0;
        r4.currentTurnSkippedCount = 0;
        r4.currentTurnPointsEarned = 0;
        r4.currentTurnActions = [];
      } else {
        r4.usedWordIndices = [];
        r4.completedBlocks = [];
        r4.currentBlockIndex = 0;
        r4.currentWordIndex = 0;
        r4.turnCompleted = false;
        r4.wordVisible = false;
        r4.timerRunning = false;
        r4.timerRemaining = Number(gameState.settings.round4Duration) || 60;
        r4.currentTurnGuessedCount = 0;
        r4.currentTurnSkippedCount = 0;
        r4.currentTurnPointsEarned = 0;
        r4.currentTurnActions = [];
        syncActiveTeamToR4Block(0);
      }
      break;
    }

    case "R4_WORD_GUESSED": {
      const r4 = gameState.round4;
      if (r4.turnCompleted) break;
      const cards = r4.printableCards || [];
      const prevIdx = r4.currentWordIndex;
      const currentCard = cards[prevIdx];
      const pts =
        payload.points !== undefined
          ? Number(payload.points)
          : getR4CardPoints(currentCard, gameState.settings);
      const team = gameState.teams.find((t) => t.id === gameState.settings.activeTeamId);
      r4.currentTurnGuessedCount += 1;
      r4.currentTurnPointsEarned += pts;
      r4.lastWordFlash = Date.now();
      if (!Array.isArray(r4.currentTurnActions)) r4.currentTurnActions = [];
      r4.currentTurnActions.push({
        wordIndex: prevIdx,
        points: pts,
        type: "guessed",
        wasBonus: Boolean(currentCard?.bonus)
      });

      let finishedAll10 = false;
      if (cards.length > 0 && payload.nextWord !== false) {
        if (!Array.isArray(r4.usedWordIndices)) r4.usedWordIndices = [];
        if (!r4.usedWordIndices.includes(prevIdx)) {
          r4.usedWordIndices.push(prevIdx);
        }
        const nextIdx = getNextUnusedR4WordInBlock(r4, r4.currentBlockIndex, prevIdx);
        if (nextIdx === -1) {
          r4.timerRunning = false;
          r4.wordVisible = false;
          r4.turnCompleted = true;
          finishedAll10 = true;
          if (!r4.completedBlocks.includes(r4.currentBlockIndex)) {
            r4.completedBlocks.push(r4.currentBlockIndex);
          }
        } else {
          r4.currentWordIndex = nextIdx;
        }
      }
      if (team) {
        team.score += pts;
        event = {
          type: "SCORE_CHANGE",
          teamId: team.id,
          teamName: team.name,
          delta: pts,
          sound: finishedAll10 || currentCard?.bonus ? "bonus" : "correct"
        };
      }
      break;
    }

    case "R4_WORD_UNDO": {
      const r4 = gameState.round4;
      const team = gameState.teams.find((t) => t.id === gameState.settings.activeTeamId);
      if (Array.isArray(r4.currentTurnActions) && r4.currentTurnActions.length > 0) {
        const last = r4.currentTurnActions.pop();
        r4.usedWordIndices = (r4.usedWordIndices || []).filter((i) => i !== last.wordIndex);
        r4.currentWordIndex = last.wordIndex;
        r4.turnCompleted = false;
        r4.completedBlocks = (r4.completedBlocks || []).filter((b) => b !== r4.currentBlockIndex);
        if (last.type === "guessed") {
          r4.currentTurnGuessedCount = Math.max(0, r4.currentTurnGuessedCount - 1);
          r4.currentTurnPointsEarned = Math.max(0, r4.currentTurnPointsEarned - last.points);
          if (team) team.score -= last.points;
        } else if (last.type === "skipped") {
          r4.currentTurnSkippedCount = Math.max(0, (r4.currentTurnSkippedCount || 0) - 1);
        }
      } else if (r4.currentTurnGuessedCount > 0) {
        const pts = Number(gameState.settings.round4PointsPerWord) || 100;
        r4.currentTurnGuessedCount -= 1;
        r4.currentTurnPointsEarned = Math.max(0, r4.currentTurnPointsEarned - pts);
        if (team) team.score -= pts;
      }
      break;
    }

    case "R4_FINISH_TURN": {
      const r4 = gameState.round4;
      r4.timerRunning = false;
      const blockRange = getR4BlockRange(r4, r4.currentBlockIndex);
      const blockMeta = getR4BlockMeta(r4, r4.currentBlockIndex, gameState.teams);
      const team =
        gameState.teams.find((t) => t.id === gameState.settings.activeTeamId) || blockMeta.team;
      if (team) {
        r4.history.unshift({
          id: `h_${Date.now()}`,
          teamId: team.id,
          teamName: team.name,
          teamColor: team.color,
          teamIcon: team.icon,
          blockIndex: r4.currentBlockIndex,
          blockNumber: blockMeta.blockNumber,
          playerNumber: blockMeta.playerNumber,
          wordsCount: r4.currentTurnGuessedCount,
          totalWords: blockRange.count || getR4WordsPerPlayer(r4),
          skippedCount: r4.currentTurnSkippedCount || 0,
          points: r4.currentTurnPointsEarned
        });
      }
      if (!r4.completedBlocks.includes(r4.currentBlockIndex)) {
        r4.completedBlocks.push(r4.currentBlockIndex);
      }

      const nextBlock =
        payload.nextBlockIndex !== undefined
          ? Number(payload.nextBlockIndex)
          : getNextR4BlockIndex(r4, r4.currentBlockIndex);
      const safeNextBlock = Math.max(0, Math.min(Math.max(0, getR4BlockCount(r4) - 1), nextBlock));
      r4.currentBlockIndex = safeNextBlock;
      const nextRange = getR4BlockRange(r4, safeNextBlock);
      const nextUnused = getNextUnusedR4WordInBlock(r4, safeNextBlock, nextRange.start - 1);
      r4.currentWordIndex = nextUnused !== -1 ? nextUnused : nextRange.start;
      r4.wordVisible = false;
      r4.turnCompleted = false;
      r4.currentTurnGuessedCount = 0;
      r4.currentTurnSkippedCount = 0;
      r4.currentTurnPointsEarned = 0;
      r4.currentTurnActions = [];
      r4.timerRemaining = Number(gameState.settings.round4Duration) || 60;
      syncActiveTeamToR4Block(safeNextBlock);
      break;
    }

    case "R4_CLEAR_HISTORY": {
      gameState.round4.history = [];
      break;
    }

    case "R4_SAVE_PRINTABLE_CARDS": {
      if (Array.isArray(payload.printableCards)) {
        gameState.round4.printableCards = payload.printableCards;
        normalizeRound4State(gameState.round4);
      }
      break;
    }

    case "RESET_PROGRESS": {
      gameState.teams.forEach((t) => (t.score = 0));
      gameState.settings.currentScreen = "lobby";
      gameState.settings.activeTeamId = gameState.teams[0]?.id || "team1";
      gameState.settings.announcement = "";

      gameState.round1.currentIndex = 0;
      gameState.round1.items.forEach((it) => (it.solvedByTeamId = null));
      resetRound1WordProgress();

      gameState.round2.activeCardId = null;
      gameState.round2.showAnswerOnBoard = false;
      gameState.round2.cards.forEach((c) => {
        c.opened = false;
        c.completedByTeamId = null;
      });

      gameState.round3.activeCell = null;
      gameState.round3.showAnswerOnBoard = false;
      gameState.round3.categories.forEach((cat) =>
        cat.questions.forEach((q) => {
          q.opened = false;
          q.wonByTeamId = null;
        })
      );
      (gameState.round3.backupQuestions || []).forEach((q) => {
        q.opened = false;
        q.wonByTeamId = null;
      });

      gameState.round4.timerRunning = false;
      gameState.round4.timerRemaining = Number(gameState.settings.round4Duration) || 60;
      gameState.round4.currentBlockIndex = 0;
      gameState.round4.completedBlocks = [];
      gameState.round4.turnCompleted = false;
      gameState.round4.currentTurnGuessedCount = 0;
      gameState.round4.currentTurnSkippedCount = 0;
      gameState.round4.currentTurnPointsEarned = 0;
      gameState.round4.currentTurnActions = [];
      gameState.round4.currentWordIndex = 0;
      gameState.round4.wordVisible = false;
      gameState.round4.usedWordIndices = [];
      gameState.round4.history = [];
      break;
    }

    case "FACTORY_RESET": {
      gameState = getDefaultData();
      gameState.round1.items.forEach((item) => {
        item.word = item.word.toUpperCase().trim();
        item.letterPool = buildLetterPool(item.word);
      });
      resetRound1WordProgress();
      normalizeRound3State(gameState.round3);
      normalizeRound4State(gameState.round4);
      break;
    }

    case "IMPORT_STATE": {
      const incoming = payload && payload.state;
      const isValid =
        incoming &&
        typeof incoming === "object" &&
        incoming.settings &&
        typeof incoming.settings === "object" &&
        Array.isArray(incoming.teams) &&
        incoming.teams.length > 0 &&
        incoming.round1 &&
        Array.isArray(incoming.round1.items) &&
        incoming.round2 &&
        Array.isArray(incoming.round2.cards) &&
        incoming.round3 &&
        Array.isArray(incoming.round3.categories) &&
        incoming.round4 &&
        typeof incoming.round4 === "object";
      if (!isValid) {
        return { ok: false, error: "Invalid state JSON: required settings, teams, round1, round2, round3, round4" };
      }
      gameState = incoming;
      gameState.round1.items.forEach((item) => {
        item.word = String(item.word || "WORD").toUpperCase().trim();
        if (!Array.isArray(item.letterPool) || item.letterPool.length === 0) {
          item.letterPool = buildLetterPool(item.word);
        }
      });
      if (
        typeof gameState.round1.currentIndex !== "number" ||
        gameState.round1.currentIndex < 0 ||
        gameState.round1.currentIndex >= Math.max(1, gameState.round1.items.length)
      ) {
        gameState.round1.currentIndex = 0;
      }
      if (!Array.isArray(gameState.round1.guessedIndices)) {
        resetRound1WordProgress();
      }
      normalizeRound3State(gameState.round3);
      normalizeRound4State(gameState.round4);
      break;
    }
  }

  saveState(gameState);
  broadcast(event);
  return { ok: true };
}

// ======================================================
// HTTP СЕРВЕР (СТАТИКА + API)
// ======================================================
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".webm": "audio/webm"
};

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 26 * 1024 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, statusCode, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || "application/octet-stream";
    const headers = { "Content-Type": mime };
    if (ext === ".html" || ext === ".js") {
      headers["Cache-Control"] = "no-cache, no-store, must-revalidate";
    }
    res.writeHead(200, headers);
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = parsedUrl.pathname;

  // API
  if (req.method === "GET" && pathname === "/api/state") {
    return sendJson(res, 200, gameState);
  }

  if (req.method === "POST" && pathname === "/api/action") {
    try {
      const body = await readJsonBody(req);
      if (!body.action) return sendJson(res, 400, { error: "Missing action" });
      const result = handleAction(body.action, body.payload || {});
      if (result && result.ok === false) {
        return sendJson(res, 400, { ok: false, error: result.error, state: gameState });
      }
      return sendJson(res, 200, { ok: true, state: gameState });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  if (req.method === "POST" && pathname === "/api/upload-image") {
    try {
      const { filename, dataUrl } = await readJsonBody(req);
      if (!dataUrl || !dataUrl.startsWith("data:image/")) {
        return sendJson(res, 400, { error: "Invalid image data" });
      }
      const matches = dataUrl.match(/^data:image\/([a-zA-Z0-9.+_-]+);base64,(.+)$/);
      if (!matches) {
        return sendJson(res, 400, { error: "Malformed base64 image" });
      }
      const mimeSub = matches[1].toLowerCase();
      const IMAGE_EXT_MAP = {
        jpeg: "jpg",
        jpg: "jpg",
        png: "png",
        webp: "webp",
        gif: "gif",
        "svg+xml": "svg",
        svg: "svg",
        "x-icon": "ico",
        "vnd.microsoft.icon": "ico"
      };
      const ext = IMAGE_EXT_MAP[mimeSub] || mimeSub.replace(/[^a-z0-9]/gi, "");
      const buffer = Buffer.from(matches[2], "base64");
      const safeName = `${Date.now()}-${(filename || "img").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 20)}.${ext}`;
      const filePath = path.join(UPLOADS_DIR, safeName);
      fs.writeFileSync(filePath, buffer);
      return sendJson(res, 200, { url: `/uploads/${safeName}` });
    } catch (e) {
      return sendJson(res, 500, { error: e.message });
    }
  }

  if (req.method === "POST" && pathname === "/api/upload-sound") {
    try {
      const { filename, dataUrl } = await readJsonBody(req);
      if (!dataUrl || !dataUrl.startsWith("data:audio/")) {
        return sendJson(res, 400, { error: "Invalid audio data" });
      }
      const matches = dataUrl.match(/^data:audio\/([^;]+);base64,(.+)$/);
      if (!matches) {
        return sendJson(res, 400, { error: "Malformed base64 audio" });
      }
      const mimeSub = matches[1].toLowerCase();
      let ext = "mp3";
      if (mimeSub.includes("wav")) ext = "wav";
      else if (mimeSub.includes("ogg")) ext = "ogg";
      else if (mimeSub.includes("mp4") || mimeSub.includes("m4a")) ext = "m4a";
      else if (mimeSub.includes("webm")) ext = "webm";
      else if (mimeSub.includes("mpeg") || mimeSub.includes("mp3")) ext = "mp3";
      else if (filename && /\.(mp3|wav|ogg|m4a|webm)$/i.test(filename)) {
        ext = filename.split(".").pop().toLowerCase();
      }
      const buffer = Buffer.from(matches[2], "base64");
      const safeName = `snd-${Date.now()}-${(filename || "sound").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 20)}.${ext}`;
      const filePath = path.join(UPLOADS_DIR, safeName);
      fs.writeFileSync(filePath, buffer);
      return sendJson(res, 200, { url: `/uploads/${safeName}` });
    } catch (e) {
      return sendJson(res, 500, { error: e.message });
    }
  }

  // Страницы
  if (pathname === "/" || pathname === "/index.html") {
    return serveFile(res, path.join(PUBLIC_DIR, "index.html"));
  }
  if (pathname === "/board") {
    return serveFile(res, path.join(PUBLIC_DIR, "board.html"));
  }
  if (pathname === "/host") {
    return serveFile(res, path.join(PUBLIC_DIR, "host.html"));
  }
  if (pathname === "/print") {
    return serveFile(res, path.join(PUBLIC_DIR, "print.html"));
  }

  // Статические файлы из public/
  let decodedPathname;
  try {
    decodedPathname = decodeURIComponent(pathname);
  } catch (_) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("400 Bad Request");
    return;
  }
  const safePath = path.normalize(decodedPathname).replace(/^(\.\.[/\\])+/, "").replace(/^[/\\]+/, "");
  const fullPath = path.resolve(PUBLIC_DIR, safePath);
  const publicPrefix = PUBLIC_DIR.endsWith(path.sep) ? PUBLIC_DIR : PUBLIC_DIR + path.sep;
  if (fullPath.startsWith(publicPrefix) && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    return serveFile(res, fullPath);
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("404 Not Found");
});

attachWebSocket(
  server,
  (text) => {
    try {
      const data = JSON.parse(text);
      if (data && data.action) {
        handleAction(data.action, data.payload || {});
      }
    } catch (e) {
      console.error("WS message parse error:", e.message);
    }
  },
  (socket) => {
    const welcomeFrame = encodeWsFrame(
      JSON.stringify({
        type: "STATE_UPDATE",
        state: gameState,
        event: null
      })
    );
    socket.write(welcomeFrame);
  }
);

server.listen(PORT, "0.0.0.0", () => {
  console.log(`====================================================`);
  console.log(`🎮 ENGLISH TEAM BATTLE SERVER RUNNING ON PORT ${PORT}`);
  console.log(`📺 Экран доски (Board):   http://localhost:${PORT}/board`);
  console.log(`🎛️ Панель ведущего (Host): http://localhost:${PORT}/host`);
  console.log(`🖨️ Печать карточек (A4):  http://localhost:${PORT}/print`);
  console.log(`====================================================`);
});
