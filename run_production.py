import os
import sys
from waitress import serve
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Ensure utf-8 encoding for standard output on Windows
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

from app import app

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    host = os.environ.get('HOST', '0.0.0.0')
    threads = int(os.environ.get('THREADS', 8))
    
    print("=" * 65)
    print("[SERVER] VERIFAI - PRODUCTION WSGI SERVER (WAITRESS)")
    print(f"[SERVER] Listening on: http://{host}:{port}")
    print(f"[SERVER] Multi-Threaded Workers: {threads} active threads")
    print("[SERVER] AI Engines: RapidOCR, YuNet, SFace, ELA Forensics Ready")
    print("=" * 65)
    
    serve(app, host=host, port=port, threads=threads, channel_timeout=120)

