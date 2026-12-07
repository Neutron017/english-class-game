#!/usr/bin/env bash
set -e

DOMAIN="engame.arazteam.online"
APP_DIR="/opt/english-class-game"
APP_PORT=3045
SERVICE_NAME="english-class-game"
BACKUP_DIR="/root/caddy-backups"

echo "===================================================="
echo "🚀 ВОЗВРАТ И ОБНОВЛЕНИЕ ENGLISH-CLASS-GAME НА $DOMAIN"
echo "===================================================="

# 1. Распаковываем актуальные файлы игры в /opt/english-class-game
echo "📂 Обновление файлов игры в $APP_DIR..."
mkdir -p "$APP_DIR"
tar -xzf /root/game-bundle.tar.gz -C "$APP_DIR"
rm -f /root/game-bundle.tar.gz

# 2. Запускаем / перезапускаем systemd-сервис игры на порту 3045
NODE_BIN=$(command -v node || command -v nodejs || true)
if [ -z "$NODE_BIN" ]; then
  for p in /usr/local/bin/node /usr/bin/node; do
    [ -x "$p" ] && NODE_BIN="$p" && break
  done
fi
if [ -z "$NODE_BIN" ]; then
  echo "❌ Node.js не найден на сервере" >&2
  exit 1
fi
cat > /etc/systemd/system/${SERVICE_NAME}.service <<EOF
[Unit]
Description=English Team Battle Game ($DOMAIN)
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$APP_DIR
Environment=PORT=$APP_PORT
Environment=NODE_ENV=production
ExecStart=$NODE_BIN $APP_DIR/server.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable ${SERVICE_NAME}
systemctl restart ${SERVICE_NAME}
sleep 1
systemctl is-active --quiet ${SERVICE_NAME} && echo "✅ Сервис $SERVICE_NAME работает на 127.0.0.1:$APP_PORT"

# 3. Проверяем, кто слушает порты 80/443
echo "🔍 Кто слушает порты 80 и 443:"
ss -tulpn | grep -E ':(80|443)\b' || true

# 4. Настраиваем Caddy (переносим старые .bak_* файлы из /etc/caddy/ в /root/caddy-backups/, чтобы не мешали)
if [ -d "/etc/caddy" ] || command -v caddy >/dev/null 2>&1; then
  mkdir -p "$BACKUP_DIR"
  find /etc/caddy -maxdepth 2 -name "*.bak*" -exec mv {} "$BACKUP_DIR/" \; 2>/dev/null || true

  MAIN_CADDY="/etc/caddy/Caddyfile"
  if [ -f "$MAIN_CADDY" ]; then
    cp "$MAIN_CADDY" "$BACKUP_DIR/Caddyfile.bak_$(date +%s)"
  fi

  echo "🌐 Ищем ВСЕ упоминания $DOMAIN в /etc/caddy/..."
  FOUND_FILES=$(grep -rl "$DOMAIN" /etc/caddy/ 2>/dev/null || true)
  echo "${FOUND_FILES:-"(упоминаний не найдено — добавим в $MAIN_CADDY)"}"

  # Удаляем ВСЕ блоки для engame.arazteam.online во всех файлах /etc/caddy/, затем пишем один чистый блок в /etc/caddy/Caddyfile
  node -e '
    const fs = require("fs");
    const mainFile = process.argv[1];
    const domain = process.argv[2];
    const port = process.argv[3];
    const filesRaw = process.argv[4] || "";
    const files = filesRaw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!files.includes(mainFile) && fs.existsSync(mainFile)) files.push(mainFile);

    const escaped = domain.replace(/\./g, "\\.");
    const blockRe = new RegExp("(?:^|\\n)[ \\t]*(?:https?:\\/\\/)?" + escaped + "\\b[^{]*\\{", "i");
    const foundPorts = new Set();

    for (const file of files) {
      if (!fs.existsSync(file)) continue;
      let content = fs.readFileSync(file, "utf8");
      let changed = false;

      while (true) {
        const match = blockRe.exec(content);
        if (!match) break;
        const startIdx = match.index;
        const openBraceIdx = startIdx + match[0].length - 1;
        let depth = 1;
        let i = openBraceIdx + 1;
        while (i < content.length && depth > 0) {
          if (content[i] === "{") depth++;
          else if (content[i] === "}") depth--;
          i++;
        }
        const oldBlock = content.slice(startIdx, i);
        console.log("🗑️ Удалён старый блок из " + file + ":\n" + oldBlock.trim());
        const pm = oldBlock.match(/(?:localhost|127\.0\.0\.1):(\d+)/);
        if (pm && pm[1] !== port) foundPorts.add(pm[1]);

        content = content.slice(0, startIdx) + "\n" + content.slice(i);
        changed = true;
      }

      if (changed) {
        content = content.replace(/\n{3,}/g, "\n\n").trim() + "\n";
        fs.writeFileSync(file, content, "utf8");
      }
    }

    // Записываем ровно один чистый блок в основной Caddyfile
    let mainContent = fs.existsSync(mainFile) ? fs.readFileSync(mainFile, "utf8").trimEnd() : "";
    const newBlock = `\n\n${domain} {\n    reverse_proxy 127.0.0.1:${port}\n}\n`;
    fs.writeFileSync(mainFile, mainContent + newBlock, "utf8");
    console.log("✅ Добавлен чистый блок в " + mainFile + " -> 127.0.0.1:" + port);

    if (foundPorts.size > 0) {
      fs.writeFileSync("/tmp/old_engame_ports", Array.from(foundPorts).join("\n"), "utf8");
    }
  ' "$MAIN_CADDY" "$DOMAIN" "$APP_PORT" "$FOUND_FILES"

  # Останавливаем процессы старого сайта, если они висели на другом порту
  if [ -f "/tmp/old_engame_ports" ]; then
    while read -r OLD_PORT; do
      [ -n "$OLD_PORT" ] || continue
      echo "🛑 Останавливаем процесс другого сайта на порту $OLD_PORT..."
      fuser -k "${OLD_PORT}/tcp" >/dev/null 2>&1 || true
    done < /tmp/old_engame_ports
    rm -f /tmp/old_engame_ports
  fi

  echo "🔎 Валидация конфигурации Caddy..."
  caddy validate --config "$MAIN_CADDY" --adapter caddyfile || true

  echo "🔄 Перезапуск Caddy..."
  systemctl restart caddy
  sleep 1
  systemctl is-active --quiet caddy && echo "✅ Caddy успешно перезапущен!"
fi

# 5. Проверяем, какой сайт реально отдаёт домен прямо сейчас
echo "🌐 Проверка заголовка (<title>) локально на 127.0.0.1:$APP_PORT:"
curl -s "http://127.0.0.1:$APP_PORT/" | grep -io "<title>.*</title>" || true

echo "🌐 Проверка заголовка (<title>) на https://$DOMAIN/:"
curl -skL "https://$DOMAIN/" | grep -io "<title>.*</title>" || true

echo "===================================================="
echo "🎉 ГОТОВО! Обновите браузер через Ctrl+F5:"
echo "👉 Главная:         https://$DOMAIN/"
echo "👉 Экран доски:     https://$DOMAIN/board"
echo "👉 Панель ведущего: https://$DOMAIN/host"
echo "👉 Печать карточек: https://$DOMAIN/print"
echo "===================================================="
