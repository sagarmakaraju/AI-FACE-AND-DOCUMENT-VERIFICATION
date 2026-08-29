// ==========================================================================
// VERIFAI — Futuristic Biometric HUD & Pipeline Controller
// ==========================================================================

let currentVerificationResult = null;
let webcamStream = null;
let currentRiskFilter = 'ALL';
let historySearchQuery = '';

document.addEventListener("DOMContentLoaded", () => {
    fetchStats();
});

async function fetchStats() {
    try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        const totalEl = document.getElementById('stat-total');
        const lowEl = document.getElementById('stat-low');
        const medEl = document.getElementById('stat-medium');
        const highEl = document.getElementById('stat-high');
        
        if (totalEl) totalEl.textContent = data.total || 0;
        if (lowEl) lowEl.textContent = data.low || 0;
        if (medEl) medEl.textContent = data.medium || 0;
        if (highEl) highEl.textContent = data.high || 0;
    } catch (e) {
        console.warn("Could not fetch stats:", e);
    }
}

// 1-Click Cyber Sandbox Sample Loader
function loadSample(sampleId) {
    document.getElementById('selected-sample-id').value = sampleId;
    
    const sampleMap = {
        "clean_aadhaar": {
            doc: "/static/samples/sample_clean_aadhaar.jpg",
            selfie: "/static/samples/selfie_person1.jpg",
            name: "sample_clean_aadhaar.jpg",
            selfieName: "selfie_person1.jpg"
        },
        "tampered_pan": {
            doc: "/static/samples/sample_tampered_pan.jpg",
            selfie: "/static/samples/selfie_person2.jpg",
            name: "sample_tampered_pan.jpg",
            selfieName: "selfie_person2.jpg"
        },
        "face_mismatch": {
            doc: "/static/samples/sample_face_mismatch_doc.jpg",
            selfie: "/static/samples/selfie_mismatch.jpg",
            name: "sample_face_mismatch_doc.jpg",
            selfieName: "selfie_mismatch.jpg"
        },
        "poor_quality": {
            doc: "/static/samples/sample_poor_quality_dl.jpg",
            selfie: "/static/samples/selfie_person4.jpg",
            name: "sample_poor_quality_dl.jpg",
            selfieName: "selfie_person4.jpg"
        }
    };
    
    const sample = sampleMap[sampleId];
    if (!sample) return;
    
    // Set Doc Target
    document.getElementById('doc-preview-img').src = sample.doc;
    document.getElementById('doc-file-name').textContent = `ACQUIRED: ${sample.name}`;
    document.getElementById('doc-placeholder').classList.add('hidden');
    document.getElementById('doc-preview-container').classList.remove('hidden');
    document.getElementById('doc-badge').classList.remove('hidden');
    document.getElementById('doc-clear-btn').classList.remove('hidden');
    
    // Set Selfie Target
    document.getElementById('selfie-preview-img').src = sample.selfie;
    document.getElementById('selfie-file-name').textContent = `ACQUIRED: ${sample.selfieName}`;
    document.getElementById('selfie-placeholder').classList.add('hidden');
    document.getElementById('selfie-preview-container').classList.remove('hidden');
    document.getElementById('selfie-clear-btn').classList.remove('hidden');
    
    // Reset manual uploads
    document.getElementById('doc-file-input').value = '';
    document.getElementById('selfie-file-input').value = '';
    document.getElementById('selfie-base64').value = '';
    
    document.getElementById('verify-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
// Target Acquisition Handlers
function handleDocFileChange(input) {
    if (input.files && input.files[0]) {
        document.getElementById('selected-sample-id').value = '';
        const file = input.files[0];
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('doc-preview-img').src = e.target.result;
            document.getElementById('doc-file-name').textContent = `ACQUIRED: ${file.name}`;
            document.getElementById('doc-placeholder').classList.add('hidden');
            document.getElementById('doc-preview-container').classList.remove('hidden');
            document.getElementById('doc-badge').classList.remove('hidden');
            document.getElementById('doc-clear-btn').classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
}

function handleSelfieFileChange(input) {
    if (input.files && input.files[0]) {
        document.getElementById('selected-sample-id').value = '';
        document.getElementById('selfie-base64').value = '';
        const file = input.files[0];
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('selfie-preview-img').src = e.target.result;
            document.getElementById('selfie-file-name').textContent = `ACQUIRED: ${file.name}`;
            document.getElementById('selfie-placeholder').classList.add('hidden');
            document.getElementById('selfie-preview-container').classList.remove('hidden');
            document.getElementById('selfie-clear-btn').classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
}

function clearDocFile() {
    document.getElementById('doc-file-input').value = '';
    document.getElementById('selected-sample-id').value = '';
    document.getElementById('doc-preview-img').src = '';
    document.getElementById('doc-placeholder').classList.remove('hidden');
    document.getElementById('doc-preview-container').classList.add('hidden');
    document.getElementById('doc-badge').classList.add('hidden');
    document.getElementById('doc-clear-btn').classList.add('hidden');
}

function clearSelfieFile() {
    document.getElementById('selfie-file-input').value = '';
    document.getElementById('selfie-base64').value = '';
    document.getElementById('selected-sample-id').value = '';
    document.getElementById('selfie-preview-img').src = '';
    document.getElementById('selfie-placeholder').classList.remove('hidden');
    document.getElementById('selfie-preview-container').classList.add('hidden');
    document.getElementById('selfie-clear-btn').classList.add('hidden');
}

// Live Biometric Webcam Target Acquisition & Real-Time Face Detection Loop
let liveDetectionActive = false;
let liveDetectionTimer = null;
let lastDetectedBbox = null;
let targetBox = null;
let smoothedBox = null;

async function openWebcamModal() {
    const modal = document.getElementById('webcam-modal');
    modal.classList.remove('hidden');
    try {
        webcamStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 1280 }, 
                height: { ideal: 720 },
                facingMode: "user" 
            } 
        });
        const video = document.getElementById('webcam-video');
        video.srcObject = webcamStream;
        
        video.onloadedmetadata = () => {
            video.play();
            startLiveFaceDetection();
        };
    } catch (err) {
        alert('Biometric optical sensor error: ' + err.message);
        closeWebcamModal();
    }
}

