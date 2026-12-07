// Начальная база вопросов и настроек игры (Уровень A1–A2)

function svgCard(bg1, bg2, emoji, label) {
  const safeLabel = String(label || "Clue")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
    <rect width="400" height="300" rx="16" fill="#EFE9DF"/>
    <rect x="16" y="16" width="368" height="268" rx="10" fill="#FDFBF7" stroke="#D9D0C2" stroke-width="1.5"/>
    <line x1="16" y1="64" x2="384" y2="64" stroke="#E5DDD0" stroke-width="1"/>
    <circle cx="42" cy="40" r="6" fill="${bg1 || "#9A5508"}"/>
    <text x="60" y="45" font-size="14" font-weight="500" fill="#7B7266" font-family="IBM Plex Mono, monospace">Visual clue</text>
    <text x="200" y="182" font-size="28" font-weight="500" fill="#1F1B16" text-anchor="middle" font-family="IBM Plex Sans, Segoe UI, sans-serif">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getDefaultData() {
  return {
    settings: {
      gameTitle: "ENGLISH TEAM BATTLE",
      gameSubtitle: "Interactive Classroom Game (A1–A2)",
      currentScreen: "lobby", // lobby | round1 | round2 | round3 | round4 | podium
      activeTeamId: "team1",
      soundEnabled: true,
      lobbyMusicEnabled: false,
      boardZoom: 100,
      announcement: "", // всплывающее сообщение на доске
      round1Points: 100,
      round4Duration: 60,
      round4PointsPerWord: 100,
      round4BonusPoints: 200,
      customSounds: {
        correct: "",
        wrong: "",
        fanfare: "",
        bonus: "",
        alarm: "",
        podium: "",
        timerStart: "",
        reveal: "",
        risk: "",
        duel: "",
        roundStart: "",
        drumroll: "",
        applause: "",
        sadTrombone: "",
        lobbyMusic: ""
      },
      customSoundButtons: []
    },

    teams: [
      { id: "team1", name: "Red Lions", color: "#ef4444", icon: "🦁", score: 0 },
      { id: "team2", name: "Blue Eagles", color: "#3b82f6", icon: "🦅", score: 0 },
      { id: "team3", name: "Green Foxes", color: "#10b981", icon: "🦊", score: 0 }
    ],

    // РАУНД 1: 4 ФОТО 1 СЛОВО
    round1: {
      currentIndex: 0,
      guessedIndices: [], // какие буквы уже введены на доске (массив букв по позициям)
      usedLetterPoolIndices: [], // какие кнопки из пула букв нажаты
      revealedPositions: [], // позиции букв, открытые подсказкой ведущего
      hiddenPoolIndices: [], // лишние буквы, убранные подсказкой
      answerRevealed: false,
      zoomedImageIndex: null, // 0..3 если фото увеличено на доске
      items: [
        {
          id: "r1_1",
          word: "MORNING",
          translation: "Утро",
          hint: "Первая часть дня, когда мы просыпаемся и пьём кофе",
          points: 100,
          solvedByTeamId: null,
          images: [
            "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=600&q=80"
          ],
          fallbacks: [
            svgCard("#f59e0b", "#d97706", "☕", "Hot Coffee"),
            svgCard("#ef4444", "#b91c1c", "⏰", "7:00 AM Alarm"),
            svgCard("#fb923c", "#ea580c", "🌅", "Sunrise"),
            svgCard("#10b981", "#059669", "🍳", "Breakfast")
          ],
          letterPool: ["M", "O", "R", "N", "I", "N", "G", "E", "A", "T", "S", "L"]
        },
        {
          id: "r1_2",
          word: "KITCHEN",
          translation: "Кухня",
          hint: "Комната в доме, где готовят еду",
          points: 100,
          solvedByTeamId: null,
          images: [
            "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?auto=format&fit=crop&w=600&q=80"
          ],
          fallbacks: [
            svgCard("#3b82f6", "#1d4ed8", "🧊", "Fridge"),
            svgCard("#ef4444", "#b91c1c", "🍳", "Cooking Pan"),
            svgCard("#10b981", "#047857", "🍽️", "Plates & Fork"),
            svgCard("#8b5cf6", "#6d28d9", "👨‍🍳", "Chef & Food")
          ],
          letterPool: ["K", "I", "T", "C", "H", "E", "N", "B", "O", "R", "A", "S"]
        },
        {
          id: "r1_3",
          word: "HOLIDAY",
          translation: "Отпуск / Праздник / Каникулы",
          hint: "Время, когда не нужно идти на работу или учёбу",
          points: 100,
          solvedByTeamId: null,
          images: [
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1553531384-cc64ac80f931?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=600&q=80"
          ],
          fallbacks: [
            svgCard("#06b6d4", "#0284c7", "🏖️", "Beach & Sea"),
            svgCard("#3b82f6", "#2563eb", "✈️", "Airplane"),
            svgCard("#f59e0b", "#d97706", "🧳", "Suitcase"),
            svgCard("#ec4899", "#db2777", "🎉", "Party & Gifts")
          ],
          letterPool: ["H", "O", "L", "I", "D", "A", "Y", "S", "U", "N", "E", "R"]
        },
        {
          id: "r1_4",
          word: "WEATHER",
          translation: "Погода",
          hint: "Дождь, солнце, снег, ветер одним словом",
          points: 100,
          solvedByTeamId: null,
          images: [
            "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1486496146582-9ffcd0b2b2b7?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=600&q=80"
          ],
          fallbacks: [
            svgCard("#3b82f6", "#1e40af", "🌧️", "Rain & Umbrella"),
            svgCard("#06b6d4", "#0e7490", "❄️", "Snow & Cold"),
            svgCard("#f59e0b", "#b45309", "☀️", "Hot Sun"),
            svgCard("#64748b", "#334155", "⛈️", "Clouds & Storm")
          ],
          letterPool: ["W", "E", "A", "T", "H", "E", "R", "C", "L", "O", "U", "D"]
        },
        {
          id: "r1_5",
          word: "STUDENT",
          translation: "Студент / Ученик",
          hint: "Человек, который ходит на пары и сдаёт экзамены",
          points: 100,
          solvedByTeamId: null,
          images: [
            "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80"
          ],
          fallbacks: [
            svgCard("#8b5cf6", "#6d28d9", "🎓", "University"),
            svgCard("#3b82f6", "#1d4ed8", "📚", "Textbooks"),
            svgCard("#10b981", "#047857", "🎒", "Backpack"),
            svgCard("#f59e0b", "#b45309", "✍️", "Exam & Notes")
          ],
          letterPool: ["S", "T", "U", "D", "E", "N", "T", "B", "O", "K", "L", "A"]
        },
        {
          id: "r1_6",
          word: "WINTER",
          translation: "Зима",
          hint: "Самое холодное время года",
          points: 100,
          solvedByTeamId: null,
          images: [
            "https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1517299321609-52687d1bc55a?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80"
          ],
          fallbacks: [
            svgCard("#0284c7", "#0369a1", "⛄", "Snowman"),
            svgCard("#6366f1", "#4338ca", "🧣", "Scarf & Gloves"),
            svgCard("#06b6d4", "#0e7490", "⛷️", "Skiing"),
            svgCard("#ef4444", "#b91c1c", "🍵", "Hot Tea")
          ],
          letterPool: ["W", "I", "N", "T", "E", "R", "S", "O", "C", "L", "D", "A"]
        },
        {
          id: "r1_7",
          word: "SUMMER",
          translation: "Лето",
          hint: "Самое жаркое время года, море и мороженое",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/summer-1.jpg",
            "/r1-photos/summer-2.jpg",
            "/r1-photos/summer-3.jpg",
            "/r1-photos/summer-4.jpg"
          ],
          fallbacks: [
            svgCard("#f59e0b", "#f59e0b", "", "Sunny Beach"),
            svgCard("#ec4899", "#ec4899", "", "Ice Cream"),
            svgCard("#eab308", "#eab308", "", "Sunflowers"),
            svgCard("#06b6d4", "#06b6d4", "", "Sunglasses")
          ],
          letterPool: ["E","Y","R","J","U","X","H","M","M","J","S","L"]
        },
        {
          id: "r1_8",
          word: "AUTUMN",
          translation: "Осень",
          hint: "Время года, когда желтеют и опадают листья",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/autumn-1.jpg",
            "/r1-photos/autumn-2.jpg",
            "/r1-photos/autumn-3.jpg",
            "/r1-photos/autumn-4.jpg"
          ],
          fallbacks: [
            svgCard("#ea580c", "#ea580c", "", "Orange Leaves"),
            svgCard("#d97706", "#d97706", "", "Pumpkin"),
            svgCard("#b45309", "#b45309", "", "Autumn Park"),
            svgCard("#64748b", "#64748b", "", "Rainy Day")
          ],
          letterPool: ["U","T","R","N","S","J","G","P","U","Y","M","A"]
        },
        {
          id: "r1_9",
          word: "SPRING",
          translation: "Весна",
          hint: "Время года после зимы, когда всё цветёт",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/spring-1.jpg",
            "/r1-photos/spring-2.jpg",
            "/r1-photos/spring-3.webp",
            "/r1-photos/spring-4.jpg"
          ],
          fallbacks: [
            svgCard("#ec4899", "#ec4899", "", "Cherry Blossom"),
            svgCard("#ef4444", "#ef4444", "", "Tulips"),
            svgCard("#10b981", "#10b981", "", "Green Meadow"),
            svgCard("#8b5cf6", "#8b5cf6", "", "Butterfly")
          ],
          letterPool: ["N","F","G","C","P","S","W","R","I","S","S","L"]
        },
        {
          id: "r1_10",
          word: "SCHOOL",
          translation: "Школа",
          hint: "Место, где дети учатся на уроках",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/school-1.webp",
            "/r1-photos/school-2.jpg",
            "/r1-photos/school-3.jpg",
            "/r1-photos/school-4.jpg"
          ],
          fallbacks: [
            svgCard("#3b82f6", "#3b82f6", "", "Classroom"),
            svgCard("#10b981", "#10b981", "", "Blackboard"),
            svgCard("#f59e0b", "#f59e0b", "", "School Bus"),
            svgCard("#ef4444", "#ef4444", "", "Pencils")
          ],
          letterPool: ["O","A","L","Z","C","T","D","H","O","D","S","L"]
        },
        {
          id: "r1_11",
          word: "DOCTOR",
          translation: "Врач / Доктор",
          hint: "Специалист, который лечит людей в больнице",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/doctor-1.jpg",
            "/r1-photos/doctor-2.jpg",
            "/r1-photos/doctor-3.jpg",
            "/r1-photos/doctor-4.jpg"
          ],
          fallbacks: [
            svgCard("#0284c7", "#0284c7", "", "Stethoscope"),
            svgCard("#3b82f6", "#3b82f6", "", "Hospital"),
            svgCard("#ef4444", "#ef4444", "", "Medicine"),
            svgCard("#10b981", "#10b981", "", "Medical Coat")
          ],
          letterPool: ["S","O","D","R","R","T","C","J","K","O","D","T"]
        },
        {
          id: "r1_12",
          word: "TRAVEL",
          translation: "Путешествие",
          hint: "Поездки в другие города и страны",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/travel-1.jpg",
            "/r1-photos/travel-2.jpg",
            "/r1-photos/travel-3.jpg",
            "/r1-photos/travel-4.jpg"
          ],
          fallbacks: [
            svgCard("#3b82f6", "#3b82f6", "", "Airplane"),
            svgCard("#f59e0b", "#f59e0b", "", "Suitcase"),
            svgCard("#10b981", "#10b981", "", "World Map"),
            svgCard("#6366f1", "#6366f1", "", "Passport")
          ],
          letterPool: ["T","N","L","T","A","X","U","V","E","D","R","B"]
        },
        {
          id: "r1_13",
          word: "FAMILY",
          translation: "Семья",
          hint: "Мама, папа, дети и близкие родственники",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/family-1.jpg",
            "/r1-photos/family-2.jpg",
            "/r1-photos/family-3.jpg",
            "/r1-photos/family-4.jpg"
          ],
          fallbacks: [
            svgCard("#f59e0b", "#f59e0b", "", "Parents & Child"),
            svgCard("#ec4899", "#ec4899", "", "Together"),
            svgCard("#10b981", "#10b981", "", "Family Dinner"),
            svgCard("#8b5cf6", "#8b5cf6", "", "Grandparents")
          ],
          letterPool: ["F","V","M","A","U","X","L","Z","H","I","F","Y"]
        },
        {
          id: "r1_14",
          word: "MUSIC",
          translation: "Музыка",
          hint: "Песни, мелодии и музыкальные инструменты",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/music-1.jpg",
            "/r1-photos/music-2.jpg",
            "/r1-photos/music-3.jpg",
            "/r1-photos/music-4.jpg"
          ],
          fallbacks: [
            svgCard("#d97706", "#d97706", "", "Guitar"),
            svgCard("#334155", "#334155", "", "Piano Keys"),
            svgCard("#3b82f6", "#3b82f6", "", "Headphones"),
            svgCard("#8b5cf6", "#8b5cf6", "", "Concert")
          ],
          letterPool: ["U","S","I","F","C","V","X","C","J","I","I","M"]
        },
        {
          id: "r1_15",
          word: "SPORT",
          translation: "Спорт",
          hint: "Футбол, бег, баскетбол и тренировки",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/sport-1.jpg",
            "/r1-photos/sport-2.jpg",
            "/r1-photos/sport-3.jpg",
            "/r1-photos/sport-4.jpg"
          ],
          fallbacks: [
            svgCard("#10b981", "#10b981", "", "Football"),
            svgCard("#ef4444", "#ef4444", "", "Running"),
            svgCard("#f59e0b", "#f59e0b", "", "Basketball"),
            svgCard("#06b6d4", "#06b6d4", "", "Swimming")
          ],
          letterPool: ["T","C","L","K","P","K","O","O","R","X","S","C"]
        },
        {
          id: "r1_16",
          word: "COFFEE",
          translation: "Кофе",
          hint: "Бодрящий горячий напиток из обжаренных зёрен",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/coffee-1.jpg",
            "/r1-photos/coffee-2.jpg",
            "/r1-photos/coffee-3.jpg",
            "/r1-photos/coffee-4.jpg"
          ],
          fallbacks: [
            svgCard("#78350f", "#78350f", "", "Coffee Beans"),
            svgCard("#b45309", "#b45309", "", "Latte Art"),
            svgCard("#92400e", "#92400e", "", "Cafe Shop"),
            svgCard("#451a03", "#451a03", "", "Espresso")
          ],
          letterPool: ["X","E","F","N","H","D","O","U","E","C","J","F"]
        },
        {
          id: "r1_17",
          word: "FRIEND",
          translation: "Друг",
          hint: "Близкий человек, с которым приятно общаться и проводить время",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/friend-1.jpg",
            "/r1-photos/friend-2.jpg",
            "/r1-photos/friend-3.jpg",
            "/r1-photos/friend-4.jpg"
          ],
          fallbacks: [
            svgCard("#f59e0b", "#f59e0b", "", "Laughing"),
            svgCard("#10b981", "#10b981", "", "Chatting"),
            svgCard("#ec4899", "#ec4899", "", "Team Hug"),
            svgCard("#3b82f6", "#3b82f6", "", "Selfie")
          ],
          letterPool: ["F","V","I","R","S","B","N","O","C","E","G","D"]
        },
        {
          id: "r1_18",
          word: "NATURE",
          translation: "Природа",
          hint: "Леса, горы, реки и окружающий мир",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/nature-1.jpg",
            "/r1-photos/nature-2.jpg",
            "/r1-photos/nature-3.jpg",
            "/r1-photos/nature-4.jpg"
          ],
          fallbacks: [
            svgCard("#10b981", "#10b981", "", "Green Forest"),
            svgCard("#0284c7", "#0284c7", "", "Mountain Lake"),
            svgCard("#06b6d4", "#06b6d4", "", "Waterfall"),
            svgCard("#16a34a", "#16a34a", "", "Green Valley")
          ],
          letterPool: ["N","T","U","R","M","S","Y","E","X","U","O","A"]
        },
        {
          id: "r1_19",
          word: "ANIMAL",
          translation: "Животное",
          hint: "Лев, собака, слон или кошка одним словом",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/animal-1.jpg",
            "/r1-photos/animal-2.jpg",
            "/r1-photos/animal-3.jpg",
            "/r1-photos/animal-4.webp"
          ],
          fallbacks: [
            svgCard("#d97706", "#d97706", "", "Lion"),
            svgCard("#f59e0b", "#f59e0b", "", "Dog"),
            svgCard("#64748b", "#64748b", "", "Elephant"),
            svgCard("#ea580c", "#ea580c", "", "Cat")
          ],
          letterPool: ["N","I","K","L","Y","M","G","D","M","C","A","A"]
        },
        {
          id: "r1_20",
          word: "FRUIT",
          translation: "Фрукт / Фрукты",
          hint: "Яблоки, бананы, апельсины и клубника",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/fruit-1.jpg",
            "/r1-photos/fruit-2.jpg",
            "/r1-photos/fruit-3.jpg",
            "/r1-photos/fruit-4.jpg"
          ],
          fallbacks: [
            svgCard("#ef4444", "#ef4444", "", "Strawberries"),
            svgCard("#eab308", "#eab308", "", "Bananas"),
            svgCard("#f97316", "#f97316", "", "Oranges"),
            svgCard("#16a34a", "#16a34a", "", "Apples")
          ],
          letterPool: ["F","B","U","R","R","Z","T","Z","F","I","C","V"]
        },
        {
          id: "r1_21",
          word: "NIGHT",
          translation: "Ночь",
          hint: "Тёмное время суток, когда на небе луна и звёзды",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/night-1.jpg",
            "/r1-photos/night-2.jpg",
            "/r1-photos/night-3.jpg",
            "/r1-photos/night-4.jpg"
          ],
          fallbacks: [
            svgCard("#475569", "#475569", "", "Full Moon"),
            svgCard("#1e3a8a", "#1e3a8a", "", "Starry Sky"),
            svgCard("#6366f1", "#6366f1", "", "City Lights"),
            svgCard("#ea580c", "#ea580c", "", "Campfire")
          ],
          letterPool: ["N","G","H","T","P","C","K","O","M","G","R","I"]
        },
        {
          id: "r1_22",
          word: "WATER",
          translation: "Вода",
          hint: "Прозрачная жидкость, которую мы пьём каждый день",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/water-1.jpg",
            "/r1-photos/water-2.jpg",
            "/r1-photos/water-3.jpg",
            "/r1-photos/water-4.jpg"
          ],
          fallbacks: [
            svgCard("#0284c7", "#0284c7", "", "Glass of Water"),
            svgCard("#0369a1", "#0369a1", "", "Ocean Waves"),
            svgCard("#06b6d4", "#06b6d4", "", "Raindrops"),
            svgCard("#0891b2", "#0891b2", "", "River Stream")
          ],
          letterPool: ["E","C","A","T","G","T","M","X","Y","W","R","X"]
        },
        {
          id: "r1_23",
          word: "PARTY",
          translation: "Вечеринка / Праздник",
          hint: "Шарики, торт, свечи и весёлое празднование",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/party-1.jpg",
            "/r1-photos/party-2.jpg",
            "/r1-photos/party-3.jpg",
            "/r1-photos/party-4.jpg"
          ],
          fallbacks: [
            svgCard("#ec4899", "#ec4899", "", "Balloons"),
            svgCard("#f59e0b", "#f59e0b", "", "Birthday Cake"),
            svgCard("#8b5cf6", "#8b5cf6", "", "Fireworks"),
            svgCard("#ef4444", "#ef4444", "", "Sparklers")
          ],
          letterPool: ["R","A","X","Y","R","J","G","W","P","T","R","T"]
        },
        {
          id: "r1_24",
          word: "GARDEN",
          translation: "Сад / Огород",
          hint: "Участок с цветами, клумбами и растениями у дома",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/garden-1.jpg",
            "/r1-photos/garden-2.jpg",
            "/r1-photos/garden-3.jpg",
            "/r1-photos/garden-4.jpg"
          ],
          fallbacks: [
            svgCard("#10b981", "#10b981", "", "Watering Can"),
            svgCard("#ec4899", "#ec4899", "", "Rose Garden"),
            svgCard("#d97706", "#d97706", "", "Flower Pots"),
            svgCard("#16a34a", "#16a34a", "", "Vegetables")
          ],
          letterPool: ["A","D","X","R","B","W","N","P","G","E","X","W"]
        },
        {
          id: "r1_25",
          word: "MARKET",
          translation: "Рынок / Магазин",
          hint: "Место, где покупают свежие овощи, фрукты и продукты",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/market-1.jpg",
            "/r1-photos/market-2.jpg",
            "/r1-photos/market-3.webp",
            "/r1-photos/market-4.jpg"
          ],
          fallbacks: [
            svgCard("#16a34a", "#16a34a", "", "Vegetable Stall"),
            svgCard("#f59e0b", "#f59e0b", "", "Fruit Stand"),
            svgCard("#3b82f6", "#3b82f6", "", "Shopping Cart"),
            svgCard("#ea580c", "#ea580c", "", "Spices")
          ],
          letterPool: ["A","R","K","W","X","W","X","E","I","F","T","M"]
        },
        {
          id: "r1_26",
          word: "CINEMA",
          translation: "Кинотеатр",
          hint: "Зал с большим экраном, где смотрят фильмы и едят попкорн",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/cinema-1.jpg",
            "/r1-photos/cinema-2.jpg",
            "/r1-photos/cinema-3.jpg",
            "/r1-photos/cinema-4.jpg"
          ],
          fallbacks: [
            svgCard("#f59e0b", "#f59e0b", "", "Popcorn"),
            svgCard("#dc2626", "#dc2626", "", "Theater Seats"),
            svgCard("#334155", "#334155", "", "Film Reel"),
            svgCard("#6366f1", "#6366f1", "", "Movie Screen")
          ],
          letterPool: ["R","M","E","J","G","R","I","A","A","C","J","N"]
        },
        {
          id: "r1_27",
          word: "OFFICE",
          translation: "Офис",
          hint: "Рабочее место с компьютером, столом и переговорами",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/office-1.jpg",
            "/r1-photos/office-2.jpg",
            "/r1-photos/office-3.jpg",
            "/r1-photos/office-4.jpg"
          ],
          fallbacks: [
            svgCard("#3b82f6", "#3b82f6", "", "Laptop Desk"),
            svgCard("#64748b", "#64748b", "", "Meeting Room"),
            svgCard("#0284c7", "#0284c7", "", "Notebook"),
            svgCard("#475569", "#475569", "", "Skyscraper")
          ],
          letterPool: ["F","O","I","C","E","F","V","U","N","U","I","F"]
        },
        {
          id: "r1_28",
          word: "BEACH",
          translation: "Пляж",
          hint: "Песчаный берег моря с пальмами и зонтиками",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/beach-1.jpg",
            "/r1-photos/beach-2.jpg",
            "/r1-photos/beach-3.jpg",
            "/r1-photos/beach-4.jpg"
          ],
          fallbacks: [
            svgCard("#06b6d4", "#06b6d4", "", "Palm & Sand"),
            svgCard("#f59e0b", "#f59e0b", "", "Seashell"),
            svgCard("#0284c7", "#0284c7", "", "Surfboard"),
            svgCard("#ec4899", "#ec4899", "", "Beach Umbrella")
          ],
          letterPool: ["E","A","C","E","P","U","B","D","H","A","H","E"]
        },
        {
          id: "r1_29",
          word: "DINNER",
          translation: "Ужин",
          hint: "Вечерний приём пищи за красиво накрытым столом",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/dinner-1.jpg",
            "/r1-photos/dinner-2.jpg",
            "/r1-photos/dinner-3.jpg",
            "/r1-photos/dinner-4.jpg"
          ],
          fallbacks: [
            svgCard("#ea580c", "#ea580c", "", "Pasta Plate"),
            svgCard("#b45309", "#b45309", "", "Dining Table"),
            svgCard("#d97706", "#d97706", "", "Roast Meal"),
            svgCard("#ef4444", "#ef4444", "", "Hot Soup")
          ],
          letterPool: ["J","E","D","R","Z","X","N","J","K","I","R","N"]
        },
        {
          id: "r1_30",
          word: "FOREST",
          translation: "Лес",
          hint: "Много высоких деревьев, грибы и дикие звери",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/forest-1.jpg",
            "/r1-photos/forest-2.jpg",
            "/r1-photos/forest-3.jpg",
            "/r1-photos/forest-4.jpg"
          ],
          fallbacks: [
            svgCard("#15803d", "#15803d", "", "Pine Trees"),
            svgCard("#b45309", "#b45309", "", "Mushrooms"),
            svgCard("#78350f", "#78350f", "", "Forest Cabin"),
            svgCard("#16a34a", "#16a34a", "", "Deer")
          ],
          letterPool: ["F","V","R","O","D","D","S","F","W","E","G","T"]
        },
        {
          id: "r1_31",
          word: "TRAIN",
          translation: "Поезд",
          hint: "Транспорт, который едет по рельсам между городами",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/train-1.jpg",
            "/r1-photos/train-2.jpg",
            "/r1-photos/train-3.jpg",
            "/r1-photos/train-4.jpg"
          ],
          fallbacks: [
            svgCard("#3b82f6", "#3b82f6", "", "Passenger Train"),
            svgCard("#64748b", "#64748b", "", "Station"),
            svgCard("#475569", "#475569", "", "Rails"),
            svgCard("#dc2626", "#dc2626", "", "Steam Train")
          ],
          letterPool: ["T","B","N","S","A","F","F","I","N","Z","R","U"]
        },
        {
          id: "r1_32",
          word: "FLOWER",
          translation: "Цветок",
          hint: "Роза, ромашка или тюльпан в букете",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/flower-1.jpg",
            "/r1-photos/flower-2.jpg",
            "/r1-photos/flower-3.jpg",
            "/r1-photos/flower-4.jpg"
          ],
          fallbacks: [
            svgCard("#dc2626", "#dc2626", "", "Red Rose"),
            svgCard("#eab308", "#eab308", "", "Daisy"),
            svgCard("#ec4899", "#ec4899", "", "Bouquet"),
            svgCard("#f59e0b", "#f59e0b", "", "Bee & Blossom")
          ],
          letterPool: ["F","V","O","L","X","L","E","J","K","W","L","R"]
        },
        {
          id: "r1_33",
          word: "HOUSE",
          translation: "Дом",
          hint: "Здание с крышей, дверью и уютными комнатами для жизни",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/house-1.jpg",
            "/r1-photos/house-2.jpg",
            "/r1-photos/house-3.jpg",
            "/r1-photos/house-4.jpg"
          ],
          fallbacks: [
            svgCard("#3b82f6", "#3b82f6", "", "House Exterior"),
            svgCard("#d97706", "#d97706", "", "Living Room"),
            svgCard("#10b981", "#10b981", "", "Front Door"),
            svgCard("#b45309", "#b45309", "", "Roof & Chimney")
          ],
          letterPool: ["E","U","X","S","T","U","D","W","O","X","H","Z"]
        },
        {
          id: "r1_34",
          word: "STREET",
          translation: "Улица",
          hint: "Городская дорога со зданиями, фонарями и светофорами",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/street-1.jpg",
            "/r1-photos/street-2.jpg",
            "/r1-photos/street-3.jpg",
            "/r1-photos/street-4.jpg"
          ],
          fallbacks: [
            svgCard("#475569", "#475569", "", "City Street"),
            svgCard("#f59e0b", "#f59e0b", "", "Crosswalk"),
            svgCard("#d97706", "#d97706", "", "Street Lamp"),
            svgCard("#0284c7", "#0284c7", "", "Sidewalk Cafe")
          ],
          letterPool: ["E","G","T","H","T","X","W","R","E","F","S","L"]
        },
        {
          id: "r1_35",
          word: "SLEEP",
          translation: "Сон / Спать",
          hint: "Отдых ночью в кровати на мягкой подушке",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/sleep-1.jpg",
            "/r1-photos/sleep-2.jpg",
            "/r1-photos/sleep-3.jpg",
            "/r1-photos/sleep-4.jpg"
          ],
          fallbacks: [
            svgCard("#6366f1", "#6366f1", "", "Cozy Bed"),
            svgCard("#f59e0b", "#f59e0b", "", "Sleeping Cat"),
            svgCard("#ec4899", "#ec4899", "", "Sleeping Baby"),
            svgCard("#475569", "#475569", "", "Night Lamp")
          ],
          letterPool: ["P","L","L","L","L","K","G","E","E","K","S","L"]
        },
        {
          id: "r1_36",
          word: "BREAD",
          translation: "Хлеб",
          hint: "Свежая выпечка из пшеницы — батон, багет или тосты",
          points: 100,
          solvedByTeamId: null,
          images: [
            "/r1-photos/bread-1.jpg",
            "/r1-photos/bread-2.jpg",
            "/r1-photos/bread-3.jpg",
            "/r1-photos/bread-4.jpg"
          ],
          fallbacks: [
            svgCard("#d97706", "#d97706", "", "Baguette"),
            svgCard("#b45309", "#b45309", "", "Sliced Loaf"),
            svgCard("#eab308", "#eab308", "", "Wheat Field"),
            svgCard("#f59e0b", "#f59e0b", "", "Croissants")
          ],
          letterPool: ["B","E","A","E","D","L","B","Z","D","W","H","R"]
        }
      ]
    },

    // РАУНД 2: 9 КАРТОЧЕК (С ВОПРОСАМИ И СЮРПРИЗАМИ)
    round2: {
      activeCardId: null,
      showAnswerOnBoard: false,
      cards: [
        {
          id: "c1",
          number: 1,
          type: "question", // question | bonus | double | duel | bomb
          badge: "❓ Question",
          points: 100,
          question: "Name 5 fruits or vegetables in English in 15 seconds!",
          hint: "Назовите 5 фруктов или овощей на английском за 15 секунд",
          answer: "Apple, banana, orange, tomato, potato, carrot, cucumber, lemon...",
          opened: false,
          completedByTeamId: null
        },
        {
          id: "c2",
          number: 2,
          type: "bonus",
          badge: "🎁 Lucky Bonus!",
          points: 100,
          question: "LUCKY CARD! Your team gets +100 points automatically without a question!",
          hint: "Счастливая карточка! Команда получает +100 баллов просто так!",
          answer: "+100 Bonus Points!",
          opened: false,
          completedByTeamId: null
        },
        {
          id: "c3",
          number: 3,
          type: "question",
          badge: "❓ Grammar Fix",
          points: 100,
          question: "Find and fix the mistake in this sentence:\n\"She don't like coffee in the morning.\"",
          hint: "Найдите и исправьте грамматическую ошибку",
          answer: "She DOESN'T like coffee in the morning.",
          opened: false,
          completedByTeamId: null
        },
        {
          id: "c4",
          number: 4,
          type: "double",
          badge: "⚡ Double Points x2",
          points: 200,
          question: "DOUBLE POINTS (200 pts)!\nSay the opposite (антоним) for each word:\n1. BIG   2. COLD   3. HAPPY   4. FAST",
          hint: "Вопрос за двойные баллы (+200)! Назовите 4 антонима",
          answer: "1. SMALL (LITTLE)   2. HOT (WARM)   3. SAD (UNHAPPY)   4. SLOW",
          opened: false,
          completedByTeamId: null
        },
        {
          id: "c5",
          number: 5,
          type: "question",
          badge: "❓ Speaking",
          points: 100,
          question: "Say 3 things you usually do every morning (full sentences in English!).",
          hint: "Скажите 3 полных предложения о том, что вы делаете каждое утро",
          answer: "Example: I wake up at 7 o'clock. I brush my teeth. I have breakfast / drink tea.",
          opened: false,
          completedByTeamId: null
        },
        {
          id: "c6",
          number: 6,
          type: "duel",
          badge: "🔥 All-Teams Blitz!",
          points: 150,
          question: "BLITZ FOR ALL 3 TEAMS!\nThe first team to raise a hand and spell the word «WEDNESDAY» letter by letter gets +150 points!",
          hint: "Блиц для всех команд! Кто первым поднимет руку и произнесёт по буквам слово СРЕДА",
          answer: "W - E - D - N - E - S - D - A - Y",
          opened: false,
          completedByTeamId: null
        },
        {
          id: "c7",
          number: 7,
          type: "question",
          badge: "❓ Numbers",
          points: 100,
          question: "Count backwards from 20 down to 10 in English without mistakes!",
          hint: "Посчитайте в обратном порядке от 20 до 10 по-английски",
          answer: "Twenty, nineteen, eighteen, seventeen, sixteen, fifteen, fourteen, thirteen, twelve, eleven, ten.",
          opened: false,
          completedByTeamId: null
        },
        {
          id: "c8",
          number: 8,
          type: "bomb",
          badge: "💣 Steal & Gift!",
          points: 100,
          question: "SURPRISE CARD!\nName all 4 seasons of the year in English to get +100 pts AND steal 50 pts from any rival team!",
          hint: "Назовите 4 времени года: получите +100 баллов и заберите 50 баллов у любого соперника!",
          answer: "Winter, Spring, Summer, Autumn (Fall)",
          opened: false,
          completedByTeamId: null
        },
        {
          id: "c9",
          number: 9,
          type: "question",
          badge: "❓ Word Order",
          points: 100,
          question: "Put the words in the correct order to make a sentence:\n[ always / on Sunday / late / gets up / my brother ]",
          hint: "Составьте правильное предложение из слов",
          answer: "My brother always gets up late on Sunday.",
          opened: false,
          completedByTeamId: null
        }
      ]
    },

    // РАУНД 3: ВИКТОРИНА (4 КАТЕГОРИИ × 4 ВОПРОСА + ФОТО-ВОПРОСЫ И РАЗГАДКИ)
    round3: {
      activeCell: null, // { catIndex, qIndex } или { backupIndex }
      showAnswerOnBoard: false,
      categories: [
        {
          id: "cat1",
          title: "🌍 Around the World",
          questions: [
            {
              id: "q1_1",
              points: 100,
              question: "Which country gave the Statue of Liberty to the United States?\nA. Canada\nB. England\nC. France\nD. Germany",
              translation: "Какая страна подарила США Статую Свободы? A. Канада, B. Англия, C. Франция, D. Германия.",
              answer: "C. France (Франция).",
              questionImage: "",
              answerImage: "",
              mediaLayout: "text",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q1_2",
              points: 200,
              question: "Name the four countries that make up the United Kingdom.",
              translation: "Назовите четыре страны, которые входят в состав Соединённого Королевства.",
              answer: "England, Scotland, Wales, Northern Ireland (Англия, Шотландия, Уэльс, Северная Ирландия). Все четыре в любом порядке.",
              questionImage: "",
              answerImage: "",
              mediaLayout: "text",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q1_3",
              points: 300,
              question: "Name four independent countries whose English names end in the letters LAND.",
              translation: "Назовите четыре независимые страны, чьи английские названия заканчиваются на LAND.",
              answer: "Любые четыре из Finland, Iceland, Ireland, New Zealand, Poland, Switzerland, Thailand.",
              questionImage: "",
              answerImage: "",
              mediaLayout: "text",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q1_4",
              points: 400,
              question: "Match each menu to its country.\n1. Ramen and tempura.\n2. Tacos and guacamole.\n3. Crêpes and ratatouille.\n4. Risotto and tiramisu.\nCountries — Italy, Japan, France, Mexico.",
              translation: "Соотнесите каждое меню со страной. 1. Рамен и тэмпура. 2. Тако и гуакамоле. 3. Блинчики и рататуй. 4. Ризотто и тирамису. Страны — Италия, Япония, Франция, Мексика.",
              answer: "1. Japan, 2. Mexico, 3. France, 4. Italy.",
              questionImage: "",
              answerImage: "",
              mediaLayout: "text",
              opened: false,
              wonByTeamId: null
            }
          ]
        },
        {
          id: "cat2",
          title: "🎬 Guess the Movie",
          questions: [
            {
              id: "q2_1",
              points: 100,
              question: "A rich man builds a park on an island. The animals there lived millions of years ago. During a storm, the fences stop working.",
              translation: "Богатый человек строит парк на острове. Животные в этом парке жили миллионы лет назад. Во время бури ограждения перестают работать.",
              answer: "Jurassic Park («Парк юрского периода»).",
              questionImage: "/r3-photos/movie-jurassic-q.jpg",
              answerImage: "/r3-photos/movie-jurassic-a.jpg",
              mediaLayout: "side",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q2_2",
              points: 200,
              question: "A worker at a noodle shop dreams of fighting like his heroes. One day, he goes to watch a parade. Then, to everyone’s surprise, he is chosen to become the next champion.",
              translation: "Работник лапшичной мечтает сражаться так же, как его кумиры. Однажды он идёт посмотреть парад. К всеобщему удивлению, именно его выбирают новым чемпионом.",
              answer: "Kung Fu Panda («Кунг-фу Панда»).",
              questionImage: "/r3-photos/movie-kungfu-q.jpg",
              answerImage: "/r3-photos/movie-kungfu-a.jpg",
              mediaLayout: "side",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q2_3",
              points: 300,
              question: "A boy who lives with his aunt and uncle goes to a new school. There, he and two friends try to stop someone from stealing a stone that can give people eternal life.",
              translation: "Мальчик, который живёт с тётей и дядей, поступает в новую школу. Там он и двое его друзей пытаются помешать кому-то украсть камень, который может даровать вечную жизнь.",
              answer: "Harry Potter and the Philosopher’s Stone («Гарри Поттер и философский камень»). Можно засчитать Harry Potter.",
              questionImage: "/r3-photos/movie-harry-q.jpg",
              answerImage: "/r3-photos/movie-harry-a.jpg",
              mediaLayout: "side",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q2_4",
              points: 400,
              question: "A father leaves his children on Earth to look for a new home for people. On one planet he visits, one hour there is equal to seven years on Earth.",
              translation: "Отец оставляет детей на Земле и отправляется искать новый дом для человечества. На одной из планет, которые он посещает, один час равен семи годам на Земле.",
              answer: "Interstellar («Интерстеллар»).",
              questionImage: "/r3-photos/movie-interstellar-q.jpg",
              answerImage: "/r3-photos/movie-interstellar-a.jpg",
              mediaLayout: "side",
              opened: false,
              wonByTeamId: null
            }
          ]
        },
        {
          id: "cat3",
          title: "🕵️ Riddles",
          questions: [
            {
              id: "q3_1",
              points: 100,
              question: "A driver has his headlights off. There are no streetlights. A person dressed in black crosses the road, and the driver stops in time. How did he see the person?",
              translation: "Водитель едет с выключенными фарами. Уличных фонарей нет. Человек в чёрном переходит дорогу, и водитель успевает остановиться. Как он его увидел?",
              answer: "It was daytime. Был день.",
              questionImage: "",
              answerImage: "",
              mediaLayout: "text",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q3_2",
              points: 200,
              question: "Ten candles are burning. You blow out three. The other candles burn down completely. How many candles are left?",
              translation: "Горят десять свечей. Ты задуваешь три. Остальные полностью сгорают. Сколько свечей осталось?",
              answer: "Three. Остались три задутые свечи.",
              questionImage: "",
              answerImage: "",
              mediaLayout: "text",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q3_3",
              points: 300,
              question: "A clock strikes six times. From the first strike to the last, it takes five seconds. How long does it take to strike twelve times at the same speed?",
              translation: "Часы бьют шесть раз. От первого удара до последнего проходит пять секунд. Сколько займут двенадцать ударов с тем же интервалом?",
              answer: "Eleven seconds. Между двенадцатью ударами одиннадцать пауз по секунде.",
              questionImage: "",
              answerImage: "",
              mediaLayout: "text",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q3_4",
              points: 400,
              question: "I’m an odd number. Take away one letter and I become even. What number am I?",
              translation: "Я нечётное число. Убери одну букву, и я стану чётным. Какое я число?",
              answer: "Seven. Убираем S и получаем even («чётный»).",
              questionImage: "",
              answerImage: "",
              mediaLayout: "text",
              opened: false,
              wonByTeamId: null
            }
          ]
        },
        {
          id: "cat4",
          title: "🎞️ Guess the Title from a Frame",
          questions: [
            {
              id: "q4_1",
              points: 100,
              question: "What movie or TV show is this from?",
              translation: "Из какого фильма или сериала этот кадр?",
              answer: "Star Wars: Episode III — Revenge of the Sith («Звёздные войны. Эпизод III: Месть ситхов»). Можно засчитать Star Wars.",
              questionImage: "/r3-photos/frame-starwars-q.jpg",
              answerImage: "/r3-photos/frame-starwars-a.jpg",
              mediaLayout: "frame",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q4_2",
              points: 200,
              question: "What movie or TV show is this from?",
              translation: "Из какого фильма или сериала этот кадр?",
              answer: "The Maze Runner («Бегущий в лабиринте»).",
              questionImage: "/r3-photos/frame-mazerunner-q.jpg",
              answerImage: "/r3-photos/frame-mazerunner-a.jpg",
              mediaLayout: "frame",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q4_3",
              points: 300,
              question: "What movie or TV show is this from?",
              translation: "Из какого фильма или сериала этот кадр?",
              answer: "The Walking Dead («Ходячие мертвецы»).",
              questionImage: "/r3-photos/frame-twd-q.jpg",
              answerImage: "/r3-photos/frame-twd-a.jpg",
              mediaLayout: "frame",
              opened: false,
              wonByTeamId: null
            },
            {
              id: "q4_4",
              points: 400,
              question: "What movie or TV show is this from?",
              translation: "Из какого фильма или сериала этот кадр?",
              answer: "Pirates of the Caribbean: Dead Man’s Chest («Пираты Карибского моря: Сундук мертвеца»). Можно засчитать Pirates of the Caribbean.",
              questionImage: "/r3-photos/frame-pirates-q.jpg",
              answerImage: "/r3-photos/frame-pirates-a.jpg",
              mediaLayout: "frame",
              opened: false,
              wonByTeamId: null
            }
          ]
        }
      ],
      backupQuestions: [
        {
          id: "r3_backup_1",
          categoryTitle: "Around the World (Запасной)",
          points: 200,
          question: "How far apart are Russia and the United States at their closest point?\nA. About 82 km\nB. About 160 km\nC. About 3.8 km\nD. About 40 km",
          translation: "Какое расстояние между Россией и США в ближайшей точке?",
          answer: "C. About 3.8 km. Это расстояние между островами Ратманова и Крузенштерна.",
          questionImage: "",
          answerImage: "",
          mediaLayout: "text",
          opened: false,
          wonByTeamId: null
        }
      ]
    },

    // РАУНД 4: ALIAS CARDS (3 команды × 3 игрока × 10 слов | +100 обычное, +200 бонус №10)
    round4: {
      timerRemaining: 60,
      timerRunning: false,
      wordsPerPlayer: 10,
      playersPerTeam: 3,
      currentBlockIndex: 0, // 0..8 (Блок 1..9)
      completedBlocks: [],
      turnCompleted: false,
      currentTurnGuessedCount: 0,
      currentTurnSkippedCount: 0,
      currentTurnPointsEarned: 0,
      currentTurnActions: [], // [{ wordIndex, points, type }]
      lastWordFlash: 0, // timestamp для анимации "+1 СЛОВО!" на доске
      currentWordIndex: 0,
      wordVisible: false, // скрыто до старта хода, чтобы игрок спиной к доске не подсмотрел
      showTranslationOnBoard: true,
      showHintsOnBoard: true,
      usedWordIndices: [],
      history: [], // [{ teamId, teamName, teamColor, blockIndex, blockNumber, playerNumber, wordsCount, totalWords, skippedCount, points }]
      // 90 базовых слов (3 команды × 3 игрока × 10 слов)
      printableCards: [
        // КОМАНДА 1 — Блок 1 (Игрок 1)
        { word: "UMBRELLA", translation: "Зонтик", hints: "rain, water, open, street", points: 100, bonus: false, blockIndex: 0, teamIndex: 0, playerNumber: 1 },
        { word: "APPLE", translation: "Яблоко", hints: "fruit, red, green, tree", points: 100, bonus: false, blockIndex: 0, teamIndex: 0, playerNumber: 1 },
        { word: "CAR", translation: "Машина", hints: "drive, road, wheels, garage", points: 100, bonus: false, blockIndex: 0, teamIndex: 0, playerNumber: 1 },
        { word: "DENTIST", translation: "Стоматолог", hints: "teeth, doctor, mouth, pain", points: 100, bonus: false, blockIndex: 0, teamIndex: 0, playerNumber: 1 },
        { word: "BED", translation: "Кровать", hints: "sleep, bedroom, night, pillow", points: 100, bonus: false, blockIndex: 0, teamIndex: 0, playerNumber: 1 },
        { word: "COFFEE", translation: "Кофе", hints: "drink, morning, hot, black", points: 100, bonus: false, blockIndex: 0, teamIndex: 0, playerNumber: 1 },
        { word: "CAT", translation: "Кошка", hints: "animal, pet, milk, mouse", points: 100, bonus: false, blockIndex: 0, teamIndex: 0, playerNumber: 1 },
        { word: "CLOCK", translation: "Часы", hints: "time, wall, numbers, morning", points: 100, bonus: false, blockIndex: 0, teamIndex: 0, playerNumber: 1 },
        { word: "SUMMER", translation: "Лето", hints: "hot, sun, beach, holiday", points: 100, bonus: false, blockIndex: 0, teamIndex: 0, playerNumber: 1 },
        { word: "HAPPY", translation: "Счастливый", hints: "smile, good, mood, sad", points: 200, bonus: true, blockIndex: 0, teamIndex: 0, playerNumber: 1 },

        // КОМАНДА 1 — Блок 2 (Игрок 2)
        { word: "PHONE", translation: "Телефон", hints: "call, screen, internet, message", points: 100, bonus: false, blockIndex: 1, teamIndex: 0, playerNumber: 2 },
        { word: "BREAD", translation: "Хлеб", hints: "eat, sandwich, shop, breakfast", points: 100, bonus: false, blockIndex: 1, teamIndex: 0, playerNumber: 2 },
        { word: "TRAIN", translation: "Поезд", hints: "station, ticket, travel, fast", points: 100, bonus: false, blockIndex: 1, teamIndex: 0, playerNumber: 2 },
        { word: "GLASSES", translation: "Очки", hints: "eyes, see, read, face", points: 100, bonus: false, blockIndex: 1, teamIndex: 0, playerNumber: 2 },
        { word: "KITCHEN", translation: "Кухня", hints: "room, cook, food, fridge", points: 100, bonus: false, blockIndex: 1, teamIndex: 0, playerNumber: 2 },
        { word: "DOG", translation: "Собака", hints: "animal, pet, walk, friend", points: 100, bonus: false, blockIndex: 1, teamIndex: 0, playerNumber: 2 },
        { word: "BOOK", translation: "Книга", hints: "read, pages, library, story", points: 100, bonus: false, blockIndex: 1, teamIndex: 0, playerNumber: 2 },
        { word: "SNOWMAN", translation: "Снеговик", hints: "winter, white, carrot, cold", points: 100, bonus: false, blockIndex: 1, teamIndex: 0, playerNumber: 2 },
        { word: "FOOTBALL", translation: "Футбол", hints: "ball, sport, game, goal", points: 100, bonus: false, blockIndex: 1, teamIndex: 0, playerNumber: 2 },
        { word: "FAST", translation: "Быстрый", hints: "slow, run, car, speed", points: 200, bonus: true, blockIndex: 1, teamIndex: 0, playerNumber: 2 },

        // КОМАНДА 1 — Блок 3 (Игрок 3)
        { word: "WATER", translation: "Вода", hints: "drink, sea, rain, cold", points: 100, bonus: false, blockIndex: 2, teamIndex: 0, playerNumber: 3 },
        { word: "PASSPORT", translation: "Паспорт", hints: "document, photo, airport, country", points: 100, bonus: false, blockIndex: 2, teamIndex: 0, playerNumber: 3 },
        { word: "HOUSE", translation: "Дом", hints: "live, family, door, rooms", points: 100, bonus: false, blockIndex: 2, teamIndex: 0, playerNumber: 3 },
        { word: "PIZZA", translation: "Пицца", hints: "cheese, Italy, hot, food", points: 100, bonus: false, blockIndex: 2, teamIndex: 0, playerNumber: 3 },
        { word: "BUS", translation: "Автобус", hints: "city, transport, stop, ticket", points: 100, bonus: false, blockIndex: 2, teamIndex: 0, playerNumber: 3 },
        { word: "DOCTOR", translation: "Врач", hints: "hospital, sick, help, medicine", points: 100, bonus: false, blockIndex: 2, teamIndex: 0, playerNumber: 3 },
        { word: "SUN", translation: "Солнце", hints: "sky, yellow, hot, day", points: 100, bonus: false, blockIndex: 2, teamIndex: 0, playerNumber: 3 },
        { word: "ELEPHANT", translation: "Слон", hints: "big, grey, animal, Africa", points: 100, bonus: false, blockIndex: 2, teamIndex: 0, playerNumber: 3 },
        { word: "SCHOOL", translation: "Школа", hints: "students, teacher, lesson, study", points: 100, bonus: false, blockIndex: 2, teamIndex: 0, playerNumber: 3 },
        { word: "FRIEND", translation: "Друг", hints: "person, together, help, best", points: 200, bonus: true, blockIndex: 2, teamIndex: 0, playerNumber: 3 },

        // КОМАНДА 2 — Блок 4 (Игрок 1)
        { word: "MONEY", translation: "Деньги", hints: "buy, pay, shop, bank", points: 100, bonus: false, blockIndex: 3, teamIndex: 1, playerNumber: 1 },
        { word: "BICYCLE", translation: "Велосипед", hints: "ride, two, wheels, street", points: 100, bonus: false, blockIndex: 3, teamIndex: 1, playerNumber: 1 },
        { word: "BREAKFAST", translation: "Завтрак", hints: "morning, food, eggs, coffee", points: 100, bonus: false, blockIndex: 3, teamIndex: 1, playerNumber: 1 },
        { word: "SEA", translation: "Море", hints: "water, swim, beach, fish", points: 100, bonus: false, blockIndex: 3, teamIndex: 1, playerNumber: 1 },
        { word: "WINDOW", translation: "Окно", hints: "glass, room, open, look", points: 100, bonus: false, blockIndex: 3, teamIndex: 1, playerNumber: 1 },
        { word: "BANANA", translation: "Банан", hints: "yellow, fruit, monkey, sweet", points: 100, bonus: false, blockIndex: 3, teamIndex: 1, playerNumber: 1 },
        { word: "CINEMA", translation: "Кинотеатр", hints: "film, screen, popcorn, ticket", points: 100, bonus: false, blockIndex: 3, teamIndex: 1, playerNumber: 1 },
        { word: "JACKET", translation: "Куртка", hints: "clothes, wear, warm, autumn", points: 100, bonus: false, blockIndex: 3, teamIndex: 1, playerNumber: 1 },
        { word: "FOREST", translation: "Лес", hints: "trees, green, nature, walk", points: 100, bonus: false, blockIndex: 3, teamIndex: 1, playerNumber: 1 },
        { word: "COLD", translation: "Холодный", hints: "winter, ice, snow, hot", points: 200, bonus: true, blockIndex: 3, teamIndex: 1, playerNumber: 1 },

        // КОМАНДА 2 — Блок 5 (Игрок 2)
        { word: "SUPERMARKET", translation: "Супермаркет", hints: "big, shop, buy, food", points: 100, bonus: false, blockIndex: 4, teamIndex: 1, playerNumber: 2 },
        { word: "SHOES", translation: "Обувь / Туфли", hints: "feet, walk, wear, street", points: 100, bonus: false, blockIndex: 4, teamIndex: 1, playerNumber: 2 },
        { word: "ICE CREAM", translation: "Мороженое", hints: "cold, sweet, summer, milk", points: 100, bonus: false, blockIndex: 4, teamIndex: 1, playerNumber: 2 },
        { word: "HOSPITAL", translation: "Больница", hints: "doctor, sick, building, help", points: 100, bonus: false, blockIndex: 4, teamIndex: 1, playerNumber: 2 },
        { word: "MUSIC", translation: "Музыка", hints: "listen, song, dance, sound", points: 100, bonus: false, blockIndex: 4, teamIndex: 1, playerNumber: 2 },
        { word: "MIRROR", translation: "Зеркало", hints: "look, glass, bathroom, face", points: 100, bonus: false, blockIndex: 4, teamIndex: 1, playerNumber: 2 },
        { word: "TAXI", translation: "Такси", hints: "car, driver, pay, yellow", points: 100, bonus: false, blockIndex: 4, teamIndex: 1, playerNumber: 2 },
        { word: "TREE", translation: "Дерево", hints: "green, forest, leaves, nature", points: 100, bonus: false, blockIndex: 4, teamIndex: 1, playerNumber: 2 },
        { word: "CHOCOLATE", translation: "Шоколад", hints: "sweet, brown, candy, milk", points: 100, bonus: false, blockIndex: 4, teamIndex: 1, playerNumber: 2 },
        { word: "TIRED", translation: "Уставший", hints: "sleep, work, rest, evening", points: 200, bonus: true, blockIndex: 4, teamIndex: 1, playerNumber: 2 },

        // КОМАНДА 2 — Блок 6 (Игрок 3)
        { word: "AIRPORT", translation: "Аэропорт", hints: "plane, fly, travel, luggage", points: 100, bonus: false, blockIndex: 5, teamIndex: 1, playerNumber: 3 },
        { word: "BAG", translation: "Сумка", hints: "carry, things, shop, school", points: 100, bonus: false, blockIndex: 5, teamIndex: 1, playerNumber: 3 },
        { word: "FISH", translation: "Рыба", hints: "sea, water, swim, eat", points: 100, bonus: false, blockIndex: 5, teamIndex: 1, playerNumber: 3 },
        { word: "TEACHER", translation: "Учитель", hints: "school, students, lesson, board", points: 100, bonus: false, blockIndex: 5, teamIndex: 1, playerNumber: 3 },
        { word: "PILLOW", translation: "Подушка", hints: "bed, sleep, head, soft", points: 100, bonus: false, blockIndex: 5, teamIndex: 1, playerNumber: 3 },
        { word: "SOUP", translation: "Суп", hints: "hot, spoon, lunch, bowl", points: 100, bonus: false, blockIndex: 5, teamIndex: 1, playerNumber: 3 },
        { word: "MOUNTAIN", translation: "Гора", hints: "high, snow, nature, climb", points: 100, bonus: false, blockIndex: 5, teamIndex: 1, playerNumber: 3 },
        { word: "KEYBOARD", translation: "Клавиатура", hints: "computer, letters, type, buttons", points: 100, bonus: false, blockIndex: 5, teamIndex: 1, playerNumber: 3 },
        { word: "GIFT / PRESENT", translation: "Подарок", hints: "birthday, box, give, holiday", points: 100, bonus: false, blockIndex: 5, teamIndex: 1, playerNumber: 3 },
        { word: "TO SLEEP", translation: "Спать", hints: "bed, night, eyes, dream", points: 200, bonus: true, blockIndex: 5, teamIndex: 1, playerNumber: 3 },

        // КОМАНДА 3 — Блок 7 (Игрок 1)
        { word: "FRIDGE", translation: "Холодильник", hints: "kitchen, cold, milk, food", points: 100, bonus: false, blockIndex: 6, teamIndex: 2, playerNumber: 1 },
        { word: "SNOW", translation: "Снег", hints: "winter, white, cold, sky", points: 100, bonus: false, blockIndex: 6, teamIndex: 2, playerNumber: 1 },
        { word: "TICKET", translation: "Билет", hints: "cinema, train, buy, paper", points: 100, bonus: false, blockIndex: 6, teamIndex: 2, playerNumber: 1 },
        { word: "SHAMPOO", translation: "Шампунь", hints: "hair, wash, shower, bathroom", points: 100, bonus: false, blockIndex: 6, teamIndex: 2, playerNumber: 1 },
        { word: "BRIDGE", translation: "Мост", hints: "river, water, cross, road", points: 100, bonus: false, blockIndex: 6, teamIndex: 2, playerNumber: 1 },
        { word: "TEA", translation: "Чай", hints: "drink, hot, cup, lemon", points: 100, bonus: false, blockIndex: 6, teamIndex: 2, playerNumber: 1 },
        { word: "HOTEL", translation: "Отель", hints: "holiday, room, tourist, sleep", points: 100, bonus: false, blockIndex: 6, teamIndex: 2, playerNumber: 1 },
        { word: "STAIRS", translation: "Лестница", hints: "walk, up, down, floor", points: 100, bonus: false, blockIndex: 6, teamIndex: 2, playerNumber: 1 },
        { word: "RAINBOW", translation: "Радуга", hints: "sky, colors, rain, sun", points: 100, bonus: false, blockIndex: 6, teamIndex: 2, playerNumber: 1 },
        { word: "BIG", translation: "Большой", hints: "small, elephant, size, huge", points: 200, bonus: true, blockIndex: 6, teamIndex: 2, playerNumber: 1 },

        // КОМАНДА 3 — Блок 8 (Игрок 2)
        { word: "RESTAURANT", translation: "Ресторан", hints: "eat, dinner, menu, table", points: 100, bonus: false, blockIndex: 7, teamIndex: 2, playerNumber: 2 },
        { word: "GLOVES", translation: "Перчатки", hints: "hands, winter, cold, warm", points: 100, bonus: false, blockIndex: 7, teamIndex: 2, playerNumber: 2 },
        { word: "MILK", translation: "Молоко", hints: "white, drink, cow, breakfast", points: 100, bonus: false, blockIndex: 7, teamIndex: 2, playerNumber: 2 },
        { word: "CAMERA", translation: "Фотоаппарат", hints: "photo, picture, tourist, look", points: 100, bonus: false, blockIndex: 7, teamIndex: 2, playerNumber: 2 },
        { word: "PARK", translation: "Парк", hints: "walk, trees, city, bench", points: 100, bonus: false, blockIndex: 7, teamIndex: 2, playerNumber: 2 },
        { word: "BACKPACK", translation: "Рюкзак", hints: "bag, school, books, back", points: 100, bonus: false, blockIndex: 7, teamIndex: 2, playerNumber: 2 },
        { word: "WINTER", translation: "Зима", hints: "snow, cold, December, New Year", points: 100, bonus: false, blockIndex: 7, teamIndex: 2, playerNumber: 2 },
        { word: "GARAGE", translation: "Гараж", hints: "car, house, park, door", points: 100, bonus: false, blockIndex: 7, teamIndex: 2, playerNumber: 2 },
        { word: "CHAIR", translation: "Стул", hints: "sit, table, room, four", points: 100, bonus: false, blockIndex: 7, teamIndex: 2, playerNumber: 2 },
        { word: "TO EAT", translation: "Есть / Кушать", hints: "food, hungry, dinner, mouth", points: 200, bonus: true, blockIndex: 7, teamIndex: 2, playerNumber: 2 },

        // КОМАНДА 3 — Блок 9 (Игрок 3)
        { word: "LIBRARY", translation: "Библиотека", hints: "books, read, quiet, students", points: 100, bonus: false, blockIndex: 8, teamIndex: 2, playerNumber: 3 },
        { word: "POCKET", translation: "Карман", hints: "jeans, jacket, money, phone", points: 100, bonus: false, blockIndex: 8, teamIndex: 2, playerNumber: 3 },
        { word: "EGG", translation: "Яйцо", hints: "breakfast, chicken, white, cook", points: 100, bonus: false, blockIndex: 8, teamIndex: 2, playerNumber: 3 },
        { word: "METRO / SUBWAY", translation: "Метро", hints: "train, underground, city, station", points: 100, bonus: false, blockIndex: 8, teamIndex: 2, playerNumber: 3 },
        { word: "BEACH", translation: "Пляж", hints: "sea, sand, sun, summer", points: 100, bonus: false, blockIndex: 8, teamIndex: 2, playerNumber: 3 },
        { word: "WAITER", translation: "Официант", hints: "restaurant, menu, bring, food", points: 100, bonus: false, blockIndex: 8, teamIndex: 2, playerNumber: 3 },
        { word: "LIFT / ELEVATOR", translation: "Лифт", hints: "building, up, down, button", points: 100, bonus: false, blockIndex: 8, teamIndex: 2, playerNumber: 3 },
        { word: "HAT", translation: "Шапка / Шляпа", hints: "head, wear, winter, sun", points: 100, bonus: false, blockIndex: 8, teamIndex: 2, playerNumber: 3 },
        { word: "SWIMMING POOL", translation: "Бассейн", hints: "water, swim, sport, summer", points: 100, bonus: false, blockIndex: 8, teamIndex: 2, playerNumber: 3 },
        { word: "HUNGRY", translation: "Голодный", hints: "eat, food, stomach, dinner", points: 200, bonus: true, blockIndex: 8, teamIndex: 2, playerNumber: 3 }
      ]
    }
  };
}

module.exports = { getDefaultData, svgCard };
