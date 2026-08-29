/**
 * VERIFAI — Pleasant & Colourful UI Controller with Web Audio Sound Effects
 */

// Global Sound & Font State (Persisted in localStorage)
window.soundEnabled = localStorage.getItem('verifai_sound') !== 'false';
window.currentFontTheme = localStorage.getItem('verifai_font_theme') || 'nunito';

document.addEventListener('DOMContentLoaded', () => {
    initFontThemeController();
    initSoundSynthesizer();
    initFloatingDock();
    initForensicLens();
    initCommandPalette();
    initDynamicIsland();
    initCursorLightingEngine();
    initCardSpotlightAndTiltEngine();
});

// 0. Dynamic Font Typography Controller
const FONT_THEMES = [
    { id: 'nunito', label: 'Font: Nunito', class: 'font-preset-nunito', desc: 'Nunito Rounded & Clean Modern' },
    { id: 'neural', label: 'Font: Space Grotesk', class: 'font-preset-neural', desc: 'Space Grotesk + Plus Jakarta Sans' },
    { id: 'outfit', label: 'Font: Outfit Sleek', class: 'font-preset-outfit', desc: 'Outfit Futuristic + Plus Jakarta' },
    { id: 'terminal', label: 'Font: JetBrains', class: 'font-preset-terminal', desc: 'JetBrains Mono + Space Grotesk' },
    { id: 'syne', label: 'Font: Syne Heavy', class: 'font-preset-syne', desc: 'Syne Bold + Plus Jakarta Sans' }
];

function initFontThemeController() {
    applyFontTheme(window.currentFontTheme);
}

function applyFontTheme(themeId) {
    const theme = FONT_THEMES.find(t => t.id === themeId) || FONT_THEMES[0];
    FONT_THEMES.forEach(t => document.body.classList.remove(t.class));
    document.body.classList.add(theme.class);
    window.currentFontTheme = theme.id;
    localStorage.setItem('verifai_font_theme', theme.id);

    const labelEl = document.getElementById('font-theme-label');
    if (labelEl) labelEl.textContent = theme.label;
}

window.cycleFontTheme = function() {
    const currentIndex = FONT_THEMES.findIndex(t => t.id === window.currentFontTheme);
    const nextIndex = (currentIndex + 1) % FONT_THEMES.length;
    const nextTheme = FONT_THEMES[nextIndex];
    applyFontTheme(nextTheme.id);

    if (window.playSound) window.playSound('click');
    showToast(`Typography: ${nextTheme.desc}`);
};

// 1. Procedural Web Audio Sound Effects Synthesizer
let audioCtx = null;

