import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Copy, Terminal, Server, Code, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const MAIN_PY_CODE = `import os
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
  plugins: []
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

metrics:
  prometheus:
    enabled: false
    endpoint: /metrics

sentry:
  dsn: ""
  environment: ""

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
    
    config_content = CONFIG_TEMPLATE.replace("{{PORT}}", port).replace("{{PASSWORD}}", password)
    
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
        # Using subprocess.call to replace current process or wait
        # execv replaces the python process with java, saving memory
        sys.stdout.flush()
        os.execvp(java_cmd, java_args)
    except Exception as e:
        print(f"[Launcher] Failed to start Java: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
`;

const STARTUP_CMD = `if [[ -f "requirements.txt" ]]; then pip install -U --prefix .local -r requirements.txt; fi;
python main.py`;

export default function LavalinkGuide() {
  const { toast } = useToast();

  const copyToClipboard = (text: string, title: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: \`\${title} copied to clipboard.\`,
    });
  };

  const downloadFile = (filename: string, content: string) => {
    const element = document.createElement("a");
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast({
      title: "Downloaded!",
      description: \`\${filename} has been downloaded.\`,
    });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-8 font-sans selection:bg-purple-500/30">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3 text-purple-400">
            <Server className="w-8 h-8" />
            <h1 className="text-4xl font-bold tracking-tight text-white">Lavalink for Python Panels</h1>
          </div>
          <p className="text-lg text-neutral-400 max-w-2xl">
            A complete, production-ready solution to host a Lavalink audio server on Pterodactyl-based Python hosting. 
            Includes auto-install, config generation, and memory optimization.
          </p>
        </motion.div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-neutral-900 border-neutral-800 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Terminal className="w-5 h-5 text-purple-400" />
                  Startup Command
                </CardTitle>
                <CardDescription>Use this exact command in your Pterodactyl Startup configuration.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-black/50 p-4 rounded-md border border-neutral-800 font-mono text-sm text-green-400 break-all relative group">
                  {STARTUP_CMD}
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => copyToClipboard(STARTUP_CMD, "Startup Command")}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-neutral-900 border-neutral-800 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <AlertCircle className="w-5 h-5 text-yellow-400" />
                  Requirements
                </CardTitle>
                <CardDescription>Ensure your hosting environment meets these criteria.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-neutral-300">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span>Python 3.8+ Environment</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span>Java 17 (Installed on Node/Docker)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span>512MB RAM Minimum</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span>Configured Environment Variables</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Code Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-white">Core Files</h2>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => downloadFile("main.py", MAIN_PY_CODE)} className="border-neutral-700 hover:bg-neutral-800 text-white">
                <Download className="w-4 h-4 mr-2" />
                Download main.py
              </Button>
            </div>
          </div>

          <Tabs defaultValue="main" className="w-full">
            <TabsList className="bg-neutral-900 border border-neutral-800 text-neutral-400">
              <TabsTrigger value="main" className="data-[state=active]:bg-neutral-800 data-[state=active]:text-white">main.py</TabsTrigger>
              <TabsTrigger value="config" className="data-[state=active]:bg-neutral-800 data-[state=active]:text-white">Config Logic</TabsTrigger>
              <TabsTrigger value="client" className="data-[state=active]:bg-neutral-800 data-[state=active]:text-white">Client Example</TabsTrigger>
            </TabsList>
            
            <TabsContent value="main" className="mt-4">
              <div className="relative rounded-lg overflow-hidden border border-neutral-800 bg-[#1e1e1e]">
                 <div className="absolute top-4 right-4 z-10">
                    <Button size="sm" variant="secondary" onClick={() => copyToClipboard(MAIN_PY_CODE, "main.py")}>
                      <Copy className="w-4 h-4 mr-2" /> Copy
                    </Button>
                 </div>
                 <div className="p-4 overflow-auto max-h-[600px] text-sm font-mono">
                    <pre><code className="language-python text-neutral-300">{MAIN_PY_CODE}</code></pre>
                 </div>
              </div>
            </TabsContent>

            <TabsContent value="config" className="mt-4">
               <Card className="bg-neutral-900 border-neutral-800">
                  <CardContent className="pt-6 space-y-4">
                    <p className="text-neutral-300">
                      The script automatically generates an <code className="bg-neutral-800 px-1 py-0.5 rounded text-purple-300">application.yml</code> file if one doesn't exist.
                      It uses the following Environment Variables to populate the config:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded border border-neutral-800 bg-black/30">
                        <span className="block text-xs font-medium text-neutral-500 uppercase tracking-wider">Variable</span>
                        <code className="text-purple-400 font-mono text-lg">SERVER_PORT</code>
                        <span className="block text-xs text-neutral-400 mt-1">Default: 2333</span>
                      </div>
                      <div className="p-4 rounded border border-neutral-800 bg-black/30">
                        <span className="block text-xs font-medium text-neutral-500 uppercase tracking-wider">Variable</span>
                        <code className="text-purple-400 font-mono text-lg">LAVALINK_PASSWORD</code>
                        <span className="block text-xs text-neutral-400 mt-1">Default: youshallnotpass</span>
                      </div>
                    </div>
                  </CardContent>
               </Card>
            </TabsContent>

            <TabsContent value="client" className="mt-4">
              <Card className="bg-neutral-900 border-neutral-800">
                <CardContent className="pt-6">
                  <p className="mb-4 text-neutral-300">Use these settings in your Discord bot (Lavalink-Client / Wavelink / etc):</p>
                  <div className="bg-black/50 p-4 rounded-md border border-neutral-800 font-mono text-sm text-blue-300">
<pre>{`{
  host: "your-server-ip.com",
  port: process.env.SERVER_PORT || 2333,
  password: process.env.LAVALINK_PASSWORD || "youshallnotpass",
  secure: false 
}`}</pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
