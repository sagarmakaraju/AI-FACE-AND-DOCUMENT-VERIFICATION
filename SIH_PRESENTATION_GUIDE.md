# SIH26188 — AI Face Recognition & Document Fraud Verification System
## Complete Hackathon Presentation, Demo Script & Technical Architecture

---

## 🏆 Project Overview
**VERIFAI (SIH26188)** is an enterprise-grade multi-modal AI Identity Verification & Anti-Fraud Screening platform designed to combat document manipulation, identity forgery, impersonation attacks, and digital tampering across national identity documents (Aadhaar, PAN, Passport, Driving License, Voter ID).

---

## 👥 6-Member Task Division & Deliverables Matrix

| Member | Role | Key Deliverables & Implemented Architecture |
| :--- | :--- | :--- |
| **👤 Member 1** | **Backend & Integration** | Flask web framework, REST API (`/api/verify`, `/api/screenings`, `/api/stats`, `/api/samples`), pipeline orchestrator, error handling, session & storage manager, production Waitress WSGI server (`run_production.py`). |
| **👤 Member 2** | **OCR & Entity Extraction** | RapidOCR deep learning ONNX engine, CLAHE & bilateral preprocessing, document classifier (Aadhaar/PAN/Passport/DL), Name/DOB/Doc-Number/Expiry extraction, visual bounding boxes, per-field confidence scoring. |
| **👤 Member 3** | **Tampering Detection** | Error Level Analysis (ELA) JPEG difference analyzer, 16×16 block spatial noise variance inconsistency, Sobel boundary gradient anomalies, colorized forensic heatmap generation (`cv2.COLORMAP_JET`), tampering scoring (0–100). |
| **👤 Member 4** | **Face Verification** | YuNet ONNX face detector, SFace 128-D facial feature embedding extractor (`cv2.FaceRecognizerSF`), Cosine Similarity & L2 Euclidean distance calculator, multi-face warning, portrait cropping. |
| **👤 Member 5** | **Validation & Risk Engine** | Verhoeff algorithm for 12-digit Aadhaar, PAN format & entity type validation (P/C/H/F/A), age & expiry checks, multi-factor composite risk scoring ($0.20 \text{ OCR} + 0.20 \text{ Val} + 0.30 \text{ Tamper} + 0.30 \text{ Face}$), explainable AI (XAI) reason generator. |
| **👤 Member 6** | **Frontend & Database** | **Nunito font** typography, **floating icon animations**, **interactive cursor flow lighting**, dual drag-and-drop upload zone, Live Webcam capture (WebRTC), 1-click Quick Demo Suite, results dashboard with ELA heatmap viewer, SQLite audit database with search/filter/export. |

---

## 🎨 UI/UX Features to Highlight for Judges

1. **Nunito Modern Typography**: Clean, rounded, high-contrast font imported from Google Fonts, optimized for readability across biometric telemetry screens.
2. **Interactive Cursor Flow Lighting**: HTML5 Canvas layer rendering a real-time radial glow following the mouse, trailing photon spark particles, biometric HUD target-locking reticle, and 3D card tilt spotlight.
3. **Floating Icon Animations**: Multi-directional 3D floating icons (`icon-floating-a/b/c`), glowing capsules (`icon-halo`), ambient flank badges, and floating bottom action dock.
4. **Interactive Forensic Lens**: Floating 3X magnifier lens allowing real-time pixel-level inspection of ELA heatmaps and compression noise.

---

## 🚀 Live Demo Script for Judges

### **Step 1: Introduction & System Startup (30 seconds)**
- Open browser at `http://127.0.0.1:5000` (or your LAN IP URL on a mobile device).
- Point out the **VerifAI HUD Dashboard** with live telemetry counters (Total Screenings, Low Risk, Medium Review, High Risk Fraud), floating animations, and cursor lighting.

### **Step 2: Scenario 1 — Clean Authentic Aadhaar Card (45 seconds)**
- Click **"01. Clean Aadhaar"** in the Quick Demo bar.
- Click **"Run Verification Pipeline"** (or press the floating dock **Scan** button).
- Point out:
  - **Verdict:** `LOW RISK (SAFE) — VERIFIED / APPROVED` (Risk Score: < 25 / 100).
  - **OCR:** Document identified as *Aadhaar Card*, Name *ARUN KUMAR VERMA*, Number *5489 2174 9633*, DOB *14/11/1992*.
  - **Face Biometrics:** YuNet detected face, SFace similarity match verified (>85%).
  - **Forensics:** ELA heatmap is uniform blue/cool with minimal anomaly.
  - **Validation:** Verhoeff checksum algorithm verified on 12-digit Aadhaar.

### **Step 3: Scenario 2 — Digital Forgery & Tampered PAN Card (45 seconds)**
- Click **"02. Spliced PAN Forgery"** in the Quick Demo bar.
- Click **"Run Verification Pipeline"**.
- Point out:
  - **Verdict:** `HIGH / MEDIUM RISK` with Forensic Tampering Alert.
  - **Forensic Heatmap:** The ELA viewer clearly lights up **red/yellow hotspots** around the modified PAN number where compression distortion and high-frequency noise variance occurred.
  - **Explainable Reasons:** Clearly lists *"Localized JPEG compression anomaly detected"*.

### **Step 4: Scenario 3 — Biometric Impersonation / Face Mismatch (45 seconds)**
- Click **"03. Impersonation Attack"** in the Quick Demo bar.
- Click **"Run Verification Pipeline"**.
- Point out:
  - **Verdict:** `HIGH RISK — REJECTED / SUSPECT FRAUD`.
  - **Biometrics:** Side-by-side face comparison shows applicant selfie does not match document portrait.
  - SFace cosine similarity is below threshold.

### **Step 5: Scenario 4 — Live Webcam Test & Audit Trail (45 seconds)**
- Click **"Webcam"** button to capture live selfie from camera.
- Navigate to **"Intelligence Logs"** (`/history`).
- Show the immutable SQLite audit trail with search, risk filters, detailed inspection modal, and JSON export.

---

## 🛠️ How to Run the Application

```powershell
# 1. Start Local Development Server
python app.py

# 2. Start Production Server (Waitress WSGI on 0.0.0.0:5000)
python run_production.py

# 3. View LAN Wi-Fi & Public Tunnel Options
python run_public_tunnel.py

# 4. Run CLI Pipeline Verification
python scripts/test_cli.py --sample clean_aadhaar

# 5. Run Automated Test Suite
python -m unittest tests/test_all_modules.py
```
Open **`http://127.0.0.1:5000`** in any modern web browser.
