# Orayt Carwash Vendo

Dark-mode monitoring and control dashboard for a ₱5 coin-operated carwash vendo. Live status, coin counters, tank levels, a glowing countdown ring, relay controls, analytics, an event ledger, and a hardware config menu for Raspberry Pi, ESP32 or Arduino bridges.

Pricing per ₱5 coin: **2 min water**, **1 min shampoo**, **2 min blower**.

> The app ships with a simulated controller. See `CLAUDE.md` for how to connect real hardware.

## Run in Termux

```bash
pkg update && pkg upgrade -y
pkg install -y nodejs git

git clone https://github.com/<your-user>/orayt-carwash-vendo.git
cd orayt-carwash-vendo
npm install
npm run dev
```

Open `http://localhost:5173` in your phone browser. Check types and produce a production bundle with `npm run build` (output in `dist/`).

## Get an APK

Gradle and the Android SDK are heavy and often fail inside Termux, so the repo builds the APK in GitHub Actions:

1. Push to `main` (or run the workflow manually from the **Actions** tab).
2. Open the finished run and download the **orayt-carwash-vendo-debug** artifact.
3. Unzip it and install `app-debug.apk` (allow installs from your file manager).

If you have a full Android SDK and JDK 17 on a PC, you can build locally instead:

```bash
npm run cap:add     # first time only, generates android/
npm run apk:debug   # APK: android/app/build/outputs/apk/debug/app-debug.apk
```

## Push changes back to GitHub

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"

git init -b main                      # first time only
git add .
git commit -m "Update Orayt Carwash Vendo"
git remote add origin https://github.com/<your-user>/orayt-carwash-vendo.git   # first time only
git push -u origin main
```

When Git asks for a password, paste a GitHub **personal access token** (Settings → Developer settings → Tokens, `repo` scope).

## Project layout

```
src/
  App.tsx                  shell and tab navigation
  types.ts
  hooks/useVendo.ts        state, timers, relay commands, logs
  components/
    Dashboard.tsx          monitoring HUD
    ControlPanel.tsx       ring, pause/resume, service modes
    AnalyticsLog.tsx       charts and event ledger
    HardwareConfig.tsx     GPIO map and calibration
    Ring.tsx               countdown ring
  styles.css
```

## License

MIT
