# No Man's Land

A first-person war game in the browser. Pick a year, pick a war from that time, choose your division, and fight on an island battlefield, from the first recorded war (about 2500 BC) to the present day.

Players who pick the same war fight in the same battle and see each other.

## Run it locally

```
npm install
npm start
```

Then open http://localhost:3000.

## Deploy on Render

This repo includes a `render.yaml` blueprint. In Render, choose **New → Blueprint**, connect this repository, and apply it. Render installs the dependencies and runs `npm start`.

The game itself is plain HTML and JavaScript (three.js from a CDN). `server.js` serves those files and relays multiplayer over a WebSocket at `/ws`.
