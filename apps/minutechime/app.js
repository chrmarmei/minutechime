/* Minutechime - vibrating interval timer for Bangle.js 2
 *
 * Set an interval in minutes (1-120). The watch vibrates with a short
 * triple pulse every time the interval fires. The last chosen interval
 * is remembered between starts. Exit via "< Exit" or the button to return
 * to the launcher.
 *
 * Install as a proper app (Storage file + .info), never via "Save to
 * Flash" in the IDE - that writes boot code and makes the watch boot
 * straight into this app.
 */

const storage = require("Storage");
const SETTINGS_FILE = "minutechime.json";

const settings = storage.readJSON(SETTINGS_FILE, true) || { minutes: 5 };
let timer = null;
let clockTimer = null;
let lastClock = "";

function saveSettings() {
  storage.write(SETTINGS_FILE, JSON.stringify(settings));
}

function buzz() {
  // three short pulses
  Bangle.buzz(200, 80)
    .then(() => new Promise(resolve => setTimeout(resolve, 200)))
    .then(() => Bangle.buzz(200, 80))
    .then(() => new Promise(resolve => setTimeout(resolve, 200)))
    .then(() => Bangle.buzz(200, 80));
}

function startTimer() {
  stopTimer();
  timer = setInterval(buzz, settings.minutes * 60 * 1000);
}

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function timeStr() {
  const d = new Date();
  return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
}

function drawClock() {
  const t = timeStr();
  if (t === lastClock) return;
  lastClock = t;
  g.setBgColor(0, 0, 0);
  g.clearRect(0, 148, 175, 175);
  g.setColor(1, 1, 1);
  g.setFontAlign(0, 0);
  g.setFontVector(28);
  g.drawString(t, 88, 162);
}

function startClock() {
  stopClock();
  lastClock = "";
  drawClock();
  clockTimer = setInterval(drawClock, 1000);
}

function stopClock() {
  if (clockTimer) {
    clearInterval(clockTimer);
    clockTimer = null;
  }
}

function showRunning() {
  E.showMenu({
    "": { title: "Minutechime" },
    "Every": settings.minutes + " min",
    "Stop": function () { stopTimer(); showMenu(); },
    "< Exit": function () { stopTimer(); stopClock(); load(); }
  });
  startClock();
}

function showMenu() {
  E.showMenu({
    "": { title: "Minutechime" },
    "Minuten": {
      value: settings.minutes,
      min: 1, max: 120, step: 1,
      onchange: function (v) { settings.minutes = v; saveSettings(); }
    },
    "Start": function () { startTimer(); showRunning(); },
    "< Exit": function () { stopClock(); load(); }
  });
  startClock();
}

const btn = typeof BTN !== "undefined" ? BTN : BTN1;
setWatch(function () { stopTimer(); stopClock(); load(); }, btn, { repeat: true, edge: "falling" });

Bangle.loadWidgets();
showMenu();