function startLiveFaceDetection() {
    liveDetectionActive = true;
    const video = document.getElementById('webcam-video');
    const overlay = document.getElementById('webcam-live-overlay');
    if (!overlay || !video) return;
    
    const ctx = overlay.getContext('2d');
    
    // Hidden fast capture canvas
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = 320;
    tempCanvas.height = 240;

    let isFetching = false;
    let frameCount = 0;
    let fpsTime = Date.now();
    let currentFps = 30;

    // Fast polling backend AI face detector loop
    async function pollLiveFaceBackend() {
        if (!liveDetectionActive) return;
        if (!isFetching && video.videoWidth > 0) {
            isFetching = true;
            try {
                tempCtx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);
                const b64 = tempCanvas.toDataURL('image/jpeg', 0.6);
                
                const res = await fetch('/api/detect_face_live', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image_base64: b64 })
                });
                const data = await res.json();
                
                if (data.status === 'success' && data.face_detected && data.bbox_norm) {
                    targetBox = {
                        normX: data.bbox_norm[0],
                        normY: data.bbox_norm[1],
                        normW: data.bbox_norm[2],
                        normH: data.bbox_norm[3],
                        conf: data.confidence,
                        landmarks: data.landmarks || []
                    };
                    
                    const lockBadge = document.getElementById('webcam-lock-badge');
                    const confText = document.getElementById('webcam-conf-text');
                    if (lockBadge) lockBadge.classList.remove('hidden');
                    if (confText) confText.textContent = `FACE LOCKED: ${data.confidence}%`;
                } else {
                    targetBox = null;
                    const lockBadge = document.getElementById('webcam-lock-badge');
                    if (lockBadge) lockBadge.classList.add('hidden');
                }
            } catch (e) {
                // Ignore transient network errors during live feed
            } finally {
                isFetching = false;
            }
        }
        if (liveDetectionActive) {
            liveDetectionTimer = setTimeout(pollLiveFaceBackend, 180);
        }
    }
    pollLiveFaceBackend();

    // 60FPS Smooth Rendering Canvas Loop
    let scanLaserY = 0;
    let scanLaserDir = 1;

    function renderLiveTracking() {
        if (!liveDetectionActive) return;
        
        const w = (overlay.width = video.clientWidth || 640);
        const h = (overlay.height = video.clientHeight || 480);
        ctx.clearRect(0, 0, w, h);

        // FPS Calculation
        frameCount++;
        if (Date.now() - fpsTime >= 1000) {
            currentFps = frameCount;
            frameCount = 0;
            fpsTime = Date.now();
            const fpsText = document.getElementById('webcam-fps-text');
            if (fpsText) fpsText.innerHTML = `TRACKING BIOMETRICS &bull; ${currentFps} FPS`;
        }

        // Render Laser Scanning Beam
        scanLaserY += 3 * scanLaserDir;
        if (scanLaserY >= h) scanLaserDir = -1;
        if (scanLaserY <= 0) scanLaserDir = 1;

        const laserGrad = ctx.createLinearGradient(0, scanLaserY - 15, 0, scanLaserY + 15);
        laserGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        laserGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
        laserGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = laserGrad;
        ctx.fillRect(0, scanLaserY - 15, w, 30);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, scanLaserY);
        ctx.lineTo(w, scanLaserY);
        ctx.stroke();

        // If target face is acquired, draw dynamic bounding box with physics lerp
        if (targetBox) {
            const bx = targetBox.normX * w;
            const by = targetBox.normY * h;
            const bw = targetBox.normW * w;
            const bh = targetBox.normH * h;

            if (!smoothedBox) {
                smoothedBox = { x: bx, y: by, w: bw, h: bh };
            } else {
                smoothedBox.x += (bx - smoothedBox.x) * 0.3;
                smoothedBox.y += (by - smoothedBox.y) * 0.3;
                smoothedBox.w += (bw - smoothedBox.w) * 0.3;
                smoothedBox.h += (bh - smoothedBox.h) * 0.3;
            }

            const sx = smoothedBox.x;
            const sy = smoothedBox.y;
            const sw = smoothedBox.w;
            const sh = smoothedBox.h;

            // Bounding Box Glow
            ctx.strokeStyle = '#34d399';
            ctx.shadowColor = '#34d399';
            ctx.shadowBlur = 12;
            ctx.lineWidth = 2;
            ctx.strokeRect(sx, sy, sw, sh);

            // High-Tech Corner Brackets
            const bSize = Math.min(22, sw * 0.25);
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#38bdf8';

            // Top-Left
            ctx.beginPath();
            ctx.moveTo(sx, sy + bSize);
            ctx.lineTo(sx, sy);
            ctx.lineTo(sx + bSize, sy);
            ctx.stroke();

            // Top-Right
            ctx.beginPath();
            ctx.moveTo(sx + sw - bSize, sy);
            ctx.lineTo(sx + sw, sy);
            ctx.lineTo(sx + sw, sy + bSize);
            ctx.stroke();

            // Bottom-Left
            ctx.beginPath();
            ctx.moveTo(sx, sy + sh - bSize);
            ctx.lineTo(sx, sy + sh);
            ctx.lineTo(sx + bSize, sy + sh);
            ctx.stroke();

            // Bottom-Right
            ctx.beginPath();
            ctx.moveTo(sx + sw - bSize, sy + sh);
            ctx.lineTo(sx + sw, sy + sh);
            ctx.lineTo(sx + sw, sy + sh - bSize);
            ctx.stroke();

            // Center Target Crosshair
            const cx = sx + sw / 2;
            const cy = sy + sh / 2;
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy);
            ctx.moveTo(cx, cy - 8); ctx.lineTo(cx, cy + 8);
            ctx.stroke();

            // Top Tag
            ctx.fillStyle = 'rgba(5, 8, 17, 0.85)';
            ctx.fillRect(sx, sy - 22, 130, 20);
            ctx.fillStyle = '#34d399';
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.fillText(`[ LOCKED ${targetBox.conf}% ]`, sx + 6, sy - 8);
        } else {
            smoothedBox = null;
            // Default Search Reticle
            const cx = w / 2;
            const cy = h / 2;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.ellipse(cx, cy, 90, 120, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        requestAnimationFrame(renderLiveTracking);
    }
    requestAnimationFrame(renderLiveTracking);
}

