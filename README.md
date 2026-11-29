# Hemma

A small, vibe-coded home dashboard for a wall tablet or a browser: weather, photos from Immich, music from a Subsonic server and devices from an ESP Matter hub, talking to their APIs directly.

- **Login**: the first account is created on the setup page, settings are locked behind a PIN.
- **Integrations**: configured in the settings, their data is stored in the SQLite database.

> [!WARNING]
> A private fun project. Put it behind https (e.g. Caddy) before exposing it to the internet.

## Setup

```sh
mkdir hemma && cd hemma
curl -fsSLO https://raw.githubusercontent.com/bztes/vibes-hemma/main/compose.yaml
curl -fsSL https://raw.githubusercontent.com/bztes/vibes-hemma/main/.env.example -o .env
# adjust .env (ORIGIN, PORT)
mkdir -p data
docker compose up -d
```

Open `http://<server>:3000` and create the first account. Without https, set `ORIGIN` to that URL, otherwise form submissions fail with 403.

## Configuration

Settings go into `.env` next to `compose.yaml`:

| Variable   | Description                                              |
| ---------- | -------------------------------------------------------- |
| `ORIGIN`   | Only for plain http: the URL the app is opened with.     |
| `DATA_DIR` | Host path of the database (`dash.db`). Default `./data`. |
| `PORT`     | Host port of the web UI. Default `3000`.                 |

## Updating

```sh
docker compose pull && docker compose up -d
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[AGPL-3.0-or-later](LICENSE)
