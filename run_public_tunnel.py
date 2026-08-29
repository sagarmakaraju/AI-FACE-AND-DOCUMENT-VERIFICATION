import os
import sys
import subprocess
import time
import socket
import threading

# Ensure utf-8 encoding for standard output on Windows
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

def get_local_ip():
    """Gets local LAN IP for local Wi-Fi/network access"""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return '127.0.0.1'

def start_flask_server():
    """Starts the Flask / Waitress server in background"""
    from waitress import serve
    from app import app
    print("[SERVER] Starting Waitress Multi-Threaded WSGI Server on port 5000...")
    serve(app, host='0.0.0.0', port=5000, threads=8, channel_timeout=120)

def main():
    local_ip = get_local_ip()
    
    print("=" * 72)
    print("🛡️  AI FRAUD DETECTOR & BIOMETRIC VERIFICATION — PUBLIC ACCESS CONTROLLER")
    print("=" * 72)
    
    # 1. Start background web server thread
    server_thread = threading.Thread(target=start_flask_server, daemon=True)
    server_thread.start()
    time.sleep(2)
    
    print("\n✅ [STATUS] Server is ACTIVE on all network interfaces:")
    print(f"   🏠 Localhost (This PC):    http://127.0.0.1:5000")
    print(f"   📶 Local Wi-Fi / LAN:      http://{local_ip}:5000")
    print("      (Any phone or laptop on your Wi-Fi network can open this URL directly!)")
    
    print("\n" + "-" * 72)
    print("🌍 PUBLIC INTERNET ACCESS OPTIONS (Accessible Worldwide):")
    print("-" * 72)
    
    print("🟢 OPTION 1: Cloudflare Tunnel (Recommended — Free HTTPS, No account)")
    print("   Run in a new terminal:")
    print("   > cloudflared tunnel --url http://127.0.0.1:5000\n")
    
    print("🟢 OPTION 2: Pinggy Instant SSH Reverse Tunnel (Free HTTPS, No install)")
    print("   Run in a new terminal:")
    print("   > ssh -p 443 -R0:localhost:5000 a.pinggy.io\n")
    
    print("🟢 OPTION 3: Ngrok Tunnel (Standard)")
    print("   Run in a new terminal:")
    print("   > ngrok http 5000\n")
    
    print("🟢 OPTION 4: LocalTunnel (Node.js)")
    print("   Run in a new terminal:")
    print("   > npx localtunnel --port 5000\n")
    
    print("=" * 72)
    print("⚡ Server is running. Press Ctrl+C at any time to shut down.")
    print("=" * 72 + "\n")
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nShutting down public server...")
        sys.exit(0)

if __name__ == '__main__':
    main()
