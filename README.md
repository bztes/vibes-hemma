# Tavla

A small, vibe-coded home dashboard for a wall tablet or a browser: weather, photos from Immich, music from a Subsonic server and devices from a Vibes Materia hub, talking to their APIs directly.

- **Login**: the first account is created on the setup page, settings are locked behind a PIN.
- **Integrations**: configured in the settings, their data is stored in the SQLite database.

> [!WARNING]
> A private fun project. Put it behind https (e.g. Caddy) before exposing it to the internet.

## Setup

```sh
mkdir tavla && cd tavla
curl -fsSLO https://raw.githubusercontent.com/bztes/vibes-tavla/main/compose.yaml
curl -fsSL https://raw.githubusercontent.com/bztes/vibes-tavla/main/.env.example -o .env
# adjust .env (ORIGIN, PORT)
mkdir -p data
docker compose up -d
```

Open `http://<server>:3000` and create the first account. Without https, set `ORIGIN` to that URL, otherwise form submissions fail with 403.

## Configuration

Settings go into `.env` next to `compose.yaml`:

| Variable   | Description                                             |
| ---------- | ------------------------------------------------------- |
| `ORIGIN`   | Only for plain http: the URL the app is opened with.    |
| `DATA_DIR` | Host path of the database (`app.db`). Default `./data`. |
| `PORT`     | Host port of the web UI. Default `3000`.                |

## Android tablet app

`android/` holds a small kiosk app: Tavla full screen, the display kept on, and the screen-off timeout (Settings → Screen) dims the backlight to off, a touch turns it on again. Optionally it switches the display really off (needs device admin; then a notification or the power button turns it on).

The Docker image includes the app: Settings → Appearance shows a download link and QR code, the file is at `/tavla.apk` (no login needed). To build it yourself:

```sh
cd android && ./gradlew assembleRelease
adb install app/build/outputs/apk/release/app-release.apk
```

Needs JDK 17+ and the Android SDK (`ANDROID_HOME` or `android/local.properties`). On first start the app asks for the server address; later, five quick taps in the top right corner open its settings. Set it as the home app there, so it is on screen after every restart.

Android installs an update only if it is signed with the same key as the installed app. Create the key once and keep it:

```sh
keytool -genkeypair -keystore tavla.jks -alias tavla -keyalg RSA -keysize 4096 -validity 36500
```

- Release workflow: repository secrets `ANDROID_KEYSTORE_BASE64` (`base64 -w0 tavla.jks`) and `ANDROID_KEYSTORE_PASSWORD`.
- `docker build`: `--secret id=android_keystore,src=tavla.jks --secret id=android_keystore_password,env=PASSWORD`.
- Local Gradle build: `android/keystore.properties` with `storeFile`, `storePassword` (and `keyAlias`, `keyPassword` if not `tavla` and the store password).

Without a key the APK is signed with a debug key, which changes with every image build.

## Updating

```sh
docker compose pull && docker compose up -d
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[AGPL-3.0-or-later](LICENSE)
