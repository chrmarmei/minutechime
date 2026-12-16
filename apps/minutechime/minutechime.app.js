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
let displayTimer = null;
let displayMode = "menu";
let startTime = 0;
let lastDisplay = "";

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

function pad2(n) {
  return ("0" + n).slice(-2);
}

function displayStr() {
  if (displayMode === "running") {
    // countdown to the next buzz, M:SS
    const total = settings.minutes * 60;
    const left = Math.max(0, total - Math.floor((Date.now() - startTime) / 1000));
    return Math.floor(left / 60) + ":" + pad2(left % 60);
  }
  const d = new Date();
  return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
}

function drawDisplay() {
  const t = displayStr();
  if (t === lastDisplay) return;
  lastDisplay = t;
  g.setBgColor(0, 0, 0);
  g.clearRect(0, 148, 175, 175);
  g.setColor(1, 1, 1);
  g.setFontAlign(0, 0);
  g.setFontVector(28);
  g.drawString(t, 88, 162);
}

// redraw at most every 10 s to save battery
function startDisplay(mode) {
  stopDisplay();
  displayMode = mode;
  if (mode === "running") startTime = Date.now();
  lastDisplay = "";
  drawDisplay();
  displayTimer = setInterval(drawDisplay, 10000);
}

function stopDisplay() {
  if (displayTimer) {
    clearInterval(displayTimer);
    displayTimer = null;
  }
}

function showRunning() {
  E.showMenu({
    "": { title: "Minutechime" },
    "Every": settings.minutes + " min",
    "Stop": function () { stopTimer(); showMenu(); },
    "< Exit": function () { stopTimer(); stopDisplay(); load(); }
  });
  startDisplay("running");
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
    "< Exit": function () { stopDisplay(); load(); }
  });
  startDisplay("menu");
}

const btn = typeof BTN !== "undefined" ? BTN : BTN1;
setWatch(function () { stopTimer(); stopDisplay(); load(); }, btn, { repeat: true, edge: "falling" });

Bangle.loadWidgets();
showMenu();
