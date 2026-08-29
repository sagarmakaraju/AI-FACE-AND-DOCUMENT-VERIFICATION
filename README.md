# VERIFAI — AI-Based Fake Identity & Document Screening System
**Smart India Hackathon (SIH26188) — Multi-Modal Identity Defense Platform**

[![Python 3.9+](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://www.python.org/downloads/)
[![Flask 3.0](https://img.shields.io/badge/Flask-3.0-green.svg)](https://flask.palletsprojects.com/)
[![RapidOCR](https://img.shields.io/badge/OCR-RapidOCR_ONNX-orange.svg)](https://github.com/RapidAI/RapidOCR)
[![OpenCV YuNet & SFace](https://img.shields.io/badge/Biometrics-YuNet_+_SFace_128D-purple.svg)](https://opencv.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

VERIFAI is an enterprise-grade, end-to-end AI document screening and anti-fraud verification platform. It combines deep learning OCR, Error Level Analysis (ELA) compression forensics, 128-dimensional deep facial biometrics, and an Explainable AI (XAI) multi-factor risk engine.

---

## 👥 6-Member Module Architecture Matrix

### 👤 Member 1 — Backend & Integration
- **Flask Framework Architecture**: High-throughput REST API with structured JSON schemas and robust error handling.
- **REST Endpoints**:
  - `POST /api/verify`: Orchestrates end-to-end multi-modal pipeline across OCR, Forensics, Biometrics, and Risk Engine.
  - `GET /api/stats`: Telemetry counter analytics (Total scans, Cleared/Low, Flagged/Medium, Fraud/High).
  - `GET /api/screenings`: Filterable intelligence audit logs with search, pagination, and risk classification filters.
  - `GET /api/screening/<id>`: Full holographic inspection payload for audit investigations.
  - `GET /api/samples`: 1-click evaluation scenarios.
- **Production Server**: Waitress WSGI multi-threaded worker engine (`run_production.py`).

### 👤 Member 2 — OCR Extraction
- **RapidOCR ONNX Engine**: GPU/CPU accelerated neural text detection and recognition.
- **Intelligent Preprocessing**: Bilateral filtering for denoising and CLAHE (Contrast Limited Adaptive Histogram Equalization).
- **Multi-Document Classifier & Extractor**:
  - **Aadhaar Card**: 12-digit UIDAI number format, Holder Name, DOB, Gender.
  - **PAN Card**: 10-character alphanumeric PAN syntax, Holder Name, DOB, Father's Name.
  - **Passport**: Machine-readable passport number format, Given Name, Surname, Expiry Date.
  - **Driving License & Voter ID**: DL/EPIC number syntax, State codes, Expiration dates.
- **Confidence Calibration**: Per-field confidence scores and aggregate document clarity metrics.
- **Visual Bounding Boxes**: Visual polygon boundary annotations overlaid on the document image.

### 👤 Member 3 — Tampering Detection
- **Error Level Analysis (ELA)**: Recompression difference analysis across varying JPEG quality scales.
- **Spatial Noise Variance Irregularity**: Analyzes 16×16 pixel blocks for sensor noise variance discrepancies indicating spliced text or image cloning.
- **Sobel Boundary Gradient Discontinuity**: Detects sharp copy-paste artifact edges around document fields.
- **Tampering Score (0–100)**: Composite heuristic score mapped to `Normal` (< 25.0), `Review` (25.0–55.0), or `Suspicious` (> 55.0).
- **False-Color Heatmap Overlay**: JET colormap overlay highlights suspicious manipulation hotspots.

### 👤 Member 4 — Face Verification
- **YuNet Neural Face Detection**: Ultra-fast face detector with 5-point facial landmark regression.
- **SFace 128-D Embedding Extractor**: Deep convolutional representation of facial biometric identity.
- **Cosine Similarity Mapping**: Calibrated cosine distance mapped to an intuitive 0–100% match confidence score.
- **Biometric Cropping**: Automatic extraction of high-resolution facial crops for side-by-side verification.
- **Occlusion & No-Face Guardrails**: Gracefully handles missing faces, dark lighting, and extreme poses.

### 👤 Member 5 — Validation & Risk Engine
- **Verhoeff Checksum Algorithm**: Validates 12-digit Aadhaar numbers against the dihedral group $D_5$ checksum.
- **PAN Syntax & Entity Code Check**: Validates 4th-character entity identifier (P = Individual, C = Company, T = Trust, etc.).
- **Temporal Sanity Checks**: Age verification (> 18 years, < 115 years) and expiration date validation.
- **Composite Risk Scoring Engine**: Weighted multi-factor formula:
  $$\text{Risk Score} = 0.20 \times \text{OCR Risk} + 0.20 \times \text{Validation Risk} + 0.30 \times \text{Tampering Risk} + 0.30 \times \text{Face Biometric Risk}$$
- **XAI Reason Generation**: Transparent explanations of flags (e.g. *"Aadhaar Verhoeff checksum failed"*, *"High ELA compression anomaly detected"*).

### 👤 Member 6 — Frontend & Database
- **Typography & Theme**: **Nunito Font** (Google Fonts) with rounded, clean modern aesthetics.
- **Interactive Cursor Flow Lighting**: HTML5 Canvas particle engine with radial glowing aura, trailing photon sparks, biometric HUD target-locking reticles, and 3D card spotlight gradients.
- **Floating Icon Animations**: Smooth multi-directional floating CSS animations, glowing icon capsules (`icon-halo`), ambient flank badges, and floating bottom action dock.
- **Live Biometric Capture**: WebRTC camera capture for real-time live selfie snapshots.
- **Forensic Magnifier Lens**: Floating 3X interactive magnifier for pixel-level inspection of ELA heatmaps.
- **Encrypted SQLite Database**: Structured schema (`screenings.db`) storing complete audit histories.

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.9, 3.10, 3.11, or 3.12
- pip package manager

### 1. Install Dependencies
```powershell
pip install -r requirements.txt
```

### 2. Generate Sample Test Cases
```powershell
python scripts/generate_sample_data.py
```

### 3. Run Automated Test Suite
```powershell
python -m unittest tests/test_all_modules.py
```

### 4. Start Local Development Server
```powershell
python app.py
```
Open **`http://127.0.0.1:5000`** in your web browser.

---

## 🌍 Public Usage & Deployment Guide

VERIFAI is built for immediate public and production access:

### Method 1: Multi-Threaded Production WSGI Server (Waitress)
```powershell
python run_production.py
```
This runs the high-performance Waitress server on `0.0.0.0:5000` with 8 active worker threads.

### Method 2: Local Wi-Fi / LAN Network Sharing
Any phone, tablet, or laptop connected to the same Wi-Fi network can access the system directly:
```
http://<YOUR_LOCAL_IP>:5000
```
Run `python run_public_tunnel.py` to view your current local network URL.

### Method 3: Worldwide Public Internet Access (Free HTTPS Tunnels)

#### Option A: Cloudflare Tunnel (Zero-config, Free HTTPS)
```powershell
cloudflared tunnel --url http://127.0.0.1:5000
```

#### Option B: Pinggy Instant SSH Tunnel (No software install required)
```powershell
ssh -p 443 -R0:localhost:5000 a.pinggy.io
```

#### Option C: Ngrok
```powershell
ngrok http 5000
```

#### Option D: LocalTunnel (Node.js)
```powershell
npx localtunnel --port 5000
```

### Method 4: Docker Container Deployment
```powershell
# Build Docker image
docker build -t verifai:latest .

# Run Docker container
docker run -p 5000:5000 -v verifai_data:/app/uploads verifai:latest
```

---

## 📁 Repository Structure

```
c:\AI FACE RECOGNITION\
├── app.py                      # Flask Application & REST API (Member 1)
├── config.py                   # System Configuration & Risk Weights (Member 1)
├── database.py                 # SQLite Database Manager (Member 6 / 1)
├── run_production.py           # Production Waitress WSGI Server
├── run_public_tunnel.py        # Public Tunnel & LAN Access Controller
├── requirements.txt            # Python Dependencies
├── Dockerfile                  # Production Docker Container
├── Procfile                    # Cloud Deployment Config
├── modules/
│   ├── ocr_engine.py           # RapidOCR & Entity Extractor (Member 2)
│   ├── tampering_detector.py   # ELA & Noise Forensics (Member 3)
│   ├── face_verifier.py        # YuNet & SFace Biometrics (Member 4)
│   └── risk_engine.py          # Verhoeff & Composite Risk Engine (Member 5)
├── models/
│   ├── face_detection_yunet_2023mar.onnx
│   └── face_recognition_sface_2021dec.onnx
├── static/
│   ├── css/
│   │   └── styles.css          # Nunito Typography, Floating Icons & Cursor Lighting
│   ├── js/
│   │   ├── app.js              # Application Logic & REST Controller
│   │   └── floating-ui.js      # Cursor Lighting, Floating Dock & Audio FX
│   └── samples/                # Pre-loaded Demo Test Suite
├── templates/
│   ├── base.html               # Base Layout, Nunito Font, Floating Badges & Reticle
│   ├── index.html              # Biometric Verification HUD & Results Dashboard
│   └── history.html            # Intelligence Audit Trail Logs
├── tests/
│   └── test_all_modules.py     # End-to-End Test Suite for all 6 modules
└── scripts/
    └── generate_sample_data.py # Sample Test Data Generator
```

---

## 🧪 Testing Scenarios Included

| Scenario | Document | Selfie | Expected Outcome | Key Reason |
| :--- | :--- | :--- | :--- | :--- |
| **1. Clean Aadhaar** | Valid UIDAI Card | Matching Applicant Selfie | 🟢 **LOW RISK / CLEARED** | Valid Verhoeff checksum, clean ELA, 90%+ face match |
| **2. Tampered PAN** | Digitally Spliced PAN | Applicant Selfie | 🔴 **HIGH RISK / TAMPERED** | Localized JPEG ELA anomaly, irregular noise variance |
| **3. Impersonation** | Authentic Passport | Different Person Selfie | 🔴 **HIGH RISK / MISMATCH** | Biometric cosine similarity < 0.363 (mismatch) |
| **4. Degraded Capture**| Blurred / Darkened ID | Applicant Selfie | 🟡 **MEDIUM RISK / REVIEW** | Low OCR confidence triggering manual inspection |

---

## 📄 License
This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
