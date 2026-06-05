# Kkutmal Battle

A real-time Korean word-chain game built with Vite, React, and Firebase Realtime Database. It is ready to upload to GitHub and deploy on Vercel.

## Game Rules

- The next word must start with the last Korean character of the previous word.
- Each turn has a 10 second time limit.
- Each player starts with 3 lives.
- A player loses when all 3 lives are gone.
- The winner nickname is shown very large on the screen.
- Up to 6 players can join one room, and the room host starts the game.

## Files

- `src/main.jsx`: App code using Firebase Realtime Database.
- `src/styles.css`: App design.
- `firebase.rules.json`: Rules to paste into Firebase Realtime Database Rules.
- `.env.example`: Environment variable example for Vercel and local setup.
- `vercel.json`: Vercel build settings.

## Run Locally

```bash
npm install
npm run dev
```

## Firebase Setup

1. In Firebase Authentication, enable Anonymous sign-in.
2. Use Firebase Realtime Database.
3. Open Realtime Database > Rules.
4. Paste the contents of `firebase.rules.json` and publish.
5. Copy `.env.example` to `.env` and fill in your Firebase web app config.

## Vercel Environment Variables

Add these values in Vercel Project Settings > Environment Variables:

```text
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_DATABASE_URL
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

For your project, the database URL should be:

```text
VITE_FIREBASE_DATABASE_URL=https://rmtakfdltrl-default-rtdb.firebaseio.com
```
