# Rooftop Letters

A meditative anonymous messaging web app. Write messages to strangers, release them as paper airplanes, and receive random messages via incoming airplanes landing on a pixel-art rooftop scene.

![Rooftop Letters](screenshot.png)

## Features

- Pixel-art rooftop scene rendered on HTML canvas at 480x270
- Write anonymous messages and send them as paper airplanes
- Receive random messages from other users via drifting airplanes
- Animated fold, fly, drift, unfold, crumple, and toss sequences
- Twinkling stars, flickering city windows, blinking antenna light
- Content moderation and rate limiting

## Tech Stack

- **Client:** Vanilla TypeScript + Vite, canvas 2D at 60fps
- **Server:** Hono on Node.js + better-sqlite3
- **Font:** Silkscreen (Google Fonts)

## Getting Started

```bash
npm install
npm run dev
```

Opens Vite dev server (client) and Hono backend (port 3000) concurrently.

## How It Works

1. Click the paper on the rooftop to write a message
2. Hit **Send** to fold it into a paper airplane and release it
3. Or hit **Throw away** to crumple and toss it
4. Every 20-60 seconds, a paper airplane may drift in from a stranger
5. Read the message, then let it go