function closeWebcamModal() {
    liveDetectionActive = false;
    if (liveDetectionTimer) {
        clearTimeout(liveDetectionTimer);
        liveDetectionTimer = null;
    }
    const modal = document.getElementById('webcam-modal');
    modal.classList.add('hidden');
    if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
        webcamStream = null;
    }
}

function captureWebcamSnapshot() {
    const video = document.getElementById('webcam-video');
    const canvas = document.getElementById('webcam-canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const base64Data = canvas.toDataURL('image/jpeg', 0.95);
    document.getElementById('selfie-base64').value = base64Data;
    document.getElementById('selected-sample-id').value = '';
    
    document.getElementById('selfie-preview-img').src = base64Data;
    document.getElementById('selfie-file-name').textContent = 'BIOMETRIC_TARGET_LOCKED.JPG';
    document.getElementById('selfie-placeholder').classList.add('hidden');
    document.getElementById('selfie-preview-container').classList.remove('hidden');
    document.getElementById('selfie-clear-btn').classList.remove('hidden');
    
    if (window.playSound) window.playSound('success');
    closeWebcamModal();
}
// Submit Form Handler & Holographic Scanner
async function handleVerifySubmit(e) {
    e.preventDefault();
    
    const sampleId = document.getElementById('selected-sample-id').value;
    const docInput = document.getElementById('doc-file-input');
    const selfieInput = document.getElementById('selfie-file-input');
    const selfieBase64 = document.getElementById('selfie-base64').value;
    
    if (!sampleId && !docInput.files[0]) {
        alert('CRITICAL: Identity Document target required for neural extraction.');
        return;
    }
    if (!sampleId && !selfieInput.files[0] && !selfieBase64) {
        alert('CRITICAL: Live facial biometric target required for embedding comparison.');
        return;
    }
    
    const formData = new FormData(document.getElementById('verify-form'));
    
    const progressSec = document.getElementById('progress-section');
    const progressFill = document.getElementById('progress-bar-fill');
    const progressPct = document.getElementById('progress-percent');
    const progressText = document.getElementById('progress-status-text');
    const resultsDash = document.getElementById('results-dashboard');
    const verifyBtn = document.getElementById('verify-btn');
    
    const docLaser = document.getElementById('doc-laser-scanner');
    const selfieLaser = document.getElementById('selfie-laser-scanner');
    
    // Activate HUD Laser Scanner
    if (docLaser) docLaser.classList.remove('hidden');
    if (selfieLaser) selfieLaser.classList.remove('hidden');
       progressSec.classList.remove('hidden');
    resultsDash.classList.add('hidden');
    verifyBtn.disabled = true;
    
    if (window.updateDynamicIsland) {
        window.updateDynamicIsland('scanning', 'PIPELINE RUNNING', 'RAPID_OCR • ELA_FORENSICS • SFACE_128D');
    }
    
    let pct = 15;
    progressFill.style.width = pct + '%';
    progressPct.textContent = pct + '%';
    progressText.textContent = '[AI-CORE] EXECUTING RAPID_OCR TEXT EXTRACTION...';
    
    const interval = setInterval(() => {
        if (pct < 85) {
            pct += 15;
            progressFill.style.width = pct + '%';
            progressPct.textContent = pct + '%';
            if (pct === 30) {
                progressText.textContent = '[ELA-FORENSICS] ANALYZING 16x16 NOISE VARIANCE & JPEG RECOMPRESSION...';
                if (window.updateDynamicIsland) window.updateDynamicIsland('scanning', 'ANALYZING FORGERY', 'ELA COMPRESSION & NOISE VARIANCE');
            }
            if (pct === 60) {
                progressText.textContent = '[SFACE-128D] COMPUTING VECTOR COSINE SIMILARITY & LANDMARKS...';
                if (window.updateDynamicIsland) window.updateDynamicIsland('scanning', 'BIOMETRIC MATCH', 'YUNET & SFACE 128-D EMBEDDINGS');
            }
            if (pct === 75) {
                progressText.textContent = '[XAI-ENGINE] VALIDATING VERHOEFF CHECKSUMS & COMPOSITE RISK...';
                if (window.updateDynamicIsland) window.updateDynamicIsland('scanning', 'XAI RISK SCORING', 'VERHOEFF CHECKSUM & COMPOSITE MODEL');
            }
        }
    }, 400);
    
    try {
        const response = await fetch('/api/verify', {
            method: 'POST',
            body: formData
        });
        
        clearInterval(interval);
        progressFill.style.width = '100%';
        progressPct.textContent = '100%';
        progressText.textContent = '[SCAN-COMPLETE] HOLOGRAPHIC REPORT GENERATED!';
        
        const data = await response.json();
        
        setTimeout(() => {
            if (docLaser) docLaser.classList.add('hidden');
            if (selfieLaser) selfieLaser.classList.add('hidden');
            progressSec.classList.add('hidden');
            verifyBtn.disabled = false;
            
            if (data.status === 'success') {
                currentVerificationResult = data;
                renderResults(data);
                fetchStats();
                if (window.updateDynamicIsland) {
                    const riskLvl = data.risk_assessment?.risk_level || 'LOW';
                    const isSuccess = riskLvl === 'LOW';
                    window.updateDynamicIsland(isSuccess ? 'success' : 'error', `VERDICT: ${riskLvl} RISK`, `${data.ocr?.document_type || 'ID'} • SIMILARITY ${data.face_verification?.similarity_score || 0}%`);
                }
            } else {
                if (window.updateDynamicIsland) {
                    window.updateDynamicIsland('error', 'SCAN FAILED', data.message || 'Error occurred');
                }
            }
        }, 500);
        
    } catch (err) {
        clearInterval(interval);
        if (docLaser) docLaser.classList.add('hidden');
        if (selfieLaser) selfieLaser.classList.add('hidden');
        progressSec.classList.add('hidden');
        verifyBtn.disabled = false;
        alert('Neural subsystem communication fault: ' + err.message);
    }
}

// Render Results Dashboard
function renderResults(data) {
    const resultsDash = document.getElementById('results-dashboard');
    resultsDash.classList.remove('hidden');
    
    const risk = data.risk_assessment || {};
    const ocr = data.ocr || {};
    const tampering = data.tampering || {};
    const face = data.face_verification || {};
    const validation = data.validation || {};
    
    const banner = document.getElementById('risk-banner');
    const iconBox = document.getElementById('risk-icon-box');
    const verdictTitle = document.getElementById('risk-verdict-title');
    const riskBadge = document.getElementById('risk-level-badge');
    const riskScoreVal = document.getElementById('risk-score-value');
    const riskGaugePct = document.getElementById('risk-gauge-pct');
    const riskSvgMeter = document.getElementById('risk-svg-meter');
    const screeningIdEl = document.getElementById('risk-screening-id');
    
    screeningIdEl.textContent = `AUDIT RECORD: ${data.screening_id} // ${data.timestamp}`;
    riskScoreVal.textContent = risk.risk_score.toFixed(1);
    riskGaugePct.textContent = Math.round(risk.risk_score) + '%';
    
    // Circular Gauge Stroke Offset (Circumference ~ 163.36)
    const circum = 163.36;
    const offset = circum * (1 - (risk.risk_score / 100.0));
    if (riskSvgMeter) {
        riskSvgMeter.style.strokeDashoffset = offset;
    }
    
    if (risk.risk_level === 'LOW') {
        banner.className = 'hud-panel hud-bracket hud-bracket-emerald rounded-3xl p-6 sm:p-8 shadow-2xl transition-all hud-panel-emerald glow-emerald';
        iconBox.className = 'w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
        iconBox.innerHTML = '<i data-lucide="shield-check" class="w-9 h-9 stroke-[2.5]"></i>';
        verdictTitle.textContent = risk.verdict || 'VERIFIED / CLEARED';
        verdictTitle.className = 'font-hud text-2xl sm:text-3xl font-black tracking-wider uppercase text-emerald-400 text-glow-emerald';
        riskBadge.className = 'font-mono-code px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
        riskBadge.textContent = 'CLEARED // ZERO FRAUD';
        if (riskSvgMeter) riskSvgMeter.setAttribute('stroke', '#00ff9d');
    } else if (risk.risk_level === 'MEDIUM') {
        banner.className = 'hud-panel hud-bracket rounded-3xl p-6 sm:p-8 shadow-2xl transition-all hud-panel-amber glow-amber';
        iconBox.className = 'w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner bg-amber-500/20 text-amber-400 border border-amber-500/40';
        iconBox.innerHTML = '<i data-lucide="alert-triangle" class="w-9 h-9 stroke-[2.5]"></i>';
        verdictTitle.textContent = risk.verdict || 'SECURITY REVIEW REQUIRED';
        verdictTitle.className = 'font-hud text-2xl sm:text-3xl font-black tracking-wider uppercase text-amber-400';
        riskBadge.className = 'font-mono-code px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-amber-500/20 text-amber-400 border border-amber-500/40';
        riskBadge.textContent = 'REVIEW // SUSPICIOUS SIGNALS';
        if (riskSvgMeter) riskSvgMeter.setAttribute('stroke', '#ffb700');
    } else {
        banner.className = 'hud-panel hud-bracket hud-bracket-rose rounded-3xl p-6 sm:p-8 shadow-2xl transition-all hud-panel-rose glow-rose';
        iconBox.className = 'w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner bg-rose-500/20 text-rose-400 border border-rose-500/40';
        iconBox.innerHTML = '<i data-lucide="shield-x" class="w-9 h-9 stroke-[2.5]"></i>';
        verdictTitle.textContent = risk.verdict || 'CRITICAL THREAT / FRAUD DETECTED';
        verdictTitle.className = 'font-hud text-2xl sm:text-3xl font-black tracking-wider uppercase text-rose-400 text-glow-rose';
        riskBadge.className = 'font-mono-code px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-rose-500/20 text-rose-400 border border-rose-500/40';
        riskBadge.textContent = 'CRITICAL // HIGH THREAT';
        if (riskSvgMeter) riskSvgMeter.setAttribute('stroke', '#ff0055');
    }
    
    // Explainable AI List
    const reasonsList = document.getElementById('risk-reasons-list');
    reasonsList.innerHTML = '';
    (risk.reasons || []).forEach(r => {
        const li = document.createElement('li');
        li.className = 'flex items-start space-x-2.5';
        const isBad = r.includes('CRITICAL') || r.includes('Tampering') || r.includes('Mismatch') || r.includes('Failure');
        const dotBadge = isBad ? '<span class="text-rose-400 font-bold">[!]</span>' : '<span class="text-emerald-400 font-bold">[OK]</span>';
        li.innerHTML = `${dotBadge} <span>${r}</span>`;
        reasonsList.appendChild(li);
    });
    
    // 1. Face Verification Card
    const faceMatchBadge = document.getElementById('face-match-badge');
    if (face.is_match) {
        faceMatchBadge.className = 'font-mono-code px-2.5 py-1 rounded text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
        faceMatchBadge.textContent = 'MATCH_CONFIRMED';
    } else {
        faceMatchBadge.className = 'font-mono-code px-2.5 py-1 rounded text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40';
        faceMatchBadge.textContent = 'MISMATCH_DETECTED';
    }
    
    if (face.doc_face_crop) {
        document.getElementById('face-doc-crop').src = '/uploads/' + face.doc_face_crop;
    }
    if (face.selfie_face_crop) {
        document.getElementById('face-selfie-crop').src = '/uploads/' + face.selfie_face_crop;
    }
    document.getElementById('face-similarity-text').textContent = (face.similarity_score || 0).toFixed(1) + '%';
    document.getElementById('face-l2-text').textContent = (face.l2_distance || 0).toFixed(3);
    document.getElementById('face-status-msg').textContent = `// ${face.message || ''}`;
    
    // 2. Tampering Forensics Card
    const tamperBadge = document.getElementById('tamper-badge');
    const tScore = tampering.tampering_score || 0;
    if (tampering.classification === 'Normal') {
        tamperBadge.className = 'font-mono-code px-2.5 py-1 rounded text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
        tamperBadge.textContent = 'CLEAN_MATRIX';
    } else if (tampering.classification === 'Review') {
        tamperBadge.className = 'font-mono-code px-2.5 py-1 rounded text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40';
        tamperBadge.textContent = 'REVIEW_FLAGGED';
    } else {
        tamperBadge.className = 'font-mono-code px-2.5 py-1 rounded text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40';
        tamperBadge.textContent = 'SPLICED_HOTSPOT';
    }
    
    if (tampering.forensic_heatmap) {
        document.getElementById('tamper-heatmap-img').src = '/uploads/' + tampering.forensic_heatmap;
    }
    document.getElementById('tamper-score-text').textContent = tScore.toFixed(1);
    document.getElementById('tamper-ela-text').textContent = (tampering.metrics?.anomalous_pixel_percentage || 0).toFixed(1) + '%';
    document.getElementById('tamper-noise-text').textContent = (tampering.metrics?.noise_inconsistency_ratio || 0).toFixed(1);
    
    // 3. OCR Neural Card
    document.getElementById('ocr-conf-badge').textContent = (ocr.overall_confidence || 0).toFixed(1) + '% CONF';
    document.getElementById('ocr-doc-type').textContent = ocr.document_type || 'Unknown';
    
    const fields = ocr.extracted_fields || {};
    document.getElementById('ocr-name').textContent = fields.name?.value || 'N/A';
    document.getElementById('ocr-number').textContent = fields.document_number?.value || 'N/A';
    document.getElementById('ocr-dob').textContent = fields.dob?.value || 'N/A';
    document.getElementById('ocr-expiry').textContent = fields.expiry_date?.value || 'Lifetime / Not Applicable';
    document.getElementById('ocr-gender').textContent = fields.gender?.value || 'N/A';
    
    // 4. Compliance Card
    const valBadge = document.getElementById('val-status-badge');
    const failures = validation.validation_failures || [];
    if (failures.length === 0) {
        valBadge.className = 'font-mono-code px-2.5 py-1 rounded text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
        valBadge.textContent = 'CHECKSUM_PASS';
    } else {
        valBadge.className = 'font-mono-code px-2.5 py-1 rounded text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40';
        valBadge.textContent = `${failures.length} FLAG(S)`;
    }
    
    document.getElementById('val-doc-num-status').textContent = validation.doc_number_valid ? 'VERIFIED' : 'SYNTAX_FAIL';
    document.getElementById('val-doc-num-status').className = validation.doc_number_valid ? 'font-bold text-emerald-400' : 'font-bold text-rose-400';
    
    const ageText = validation.age_years ? `VALID (${validation.age_years} YRS)` : (validation.dob_valid ? 'VALID' : 'INVALID');
    document.getElementById('val-age-status').textContent = ageText;
    document.getElementById('val-age-status').className = validation.age_valid ? 'font-bold text-emerald-400' : 'font-bold text-rose-400';
    
    document.getElementById('val-expiry-status').textContent = validation.is_expired ? 'EXPIRED' : 'ACTIVE';
    document.getElementById('val-expiry-status').className = validation.is_expired ? 'font-bold text-rose-400' : 'font-bold text-emerald-400';
    
    document.getElementById('val-name-status').textContent = validation.name_valid ? 'AUTHENTIC' : 'MISSING';
    document.getElementById('val-name-status').className = validation.name_valid ? 'font-bold text-emerald-400' : 'font-bold text-rose-400';
    
    lucide.createIcons();
    resultsDash.scrollIntoView({ behavior: 'smooth' });
}
// History Management
async function fetchHistory() {
    const tableBody = document.getElementById('history-table-body');
    if (!tableBody) return;
    
    let url = `/api/screenings?risk=${currentRiskFilter}`;
    if (historySearchQuery) {
        url += `&search=${encodeURIComponent(historySearchQuery)}`;
    }
    
    try {
        const res = await fetch(url);
        const records = await res.json();
        
        if (!records || records.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="8" class="py-12 text-center text-slate-500 font-mono-code">// NO TELEMETRY AUDIT RECORDS MATCHING ACTIVE CRITERIA</td></tr>`;
            return;
        }
        
        tableBody.innerHTML = records.map(r => {
            let riskBadgeClass = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
            if (r.risk_level === 'MEDIUM') riskBadgeClass = 'bg-amber-500/20 text-amber-400 border-amber-500/40';
            if (r.risk_level === 'HIGH') riskBadgeClass = 'bg-rose-500/20 text-rose-400 border-rose-500/40';
            
            const faceBadge = r.face_match 
                ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">MATCH</span>' 
                : '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40">MISMATCH</span>';
                
            const tamperBadge = r.tampering_classification === 'Suspicious'
                ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40">SPLICED</span>'
                : '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">CLEAN</span>';

            return `
                <tr class="hover:bg-cyan-500/5 transition-colors">
                    <td class="py-3 px-4">
                        <span class="font-bold text-cyan-300 font-mono-code">${r.screening_id}</span>
                        <div class="text-[9px] text-slate-500 font-mono-code mt-0.5">${r.timestamp}</div>
                    </td>
                    <td class="py-3 px-4 font-bold text-white font-tech">${r.document_type || 'Unknown'}</td>
                    <td class="py-3 px-4 text-slate-200">${r.extracted_name || 'N/A'}</td>
                    <td class="py-3 px-4 font-mono-code text-cyan-400 font-bold">${r.extracted_doc_number || 'N/A'}</td>
                    <td class="py-3 px-4 text-center">${faceBadge}</td>
                    <td class="py-3 px-4 text-center">${tamperBadge}</td>
                    <td class="py-3 px-4 text-center">
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-black border ${riskBadgeClass}">${r.risk_level} (${(r.composite_risk_score || 0).toFixed(0)})</span>
                    </td>
                    <td class="py-3 px-4 text-right space-x-2 font-tech uppercase font-bold text-xs">
                        <button onclick="viewScreeningDetail('${r.screening_id}')" class="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/40 transition-colors">INSPECT</button>
                        <button onclick="deleteRecord('${r.screening_id}')" class="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/40 transition-colors">PURGE</button>
                    </td>
                </tr>
            `;
        }).join('');
        
        lucide.createIcons();
    } catch (e) {
        console.error("Error fetching intelligence logs:", e);
    }
}

function setRiskFilter(filter) {
    currentRiskFilter = filter;
    document.querySelectorAll('.risk-tab').forEach(btn => {
        btn.className = 'risk-tab px-3.5 py-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-transparent';
    });
    const activeBtn = document.getElementById(`filter-${filter.toLowerCase()}`);
    if (activeBtn) {
        activeBtn.className = 'risk-tab px-3.5 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-bold';
    }
    fetchHistory();
}

let searchTimeout;
function handleHistorySearch(query) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        historySearchQuery = query.trim();
        fetchHistory();
    }, 300);
}

