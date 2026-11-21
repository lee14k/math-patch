# Math Patch

A tablet-friendly React and TypeScript practice game for third-grade math properties. Students fill in numbers, use hints, and practice in five-problem rounds. The current round and solved counts are saved in the browser on each device.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

To test the production build, run `npm run build` and then `npm start`. The server listens on port 3000 by default and accepts a `PORT` environment variable.

## Deploy to Railway

Connect a repository containing this directory to a Railway service, or run `railway up` from this directory after linking the Railway project. Use the directory containing the Dockerfile as the service root. The Dockerfile builds the React app and starts its web server on Railway's assigned port. Generate a public domain in the service's networking settings to open the game on a tablet.

[Railway Dockerfile documentation](https://docs.railway.com/builds/dockerfiles)
