# Minutechime

Vibrating interval timer app for the **Bangle.js 2**. Set an interval in
minutes (1–120) and the watch buzzes with a short triple pulse every time
the interval fires. The last chosen interval is remembered between starts.

## Usage on the watch

1. Open **Minutechime** from the launcher.
2. Set the interval with **Minuten** (1–120).
3. Tap **Start** — the watch vibrates every X minutes.
4. While the timer runs, a full-screen view shows the **remaining time**
   (M:SS, big) with the **current time** (HH:MM) below it. Tap the screen to
   stop and return to the menu; the button stops the timer and returns to
   the launcher.

The countdown restarts after every signal. To save battery the display only
redraws every 10 seconds.

## Installation

### Variant A: App Loader (recommended)

Add this repository as a custom app repository in the
[App Loader](https://banglejs.com/apps) ("My Apps" → custom repo URL), or fork
it on GitHub and install from your fork. The App Loader then installs the app
cleanly with icon and launcher entry.

Alternatively install directly from the official flow: connect at
banglejs.com/apps and upload `apps/minutechime/minutechime.app.js` as a
**Storage file** under the same name `minutechime.app.js`, plus
`apps/minutechime/minutechime.info` as `minutechime.info`.

### Variant B: Espruino Web IDE (manual)

1. Open the [Espruino Web IDE](https://ide.espruino.com), connect to the watch.
2. Settings (gear icon) → **Communications** → set **"Save on Send"** to
   **"To Storage file"** — never "To Flash" (see warning below).
3. Upload `apps/minutechime/minutechime.app.js`; when asked for a filename,
   enter `minutechime.app.js`.
4. Create the launcher entry. Either upload `apps/minutechime/minutechime.info`
   as a Storage file named `minutechime.info`, or type in the console:

   ```js
   require("Storage").write("minutechime.info", JSON.stringify({
     id: "minutechime",
     name: "Minutechime",
     src: "minutechime.app.js",
     type: "app"
   }));
   ```

5. Restart the watch (hold the button 6 s on Bangle.js 2). "Minutechime"
   now appears in the launcher.

Check with `require("Storage").list("minutechime")` — both
`minutechime.app.js` and `minutechime.info` must exist.

### Icon

The icon is optional for the app to work, but recommended: it is shown in the
App Loader list and in the launcher. Bangle.js expects a **PNG** (typically
64×64) — `apps/minutechime/icon.png` is already included and referenced in
`metadata.json` / `apps.json`. A plain `.img` file is not needed for app icons;
`.img` is only used for images drawn in code (`g.drawImage`).

## Warning: never upload with "Save to Flash"

"Save to Flash" in the IDE writes **boot code** (`.bootcde`) that runs
automatically on every start, before the clock/launcher. The watch then
boots straight into the app instead of the clock face.

## Repair: boot loop / boots into the timer

If the watch boots into the timer instead of the clock, or loops with
"updating boot0 -> rebooting":

1. Connect with the [App Loader](https://banglejs.com/apps) (works even during
   a boot loop, since BLE stays active — just retry, best right after a
   reboot).
2. **My Apps** → uninstall and reinstall the **Bootloader** app (writes a
   clean `.boot0`). Or **More → Install default apps** for a full factory
   reset (restore your backup afterwards).
3. If connecting is impossible, erase the boot file via the IDE while the
   connection briefly stands so the watch stops rebooting:

   ```js
   require("Storage").erase(".bootcde")   // IDE "Save to Flash" code
   require("Storage").erase(".boot0")     // bootloader start code
   ```

   Afterwards reinstall the Bootloader app via the App Loader.

A `=undefined` result in the IDE console after `erase()` is normal — it
means the command ran and the file was deleted.

### Backup / restore notes

- App Loader backups are plain JSON files with all storage files; they can be
  restored via **More → Backup/Restore** even during a boot loop (file writes
  work independently of the bootloader).
- To restore a backup **without** the broken boot code, open the JSON in a
  text editor, delete the `.boot0` and `.bootcde` entries, save, then
  restore. Reinstall the Bootloader app afterwards so the watch boots to the
  clock face again.
- A backup made **while** the watch was already broken contains the broken
  boot file — prefer "reinstall Bootloader" / "Install default apps" in that
  case and reinstall only the apps you need.
