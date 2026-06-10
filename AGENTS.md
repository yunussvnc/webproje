# AGENTS.md

## Cursor Cloud specific instructions

This repo is part of a multi-repo workspace under `/agent/repos/`. See sibling repos for other products.

### Services

| Service | Port | Command |
|---|---|---|
| Express API + static site | 5000 | `npm run dev` (from repo root) |

### Lint / test

No lint or test scripts are configured. Smoke test: `curl http://localhost:5000/api/health` → `{"ok":true}`.

### Notes

- Default port is **5000** (`server.js`), not 3000 as mentioned in the README.
- SMTP credentials in `.env` are only required for `/api/contact` email delivery; the health endpoint and static site work without them.
