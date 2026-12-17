# Waymark · Practical Work 5

Travel wishlist served by Node.js and Express 5. The server provides four read-only routes. The browser saves places in localStorage for the current origin. Changing the host or port opens a different storage area.

## Run

Node.js 20 or newer and npm:

```sh
npm ci
npm start
```

Open [http://127.0.0.1:3000/](http://127.0.0.1:3000/). Set `PORT` to change the port. Stop with Ctrl+C.

## HTTP routes

| GET | Response |
| --- | --- |
| `/api/health` | Service health |
| `/api/info` | Application, runtime, framework, storage and status |
| `/api/stages/:status` | Planning advice for `saved`, `planned` or `visited` |
| `/api/version` | Application version |
| `/sample-places.json` | Local examples for the Sample button |

The browser requests live search results directly from [Open-Meteo](https://open-meteo.com/en/docs/geocoding-api). Using a result fills the form; only submitting the form saves it.

## Verification

`npm test` starts a separate local process on a free port. It checks the frontend files, all four routes, and the difference between a JSON 404 for `/api/missing` and a plain-text 404 for `/missing.css`. The server has no route to receive wishlist data.