function initSoundSynthesizer() {
    function getAudioContext() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return audioCtx;
    }

    // Attach user gesture unlock
    document.addEventListener('click', () => {
        if (!audioCtx) getAudioContext();
    }, { once: true });

    window.playSound = function(type) {
        if (!window.soundEnabled) return;
        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const now = ctx.currentTime;

            if (type === 'hover') {
                // Gentle, airy micro-blip
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(620, now);
                osc.frequency.exponentialRampToValueAtTime(940, now + 0.04);
                gain.gain.setValueAtTime(0.025, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
                osc.start(now);
                osc.stop(now + 0.05);
            } 
            else if (type === 'click') {
                // Crisp confirmation tap
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(480, now);
                osc.frequency.exponentialRampToValueAtTime(1200, now + 0.07);
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
                osc.start(now);
                osc.stop(now + 0.08);
            } 
            else if (type === 'scan') {
                // Ascending futuristic neural scan tone
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(260, now);
                osc.frequency.exponentialRampToValueAtTime(1480, now + 0.3);
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
                osc.start(now);
                osc.stop(now + 0.32);
            } 
            else if (type === 'success') {
                // Harmonious major triad (C5 - E5 - G5 - C6)
                const freqs = [523.25, 659.25, 783.99, 1046.50];
                freqs.forEach((f, i) => {
                    const o = ctx.createOscillator();
                    const g = ctx.createGain();
                    o.type = 'sine';
                    o.frequency.setValueAtTime(f, now + i * 0.06);
                    g.gain.setValueAtTime(0.045, now + i * 0.06);
                    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.4);
                    o.connect(g);
                    g.connect(ctx.destination);
                    o.start(now + i * 0.06);
                    o.stop(now + i * 0.06 + 0.4);
                });
            } 
            else if (type === 'warning') {
                // Gentle low warning chime
                const freqs = [420, 310];
                freqs.forEach((f, i) => {
                    const o = ctx.createOscillator();
                    const g = ctx.createGain();
                    o.type = 'sine';
                    o.frequency.setValueAtTime(f, now + i * 0.09);
                    g.gain.setValueAtTime(0.05, now + i * 0.09);
                    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.35);
                    o.connect(g);
                    g.connect(ctx.destination);
                    o.start(now + i * 0.09);
                    o.stop(now + i * 0.09 + 0.35);
                });
            }
        } catch (e) {
            console.debug("WebAudio Notice:", e);
        }
    };

    // Attach soft hover sound to all interactive elements
    document.querySelectorAll('.dock-btn, nav a, .demo-btn, button, .icon-capsule').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if (window.playSound) window.playSound('hover');
        });
    });
}

