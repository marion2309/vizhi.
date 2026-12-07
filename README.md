# Vizhi App (PWA) – Space sees it first. Farmers know it first.
Installable farm early-warning app: works on Android, iOS and desktop, and offline.

## New in the app
- Install to home screen (own icon, full-screen, no browser bar)
- 📍 Use my location · 🌾 Save multiple farms · 🔄 Refresh all farms
- 🔔 Alert history + phone notifications when a farm's risk gets worse (while app is open)
- 🔊 Listen to the alert in Tamil or English · WhatsApp share
- Offline mode: app opens and shows last saved data without internet

## Run locally
`python3 -m http.server 8000` then open http://localhost:8000 (service workers need http://localhost or https).

## Deploy (free, needed for install on phones)
Push to GitHub → Settings → Pages → `main` / root → open `https://<you>.github.io/<repo>/` on your phone → browser menu → **Install app / Add to Home screen**.

## Make a real APK (optional)
Go to https://www.pwabuilder.com, paste your GitHub Pages URL, choose Android → download the package.
