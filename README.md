# GSP Rolex Sensi V3

Premium mobile-first glass UI for the GSP Rolex Sensi project.

## What is included

- Animated black / royal-purple liquid-glass interface, responsive for iPhone and Android browsers.
- Password login with server-side session cookies.
- Main Admin and restricted Sub Admin roles.
- User access keys: unlimited logins (`max logins = 0`) or a chosen login limit; keys can be disabled.
- JSON file-backed storage for keys, settings, orders and the editable phone catalogue.
- Admin-managed Android / iOS / PC prices, payment key, instructions and announcement.
- Editable starter phone catalogue and emulator list.
- Free Fire sensitivity result with General, Red Dot, 2X, 4X, Sniper Scope and Free Look (0–200), plus fire-button guidance.
- Paid request flow separated in `public/paid.js`; request screenshot is stored for admin review and the user can open Telegram or Instagram with a prepared message.
- Small built-in FAQ helper (prewritten responses; it is not a connected AI model).
- Click / unlock tones generated locally after user interaction.

## Run locally

Requires Node.js 18 or newer.

1. Copy `.env.example` to `.env` (or set environment variables in your hosting dashboard).
2. Set `ADMIN_PASSWORDS` to your private admin passwords, separated by commas. Do not publish these values or share the `.env` file.
3. Run `npm start`.
4. Open `http://localhost:3000`.

No npm dependencies are required.

## Important hosting / data note

This version uses `data/store.json` and `uploads/` on the Node server's filesystem. It is suitable for local Node hosting or a Node host with a **persistent disk/volume** mounted for this project. A normal Vercel static deployment or an ephemeral serverless filesystem will not reliably preserve JSON writes or uploaded screenshots. For Vercel, connect a persistent database / object store or move to a host with a persistent volume before using real multi-user keys and payment requests.

The JSON file is a lightweight file-backed store, not a full database. Back up `data/store.json` and `uploads/` regularly. Do not run multiple server replicas against the same JSON file. For a larger production service, use a transactional database.

## Security notes

- Admin passwords are read from the server environment, never embedded in browser JavaScript.
- User access keys are stored as salted scrypt hashes; plaintext keys are shown only when you create them, so copy them then.
- Payment requests are **not automatically verified**. Review the transaction through your payment provider before providing a paid setup. Never request a user's OTP, PIN or banking password.
- Generated sensitivity is a starting suggestion, not an official game setting or a guarantee of performance.
- The device list is a starter catalogue, not every phone model ever released. Add missing models in Admin → Device Catalog.

## Main files

- `server.js` — API, login, access roles and JSON storage.
- `public/index.html` — screens and structure.
- `public/styles.css` — glass UI, animations and responsive layout.
- `public/app.js` — navigation, free generator, admin and helper.
- `public/paid.js` — separate paid order flow.
- `public/data.js` — client-side guidance and RAM / storage choices.
- `data/` — persistent JSON store created on first write.
- `uploads/` — payment proof images awaiting admin review.