// 2. Floating Bottom Action Dock Controller
function initFloatingDock() {
    const dockVerify = document.getElementById('dock-btn-verify');
    const dockCamera = document.getElementById('dock-btn-camera');
    const dockLens = document.getElementById('dock-btn-lens');
    const dockPresets = document.getElementById('dock-btn-presets');
    const dockSound = document.getElementById('dock-btn-sound');
    const dockCmd = document.getElementById('dock-btn-cmd');
    const dockTop = document.getElementById('dock-btn-top');

    if (dockVerify) {
        dockVerify.addEventListener('click', () => {
            if (window.playSound) window.playSound('scan');
            const mainVerifyBtn = document.getElementById('verify-btn');
            if (mainVerifyBtn) {
                mainVerifyBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
                mainVerifyBtn.click();
            }
        });
    }

    if (dockCamera) {
        dockCamera.addEventListener('click', () => {
            if (window.playSound) window.playSound('click');
            const camBtn = document.getElementById('start-camera-btn');
            if (camBtn) {
                camBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
                camBtn.click();
            }
        });
    }

    if (dockLens) {
        dockLens.addEventListener('click', () => {
            if (window.playSound) window.playSound('click');
            window.isLensActive = !window.isLensActive;
            dockLens.classList.toggle('active', window.isLensActive);
            const lensHud = document.getElementById('floating-lens');
            if (!window.isLensActive && lensHud) {
                lensHud.style.display = 'none';
            }
            showToast(window.isLensActive ? 'Forensic Lens Active — Hover over images to inspect' : 'Forensic Lens Deactivated');
        });
    }

    if (dockPresets) {
        dockPresets.addEventListener('click', () => {
            if (window.playSound) window.playSound('click');
            const samplesSec = document.getElementById('samples-container');
            if (samplesSec) {
                samplesSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    if (dockSound) {
        updateSoundIcon(dockSound);
        dockSound.addEventListener('click', () => {
            window.soundEnabled = !window.soundEnabled;
            localStorage.setItem('verifai_sound', window.soundEnabled);
            updateSoundIcon(dockSound);
            if (window.soundEnabled) {
                if (window.playSound) window.playSound('success');
                showToast('Audio FX: ON 🔊');
            } else {
                showToast('Audio FX: MUTED 🔇');
            }
        });
    }

    if (dockCmd) {
        dockCmd.addEventListener('click', () => {
            if (window.playSound) window.playSound('click');
            toggleCmdPalette();
        });
    }

    if (dockTop) {
        dockTop.addEventListener('click', () => {
            if (window.playSound) window.playSound('click');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

function updateSoundIcon(btn) {
    if (!btn) return;
    const label = btn.querySelector('span');
    if (window.soundEnabled) {
        btn.classList.add('sound-active');
        if (label) label.textContent = 'Audio ON';
    } else {
        btn.classList.remove('sound-active');
        if (label) label.textContent = 'Muted';
    }
}

// 3. Floating Forensic Magnifier Lens
function initForensicLens() {
    window.isLensActive = false;
    const lens = document.getElementById('floating-lens');
    if (!lens) return;

    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;

    document.addEventListener('mousemove', (e) => {
        if (!window.isLensActive) return;
        targetX = e.clientX;
        targetY = e.clientY;

        const target = e.target.closest('img');
        if (target && target.src && (target.id?.includes('preview') || target.id?.includes('doc') || target.id?.includes('heat') || target.closest('#results-dashboard') || target.closest('#verify-form'))) {
            lens.style.display = 'block';
            const rect = target.getBoundingClientRect();
            const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
            const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

            lens.style.backgroundImage = `url('${target.src}')`;
            lens.style.backgroundRepeat = 'no-repeat';
            lens.style.backgroundSize = `${rect.width * 3}px ${rect.height * 3}px`;
            lens.style.backgroundPosition = `${xPercent}% ${yPercent}%`;
        } else {
            lens.style.display = 'none';
        }
    });

    function smoothLensMotion() {
        if (window.isLensActive && lens.style.display === 'block') {
            currentX += (targetX - currentX) * 0.25;
            currentY += (targetY - currentY) * 0.25;
            lens.style.left = `${currentX.toFixed(1)}px`;
            lens.style.top = `${currentY.toFixed(1)}px`;
        }
        requestAnimationFrame(smoothLensMotion);
    }
    requestAnimationFrame(smoothLensMotion);
}

// 4. Command Palette (Ctrl+K / Cmd+K)
function initCommandPalette() {
    const modal = document.getElementById('cmd-palette-modal');
    const searchInput = document.getElementById('cmd-search-input');

    window.toggleCmdPalette = function() {
        if (!modal) return;
        modal.classList.toggle('open');
        if (modal.classList.contains('open') && searchInput) {
            searchInput.value = '';
            searchInput.focus();
        }
    };

    window.closeCmdPalette = function() {
        if (modal) modal.classList.remove('open');
    };

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeCmdPalette();
        });
    }

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            toggleCmdPalette();
        } else if (e.key === 'Escape') {
            closeCmdPalette();
        }
    });
}

// 5. Dynamic Island HUD
function initDynamicIsland() {
    const island = document.getElementById('floating-hud-island');
    const statusText = document.getElementById('island-status');
    const pulse = document.getElementById('island-pulse');
    const telemetry = document.getElementById('island-telemetry');

    if (!island) return;

    window.updateDynamicIsland = function(state, text, detail) {
        if (!statusText) return;
        statusText.textContent = text || 'AI SYSTEM: READY';

        if (state === 'scanning') {
            pulse.className = 'w-2 h-2 rounded-full bg-amber-400 animate-ping';
            statusText.className = 'text-[11px] font-mono-code font-semibold text-amber-400 tracking-wider';
            if (telemetry && detail) telemetry.textContent = detail;
        } else if (state === 'success') {
            if (window.playSound) window.playSound('success');
            pulse.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
            statusText.className = 'text-[11px] font-mono-code font-semibold text-emerald-400 tracking-wider';
            if (telemetry && detail) telemetry.textContent = detail;
        } else if (state === 'error') {
            if (window.playSound) window.playSound('warning');
            pulse.className = 'w-2 h-2 rounded-full bg-rose-400 animate-bounce';
            statusText.className = 'text-[11px] font-mono-code font-semibold text-rose-400 tracking-wider';
            if (telemetry && detail) telemetry.textContent = detail;
        } else {
            pulse.className = 'w-2 h-2 rounded-full bg-sky-400 animate-ping';
            statusText.className = 'text-[11px] font-mono-code font-semibold text-sky-400 tracking-wider';
        }
    };
}

// Pleasant Toast Notification helper
function showToast(msg) {
    let toast = document.getElementById('hud-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'hud-toast';
        toast.className = 'fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-900/90 text-sky-300 border border-sky-500/40 rounded-2xl text-xs font-mono backdrop-blur-md shadow-lg shadow-sky-950/50 transition-all opacity-0';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.remove('opacity-0');
    toast.classList.add('opacity-100');
    setTimeout(() => {
        toast.classList.remove('opacity-100');
        toast.classList.add('opacity-0');
    }, 2500);
}

// 6. Interactive Cursor Lighting & Dynamic Photon Particle Trail Engine
function initCursorLightingEngine() {
    const canvas = document.getElementById('cursor-lighting-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    function resizeCanvas() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);

    // Mouse coordinates with physics interpolation
    let mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: height / 2, vx: 0, vy: 0 };
    let isHoveringInteractive = false;
    let reticleAngle = 0;
    let reticleRadius = 14;
    let targetReticleRadius = 14;

    // Particle pool for floating photon sparks
    const particles = [];
    const maxParticles = 40;

    class PhotonSpark {
        constructor(x, y, vx, vy, color, size, life) {
            this.x = x;
            this.y = y;
            this.vx = vx;
            this.vy = vy;
            this.color = color || 'rgba(56, 189, 248, ';
            this.size = size || (Math.random() * 2.5 + 1.2);
            this.maxLife = life || (Math.random() * 25 + 20);
            this.life = this.maxLife;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vx *= 0.94;
            this.vy *= 0.94;
            this.life--;
        }
        draw(c) {
            const alpha = Math.max(0, this.life / this.maxLife);
            c.save();
            c.beginPath();
            c.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
            c.fillStyle = this.color + alpha + ')';
            c.shadowColor = '#38bdf8';
            c.shadowBlur = 8;
            c.fill();
            c.restore();
        }
    }

    document.addEventListener('mousemove', (e) => {
        mouse.targetX = e.clientX;
        mouse.targetY = e.clientY;

        // Check if hovering interactive target
        const target = e.target.closest('button, a, input, .demo-btn, .dock-btn, .hud-panel, .ambient-floating-badge, [role="button"], #doc-dropzone, #selfie-dropzone');
        isHoveringInteractive = !!target;
        targetReticleRadius = isHoveringInteractive ? 24 : 14;

        // Spawn trailing micro-photons on movement
        const speed = Math.hypot(e.movementX || 0, e.movementY || 0);
        if (speed > 2 && particles.length < maxParticles) {
            const angle = Math.random() * Math.PI * 2;
            const pSpeed = Math.random() * 1.5;
            const colors = [
                'rgba(56, 189, 248, ', // Sky Cyan
                'rgba(52, 211, 153, ', // Emerald
                'rgba(168, 85, 247, '  // Purple
            ];
            const color = colors[Math.floor(Math.random() * colors.length)];
            particles.push(new PhotonSpark(
                mouse.x + (Math.random() - 0.5) * 8,
                mouse.y + (Math.random() - 0.5) * 8,
                Math.cos(angle) * pSpeed - (e.movementX * 0.1),
                Math.sin(angle) * pSpeed - (e.movementY * 0.1),
                color,
                Math.random() * 2 + 1,
                Math.random() * 20 + 15
            ));
        }
    });

    // Burst particles on click
    document.addEventListener('click', (e) => {
        for (let i = 0; i < 12; i++) {
            const angle = (Math.PI * 2 * i) / 12 + (Math.random() * 0.3);
            const speed = Math.random() * 3.5 + 2;
            particles.push(new PhotonSpark(
                e.clientX,
                e.clientY,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                i % 2 === 0 ? 'rgba(56, 189, 248, ' : 'rgba(52, 211, 153, ',
                Math.random() * 3 + 1.5,
                35
            ));
        }
    });

    function renderCursorLighting() {
        ctx.clearRect(0, 0, width, height);

        // Smooth cursor motion interpolation (spring lerp)
        const dx = mouse.targetX - mouse.x;
        const dy = mouse.targetY - mouse.y;
        mouse.x += dx * 0.22;
        mouse.y += dy * 0.22;
        reticleRadius += (targetReticleRadius - reticleRadius) * 0.18;
        reticleAngle += isHoveringInteractive ? 0.04 : 0.015;

        // 1. Render Ambient Diffuse Cursor Light Field
        const ambientGrad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 220);
        ambientGrad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
        ambientGrad.addColorStop(0.4, 'rgba(52, 211, 153, 0.03)');
        ambientGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = ambientGrad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 220, 0, Math.PI * 2);
        ctx.fill();

        // 2. Render Trailing Photon Particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.update();
            p.draw(ctx);
            if (p.life <= 0) {
                particles.splice(i, 1);
            }
        }

        // 3. Render High-Tech Biometric HUD Reticle Around Cursor
        ctx.save();
        ctx.translate(mouse.x, mouse.y);

        // Concentric Glowing Core
        ctx.beginPath();
        ctx.arc(0, 0, isHoveringInteractive ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isHoveringInteractive ? '#34d399' : '#38bdf8';
        ctx.shadowColor = isHoveringInteractive ? '#34d399' : '#38bdf8';
        ctx.shadowBlur = 12;
        ctx.fill();

        // Outer Rotating Dashed Ring
        ctx.rotate(reticleAngle);
        ctx.beginPath();
        ctx.arc(0, 0, reticleRadius, 0, Math.PI * 2);
        ctx.strokeStyle = isHoveringInteractive ? 'rgba(52, 211, 153, 0.65)' : 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = isHoveringInteractive ? 1.5 : 1;
        ctx.setLineDash(isHoveringInteractive ? [6, 4] : [4, 6]);
        ctx.stroke();

        // Target Lock Micro-Brackets on Hover
        if (isHoveringInteractive) {
            ctx.setLineDash([]);
            const bSize = 5;
            const bDist = reticleRadius + 4;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
            ctx.lineWidth = 1.2;

            // Top-left
            ctx.beginPath();
            ctx.moveTo(-bDist, -bDist + bSize);
            ctx.lineTo(-bDist, -bDist);
            ctx.lineTo(-bDist + bSize, -bDist);
            ctx.stroke();

            // Bottom-right
            ctx.beginPath();
            ctx.moveTo(bDist, bDist - bSize);
            ctx.lineTo(bDist, bDist);
            ctx.lineTo(bDist - bSize, bDist);
            ctx.stroke();
        }

        ctx.restore();

        requestAnimationFrame(renderCursorLighting);
    }
    requestAnimationFrame(renderCursorLighting);
}

// 7. Dynamic Card Spotlight & 3D Interactive Tilt Engine
function initCardSpotlightAndTiltEngine() {
    const cards = document.querySelectorAll('.hud-panel, .demo-btn, .dock-btn, #doc-dropzone, #selfie-dropzone');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Update CSS custom properties for radial spotlight highlight
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            // Apply subtle 3D parallax tilt if card has .tilt-card or is a demo preset
            if (card.classList.contains('tilt-card') || card.classList.contains('demo-btn')) {
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = ((y - centerY) / centerY) * -6; // max 6 deg
                const rotateY = ((x - centerX) / centerX) * 6;  // max 6 deg

                card.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.setProperty('--mouse-x', `-999px`);
            card.style.setProperty('--mouse-y', `-999px`);
            if (card.classList.contains('tilt-card') || card.classList.contains('demo-btn')) {
                card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';
            }
        });
    });
}

