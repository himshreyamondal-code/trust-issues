# 🛰️ Trust Issues

**Can you guess when your camera loses confidence?**

A webcam game built with the Presage SmartSpectra SDK. Take a dare, bet whether the breathing confidence will **drop** or **hold**, and see if you read your camera correctly.

## 🎮 How to Play

1. Start the camera and wait for a breathing percentage.
2. Press **New dare**.
3. Bet: **drops** or **holds**. Your audience can vote first (**D** or **H**).
4. Do the dare for 30 seconds.
5. Check your score and **Trust Map**.

A drop of 10 points or more counts as "dropped". This is a game rule, not a Presage threshold.

## 🚀 Setup

You need Node.js 22.12+, a supported computer (Windows x64, Apple Silicon Mac or Linux), a camera and a [Presage API key](https://physiology.presagetech.com).

```
npm install
npm install-scripts approve koffi protobufjs esbuild
npm rebuild
npm start
```

Tick consent, paste your key, click **Find cameras**, then **Start**. Press **B** to hide the camera preview.

## 🔒 Consent and Data

- The camera starts only after you agree.
- Video is processed on your computer, and this app does not save it.
- The SDK automatically sends derived measurements to Presage for AI Insights, which involves Anthropic. This cannot be turned off.
- Optional SDK telemetry is off.
- Your API key is not stored in the code.

## ⚠️ Limitations

- Use a camera that gives at least 25 fps (30 is better). Testing ran at about 17 fps, so readings may be unreliable.
- Confidence is not accuracy.
- This is not a medical tool. Only measure people who have agreed.

## 🛠️ Built With

Presage SmartSpectra SDK, Electron, esbuild and JavaScript. Built with help from an AI assistant (Claude).
