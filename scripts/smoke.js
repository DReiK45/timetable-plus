/* Смоук-тест: парсер расписания и конверсия часовых поясов.
   Запускается в CI: node scripts/smoke.js */
const fs = require("fs");
const html = fs.readFileSync(__dirname + "/../index.html", "utf8");
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("Не найден <script> в index.html"); process.exit(1); }
const core = m[1].slice(0, m[1].indexOf("/* ===== Расписание+: хранилище"));
const { parseSchedulesText, shiftMinutes } = new Function(core +
  "\nreturn { parseSchedulesText, shiftMinutes };")();

const p = parseSchedulesText("пн,ср 9:00-10:35 Матан, ауд. 205\nчт 12:40-14:15 Физика, нечёт");
if (p.error) { console.error("Парсер вернул ошибку: " + p.error); process.exit(1); }
if (p.events.length !== 3) { console.error("Ожидались 3 пары, получено " + p.events.length); process.exit(1); }
if (p.events[2].parity !== "odd") { console.error("Чётность не распознана"); process.exit(1); }

const sh = shiftMinutes(9, 0, 0, "Europe/Moscow", "Europe/Kaliningrad");
if (sh.hh !== 8 || sh.mm !== 0) { console.error("Конверсия МСК->Калининград неверна: " + sh.hh + ":" + sh.mm); process.exit(1); }
console.log("OK: parser + timezones");
