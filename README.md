# Warframe Bless Helper

A small Cloudflare Worker app that generates Warframe relay blessing messages: bot commands, squad roles, whisper reminders and roll-call messages.

Refactored from my Python [blessing app](https://github.com/cyroth/warframe).

## Features

- Single-page form for region, relay, relay instance, blessers and an optional backup.
- Generates the `!bless` bot command, squad message, per-blesser whispers, roll call and thank-you message.
- Light/dark theme picker with **System**, **Light** and **Dark** options. Defaults to Dark on first visit and stores the choice in `localStorage` under the `theme` key.
- No external assets or CDNs: all CSS and client JavaScript are served by the Worker itself.
- All user input is HTML-escaped and responses include a restrictive Content Security Policy.

## Project layout

```
src/
  index.js        Worker fetch handler, routing and response headers
  blessings.js    Pure validation and message generation logic
  template.js     Escaped HTML rendering
  assets.js       Embedded CSS, client JS and theme bootstrap script
test/
  blessings.test.js
  worker.test.js
```

## Run locally

Requires Node.js 20 or newer.

```sh
npm ci
npm run dev
```

The app will be available at <http://127.0.0.1:8787>. To reset the saved theme, clear the `theme` key in DevTools > Application > Local Storage.

## Development

The repository includes a lockfile, so use `npm ci` for a reproducible install.

```sh
npm test
npm run format:check
```

Run `npm run format` before committing if Prettier reports formatting changes.

Before the first deployment, authenticate Wrangler and select or add the Cloudflare account that owns the Worker:

```sh
npx wrangler login
npm run deploy
```

`wrangler.toml` identifies the Worker as `warframe-bless-javascript` and uses `src/index.js` as its entry point.

## Scripts

| Command                | Description                                      |
| ---------------------- | ------------------------------------------------ |
| `npm run dev`          | Start the local Wrangler dev server on port 8787 |
| `npm test`             | Run the unit tests with Node's built-in runner   |
| `npm run format`       | Format the project with Prettier                 |
| `npm run format:check` | Check formatting without writing files           |
| `npm run deploy`       | Deploy the Worker with Wrangler                  |

## Output format

The generated message formats are intentionally kept compatible with the original app. Inputs are trimmed and leading `@` characters on usernames are stripped before generation.
