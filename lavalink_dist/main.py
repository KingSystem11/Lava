import os
import sys
import subprocess
import time
import urllib.request
from pathlib import Path

# Configuration
LAVALINK_URL = "https://github.com/lavalink-devs/Lavalink/releases/latest/download/Lavalink.jar"
JAR_FILE = "Lavalink.jar"
CONFIG_FILE = "application.yml"

# Default Configuration Template
CONFIG_TEMPLATE = """server:
  port: {{PORT}}
  address: 0.0.0.0
  http2:
    enabled: false # HTTP2 can cause issues with some proxies

lavalink:
  plugins:
    - dependency: "com.github.topi314.lavasrc:lavasrc-plugin:4.0.0"
      repository: "https://maven.lavalink.dev/releases"
  server:
    password: "{{PASSWORD}}"
    sources:
      youtube: true
      bandcamp: true
      soundcloud: true
      twitch: true
      vimeo: true
      http: true
      local: false
    filters: # All filters are enabled by default
      volume: true
      equalizer: true
      karaoke: true
      timescale: true
      tremolo: true
      vibrato: true
      distortion: true
      rotation: true
      channelMix: true
      lowPass: true
    bufferDurationMs: 400 # The duration of the audio buffer
    frameBufferDurationMs: 5000 # How much of the buffer to keep in memory
    opusEncodingQuality: 10 # Opus encoder quality (0-10)
    resamplingQuality: LOW # Resampling quality (LOW, MEDIUM, HIGH)
    trackStuckThresholdMs: 10000 # The threshold for getting stuck on a track
    useSeekGhosting: true # Seek ghosting
    youtubePlaylistLoadLimit: 6 # Number of pages to load for YouTube playlists
    playerUpdateInterval: 5 # How frequently to send player updates to clients (ms)
    youtubeSearchEnabled: true
    soundcloudSearchEnabled: true
    gc-warnings: true

plugins:
  lavasrc:
    providers: # Custom providers for cleaner URL parsing
      - "ytsearch:\"%ISRC%\"" # Will be ignored if track does not have an ISRC. See https://en.wikipedia.org/wiki/International_Standard_Recording_Code
      - "ytsearch:%QUERY%" # Will be used if track has no ISRC or no track could be found for the ISRC
      #  - "scsearch:%QUERY%" # SoundCloud search provider
      #  - "spsearch:%QUERY%" # Spotify search provider
    sources:
      spotify: true # Enable Spotify source
      applemusic: true # Enable Apple Music source
      deezer: false
      yandexmusic: false
      flowerytts: false
      youtube: true
    spotify:
      clientId: "{{SPOTIFY_CLIENT_ID}}"
      clientSecret: "{{SPOTIFY_CLIENT_SECRET}}"
      countryCode: "US" # the country code you want to use for filtering the artists top tracks and language. ISO 3166-1 alpha-2
      playlistLoadLimit: 6 # The number of pages to load for playlists.
      albumLoadLimit: 6 # The number of pages to load for albums.
    applemusic:
      countryCode: "US" # the country code you want to use for filtering the artists top tracks and language. ISO 3166-1 alpha-2
      mediaAPIToken: "" # apple music media api token
      # or
      keyID: ""
      teamID: ""
      musicKitKey: ""
      playlistLoadLimit: 6 # The number of pages to load for playlists.
      albumLoadLimit: 6 # The number of pages to load for albums.

metrics:
  prometheus:
    enabled: false
    endpoint: /metrics

logging:
  file:
    path: ./logs/
    max-history: 10
    max-size: 1GB
  path: ./logs/
  level:
    root: INFO
    lavalink: INFO
    
  request:
    enabled: true
    includeClientInfo: true
    includeHeaders: false
    includeQueryString: true
    includePayload: true
    maxPayloadLength: 10000

  logback:
    rollingpolicy:
      max-file-size: 1GB
      max-history: 30
"""

def download_file(url, filename):
    print(f"[Launcher] Downloading {filename} from {url}...")
    try:
        urllib.request.urlretrieve(url, filename)
        print(f"[Launcher] Download complete: {filename}")
    except Exception as e:
        print(f"[Launcher] Failed to download {filename}: {e}")
        sys.exit(1)

def ensure_java():
    # Check if Java 17 is available
    try:
        result = subprocess.run(["java", "-version"], capture_output=True, text=True)
        if result.returncode == 0:
            print("[Launcher] Java is available.")
            return "java"
    except FileNotFoundError:
        pass
    
    # Try generic 'java' or specific paths if needed (Pterodactyl usually has it in path)
    print("[Launcher] WARNING: 'java' command not found. Ensuring it is in PATH.")
    return "java"

def generate_config():
    if os.path.exists(CONFIG_FILE):
        print(f"[Launcher] {CONFIG_FILE} already exists. Skipping generation.")
        return

    print(f"[Launcher] Generating {CONFIG_FILE}...")
    
    # Get config from Environment or Defaults
    port = os.environ.get("SERVER_PORT", "2333")
    password = os.environ.get("LAVALINK_PASSWORD", "youshallnotpass")
    spotify_client_id = os.environ.get("SPOTIFY_CLIENT_ID", "")
    spotify_client_secret = os.environ.get("SPOTIFY_CLIENT_SECRET", "")
    
    config_content = CONFIG_TEMPLATE.replace("{{PORT}}", port) \
                                    .replace("{{PASSWORD}}", password) \
                                    .replace("{{SPOTIFY_CLIENT_ID}}", spotify_client_id) \
                                    .replace("{{SPOTIFY_CLIENT_SECRET}}", spotify_client_secret)
    
    with open(CONFIG_FILE, "w") as f:
        f.write(config_content)
    print(f"[Launcher] Generated {CONFIG_FILE} with Port: {port}")

def main():
    print("--- Python Lavalink Launcher for Pterodactyl ---")
    
    # 1. Download Lavalink if missing
    if not os.path.exists(JAR_FILE):
        download_file(LAVALINK_URL, JAR_FILE)
    
    # 2. Generate Config
    generate_config()
    
    # 3. Start Lavalink
    java_cmd = ensure_java()
    
    # Memory optimization flags for low-end servers (512MB-1GB)
    # -Xmx: Max heap size (leave some room for OS/Python)
    # -XX:+UseG1GC: Good for modern Java
    java_args = [
        java_cmd,
        "-Xmx512M", 
        "-Xms256M",
        "-jar",
        JAR_FILE
    ]
    
    print(f"[Launcher] Starting Lavalink with command: {' '.join(java_args)}")
    
    try:
        # Using execvp to replace the python process with java, saving memory
        sys.stdout.flush()
        os.execvp(java_cmd, java_args)
    except Exception as e:
        print(f"[Launcher] Failed to start Java: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
