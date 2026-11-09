# SpeakEasy — Communication made easier

A browser-based AAC (Augmentative and Alternative Communication) starter app for people with speech disabilities.

## Requirements
- Node.js 20.9 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Deploy to Vercel
1. Create a GitHub repository and push this project.
2. Import the repository in Vercel.
3. Keep the framework preset as Next.js and deploy.

## Included in this starter
- English and Hindi phrase display
- Tap-to-speak using the browser Speech Synthesis API
- Female/male voice preference (best-effort voice selection; actual voices depend on the device/browser)
- Categories, search, favourites and stop speech
- Add and delete custom phrases
- LocalStorage persistence on the same browser/device
- Responsive layout for phones, tablets and desktops

## Important notes
- This starter does not require a database or login.
- LocalStorage data does not automatically sync to other devices and may be lost if browser site data is cleared.
- The Web Speech API voice list differs between browsers and operating systems. Some devices may not have Hindi voices or a voice clearly identified as male/female.
- Test speech on the actual target device, especially Hindi pronunciation and accessibility with screen readers.