async function viewScreeningDetail(screeningId) {
    try {
        const res = await fetch(`/api/screening/${screeningId}`);
        const data = await res.json();
        if (data.status !== 'success') return;
        
        const item = data.data;
        document.getElementById('modal-screening-id').textContent = `AUDIT RECORD // ${item.screening_id}`;
        document.getElementById('modal-timestamp').textContent = `CAPTURED AT: ${item.timestamp}`;
        
        const modalBody = document.getElementById('modal-body-content');
        modalBody.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono-code">
                <div class="bg-slate-950 p-4 rounded-2xl border border-cyan-500/30">
                    <p class="text-slate-400 text-[10px] font-tech uppercase">COMPOSITE FRAUD RISK</p>
                    <p class="text-xl font-black text-white mt-1 font-hud">${item.risk_level} (${item.composite_risk_score})</p>
                    <p class="text-slate-400 mt-1 font-tech uppercase text-[11px]">${item.verdict}</p>
                </div>
                <div class="bg-slate-950 p-4 rounded-2xl border border-purple-500/30">
                    <p class="text-slate-400 text-[10px] font-tech uppercase">BIOMETRIC SIMILARITY</p>
                    <p class="text-xl font-black ${item.face_match ? 'text-emerald-400' : 'text-rose-400'} mt-1 font-hud">${item.face_match ? 'MATCH' : 'MISMATCH'} (${item.face_similarity}%)</p>
                    <p class="text-slate-400 mt-1 font-tech uppercase text-[11px]">SFACE 128-D VECTOR</p>
                </div>
                <div class="bg-slate-950 p-4 rounded-2xl border border-rose-500/30">
                    <p class="text-slate-400 text-[10px] font-tech uppercase">TAMPERING FORENSICS</p>
                    <p class="text-xl font-black ${item.tampering_classification === 'Suspicious' ? 'text-rose-400' : 'text-emerald-400'} mt-1 font-hud">${item.tampering_classification} (${item.tampering_score})</p>
                    <p class="text-slate-400 mt-1 font-tech uppercase text-[11px]">ELA & NOISE VARIANCE</p>
                </div>
            </div>

            <div class="bg-slate-950 p-4 rounded-2xl border border-cyan-500/30 text-xs font-mono-code space-y-2">
                <h4 class="font-tech font-bold uppercase text-slate-300 tracking-wider text-xs">EXTRACTED IDENTITY ENTITIES</h4>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    <div><span class="text-slate-500 block font-tech uppercase text-[10px]">APPLICANT NAME</span> <span class="text-white font-bold">${item.extracted_name || 'N/A'}</span></div>
                    <div><span class="text-slate-500 block font-tech uppercase text-[10px]">DOC IDENTIFIER</span> <span class="text-cyan-400 font-bold">${item.extracted_doc_number || 'N/A'}</span></div>
                    <div><span class="text-slate-500 block font-tech uppercase text-[10px]">DOB</span> <span class="text-slate-300">${item.extracted_dob || 'N/A'}</span></div>
                    <div><span class="text-slate-500 block font-tech uppercase text-[10px]">EXPIRY</span> <span class="text-slate-300">${item.extracted_expiry || 'N/A'}</span></div>
                </div>
            </div>

            ${item.forensic_heatmap_filename ? `
                <div class="bg-slate-950 p-4 rounded-2xl border border-rose-500/30">
                    <p class="text-xs font-tech font-bold uppercase tracking-wider text-slate-300 mb-2">FORENSIC ELA HEATMAP OVERLAY</p>
                    <div class="max-h-52 rounded-xl overflow-hidden flex items-center justify-center bg-black border border-rose-500/40">
                        <img src="/uploads/${item.forensic_heatmap_filename}" class="max-h-52 object-contain">
                    </div>
                </div>
            ` : ''}
        `;
        
        document.getElementById('history-modal').classList.remove('hidden');
        lucide.createIcons();
    } catch (e) {
        alert('Could not load screening details.');
    }
}

function closeHistoryModal() {
    document.getElementById('history-modal').classList.add('hidden');
}

async function deleteRecord(screeningId) {
    if (!confirm(`CONFIRMATION: Purge telemetry record ${screeningId} from immutable log?`)) return;
    try {
        const res = await fetch(`/api/screening/${screeningId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.status === 'success') {
            fetchHistory();
            fetchStats();
        }
    } catch (e) {
        alert('Error purging record.');
    }
}

function downloadJsonReport() {
    if (!currentVerificationResult) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentVerificationResult, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `AUDIT_REPORT_${currentVerificationResult.screening_id}.json`);
    dlAnchorElem.click();
}
