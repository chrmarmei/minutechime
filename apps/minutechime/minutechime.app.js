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

function onFire() {
  buzz();
  startTime = Date.now(); // restart the countdown after each signal
}

function startTimer() {
  stopTimer();
  timer = setInterval(onFire, settings.minutes * 60 * 1000);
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

function clockStr() {
  const d = new Date();
  return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
}

function countdownStr() {
  // remaining time to the next buzz, M:SS
  const total = settings.minutes * 60;
  const left = Math.max(0, total - Math.floor((Date.now() - startTime) / 1000));
  return Math.floor(left / 60) + ":" + pad2(left % 60);
}

function drawDisplay() {
  const clock = clockStr();
  const main = displayMode === "running" ? countdownStr() : null;
  const key = (main || "") + "|" + clock;
  if (key === lastDisplay) return;
  lastDisplay = key;
  g.setBgColor(0, 0, 0);
  g.setColor(1, 1, 1);
  g.setFontAlign(0, 0);
  if (main) {
    // full-screen running view: big countdown, clock below
    g.clear();
    g.setFontVector(16);
    g.drawString("Minutechime", 88, 12);
    g.setFontVector(60);
    g.drawString(main, 88, 80);
    g.setFontVector(24);
    g.drawString(clock, 88, 150);
  } else {
    // menu view: clock at the bottom
    g.clearRect(0, 148, 175, 175);
    g.setFontVector(28);
    g.drawString(clock, 88, 162);
  }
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
  // full-screen view: big countdown with the current time below;
  // tap = back to menu, button = exit to launcher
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
setWatch(function () {
  if (displayMode === "running") { stopTimer(); showMenu(); }
}, "touch", { repeat: false });

Bangle.loadWidgets();
showMenu();
