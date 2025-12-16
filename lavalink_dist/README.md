# Lavalink on Pterodactyl (Python Egg)

This package allows you to run a Lavalink server on a Python Pterodactyl egg. It handles the downloading of the jar file and configuration automatically.

## Requirements

- Python 3.8+
- Java 17 (Must be installed on the Pterodactyl Node/Docker image)
- 512MB RAM minimum

## Installation

1. Upload `main.py` to your server's root directory.
2. (Optional) Create a `requirements.txt` if you need extra Python packages, though `main.py` is dependency-free (uses standard library).

## Startup Command

Set your Pterodactyl Startup Command to:

```bash
python main.py
```

## Environment Variables

Configure these in your Pterodactyl "Startup" variables tab or environment settings:

| Variable | Default | Description |
|----------|---------|-------------|
| `SERVER_PORT` | 2333 | The port Lavalink will listen on. |
| `LAVALINK_PASSWORD` | youshallnotpass | The password for the Lavalink server. |
| `SPOTIFY_CLIENT_ID` | (empty) | Your Spotify Client ID (for Spotify support). |
| `SPOTIFY_CLIENT_SECRET` | (empty) | Your Spotify Client Secret (for Spotify support). |

## How it Works

1. **Auto-Download**: On first boot, the script checks for `Lavalink.jar`. If missing, it downloads the latest stable release from GitHub.
2. **Auto-Config**: It checks for `application.yml`. If missing, it generates one using your Environment Variables (`SERVER_PORT`, `LAVALINK_PASSWORD`).
3. **Plugins (LavaSrc)**: The configuration automatically includes the `LavaSrc` plugin, which enables **Spotify**, **Apple Music**, and **Deezer** support.
   - For **Spotify**, provide the `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` env vars.
   - For **Apple Music**, it works out of the box for most tracks by bridging to YouTube.
4. **Memory Optimization**: It launches Java with `-Xmx512M` to ensure it fits within small containers.
5. **Process Handover**: It uses `os.execvp` to replace the Python process with Java, saving RAM (no double overhead).

## Connecting a Discord Bot

Example configuration for your bot (e.g., using Wavelink or Lavalink-Client):

```javascript
{
  host: "your-server-ip.com",
  port: 2333, // Match SERVER_PORT
  password: "youshallnotpass" // Match LAVALINK_PASSWORD
}
```

## Troubleshooting

- **Java not found**: Ensure the Docker image you are using includes Java 17. If you are using a pure Python image, you may need to switch to a generic image or install Java via `startup` commands (not recommended).
- **Port Binding Error**: Ensure the port you assigned is actually allocated to your server in Pterodactyl.
- **Memory OOM**: If the server crashes, try increasing the server RAM or adjusting `-Xmx` in `main.py`.
