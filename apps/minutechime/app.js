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

function showRunning() {
  E.showMenu({
    "": { title: "Minutechime" },
    "Every": settings.minutes + " min",
    "Stop": function () { stopTimer(); showMenu(); },
    "< Exit": function () { stopTimer(); load(); }
  });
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
    "< Exit": function () { load(); }
  });
}

const btn = typeof BTN !== "undefined" ? BTN : BTN1;
setWatch(function () { stopTimer(); load(); }, btn, { repeat: true, edge: "falling" });

Bangle.loadWidgets();
showMenu();
