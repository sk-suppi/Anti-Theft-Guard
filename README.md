# Anti-Theft Guard

A React-based anti-theft protection system using the Web Bluetooth API.

---

## Quick Start

```powershell
npm install
npm run dev
```

The app opens at **http://localhost:5173**

---

## Browser Requirements

| Browser | Web Bluetooth | Notes |
|---------|--------------|-------|
| Chrome 56+ | ✅ | Desktop & Android |
| Edge 79+   | ✅ | Desktop & Android |
| Opera 43+  | ✅ | |
| Firefox    | ❌ | Not supported |
| Safari     | ❌ | Not supported |

The page **must** be on `localhost` or `HTTPS`. Web Bluetooth is blocked on plain HTTP.

---

## Important Technical Limitation

> **Web Bluetooth cannot measure distance.**

There is no standard API to read RSSI (signal strength) or calculate distance in
centimetres or metres. This app detects the moment a Bluetooth device *disconnects*
(goes out of range, powers off, or loses the connection). It cannot give a precise
"10-metre" threshold — that is a hardware-level feature not exposed by browsers.

---

## Features

- Real Bluetooth device pairing via GATT (Chrome/Edge)
- Protection mode: alarm fires on unexpected disconnection
- Alarm sound (`/public/alarm.mp3`) with Web Audio API oscillator fallback
- Browser desktop notifications (requires permission)
- Alert history stored in `localStorage` (persists across page reloads)
- Settings saved in `localStorage`
- Full simulation mode — no hardware needed
- Responsive design (desktop, tablet, mobile)

---

## Project Structure

```
Anti-Theft-Guard/
├── public/
│   ├── alarm.mp3          ← WAV audio (beeping alarm tone)
│   └── shield.svg         ← Favicon
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx        ← Main status + controls + simulation
│   │   ├── BluetoothConnection.jsx ← Connect/disconnect + how-it-works
│   │   ├── AlertPopup.jsx       ← Modal alert with alarm controls
│   │   ├── AlertHistory.jsx     ← Filterable event log
│   │   ├── Settings.jsx         ← Alarm, notifications, simulation, storage
│   │   └── Sidebar.jsx          ← Navigation + live status
│   ├── hooks/
│   │   └── useBluetooth.js      ← All Bluetooth + alarm + notification logic
│   ├── App.jsx            ← Layout, routing, AlertPopup mounting
│   ├── App.css            ← All styles (dark theme, responsive)
│   └── main.jsx           ← React root
├── index.html
├── package.json
├── vite.config.js
└── .eslintrc.cjs
```

---

## Test Checklist

### Simulation tests (no hardware needed — run in Chrome/Edge)

| # | Test | How to test | Expected |
|---|------|-------------|----------|
| 1 | App loads without errors | Open http://localhost:5173 | Dashboard visible, no console errors |
| 2 | Sidebar navigation | Click each nav item | Correct page renders |
| 3 | Mobile hamburger menu | Resize < 768px, tap ☰ | Sidebar slides in |
| 4 | Simulate Connect | Dashboard → "Simulate Connect" | Status cards update, event in history |
| 5 | Simulate Disconnect (protection OFF) | Ensure protection OFF, click "Simulate Disconnect" | Info entry added, NO alarm |
| 6 | Enable Protection (simulation mode) | Settings → enable Simulation Mode, then Dashboard → "Enable Protection" | Protection: Active |
| 7 | Simulate Disconnect (protection ON) | Protection ON, click "Simulate Disconnect" | Alarm sounds, alert popup appears |
| 8 | Stop Alarm via popup | While alarm active, click "Stop Alarm" in popup | Alarm stops |
| 9 | Stop Alarm via dashboard banner | While alarm active, click "Stop Alarm" in red banner | Alarm stops |
| 10 | Dismiss popup | Click "Dismiss" or press Escape | Popup closes |
| 11 | Test Alarm button | Dashboard → "Test Alarm" | Alarm sounds, test entry in history |
| 12 | Duplicate alert guard | Simulate Disconnect twice rapidly | Only ONE alert fires |
| 13 | Test Notification | Dashboard → "Test Notification" | Browser asks for permission, then sends notification |
| 14 | Alert History filter | History page → click filter tabs | List filters correctly |
| 15 | Clear History (confirm) | History page → "Clear All" (first click = confirm, second = execute) | History clears |
| 16 | LocalStorage persistence | Add events, refresh page | History still present |
| 17 | Settings saved | Change volume, refresh page | Volume setting retained |
| 18 | Alarm volume | Settings → move volume slider | Volume changes in real time |
| 19 | Disable alarm | Settings → uncheck "Enable Alarm Sound", trigger test alarm | No audio plays |
| 20 | Disable protection | With protection ON, click "Disable Protection" | Protection turns off, alarm stops |
| 21 | Manual disconnect | While connected, click "Disconnect" | No alarm, info event logged |
| 22 | Reconnect after disconnect | Simulate Connect → Disconnect → Simulate Connect | Works correctly each cycle |
| 23 | Responsive layout (tablet) | 768px viewport | Cards 2-col, sidebar hidden behind menu |
| 24 | Responsive layout (mobile) | 480px viewport | Buttons full width, single column |

### Real Bluetooth tests (Chrome/Edge + BT device required)

| # | Test | Expected |
|---|------|----------|
| 25 | Connect real device | Dashboard → "Connect Device" → picker shows → select device | Connected |
| 26 | GATT server connection | After pairing | `gattserverdisconnected` listener attached |
| 27 | Out-of-range disconnect | Move device out of range with protection ON | Alarm fires |
| 28 | Power off device | Turn off BT device with protection ON | Alarm fires |
| 29 | Intentional disconnect | "Disconnect" button with protection OFF | No alarm |
| 30 | No duplicate listeners | Reconnect same device multiple times | One event per disconnection |

---

## Known Limitations

1. **Distance detection** — not possible via Web Bluetooth. Alert triggers on connection loss only.
2. **iOS / Firefox** — Web Bluetooth is not supported.
3. **Autoplay policy** — if the Test Alarm button is not triggered by a direct user click (e.g., from an automated script), the browser may block audio. The Web Audio API oscillator fallback handles this in most cases.
4. **GATT connection** — some devices do not expose GATT services and may show a `NotSupportedError`. The app handles this gracefully.
5. **alarm.mp3** — the included file is a WAV container renamed to `.mp3`. All major browsers play it correctly. If you want a true MP3, replace `public/alarm.mp3` with any MP3 file.
