/**
 * TESSERACT KONVA APPLICATION
 * Main application controller for Konva-based animations
 */

// Global variables
let animationEngine = null;
let currentAnimation = null;

// State
let voiceEnabled = false;
let currentUtterance = null;

// Configuration
const API_BASE = 'http://localhost:8000';

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Tesseract Konva System...');
    
    // Verify required DOM elements
    const requiredElements = ['stage-container', 'question-input', 'loading', 'loading-message', 'progress-text'];
    const missing = requiredElements.filter(id => !document.getElementById(id));
    
    if (missing.length > 0) {
        console.error('❌ Missing required elements:', missing);
        alert('UI initialization failed. Missing elements: ' + missing.join(', '));
        return;
    }
    
    // Initialize Konva animation engine
    try {
        animationEngine = new KonvaAnimationEngine('stage-container');
        
        // Set up callbacks
        animationEngine.onTimeUpdate = handleTimeUpdate;
        animationEngine.onComplete = handleAnimationComplete;
        animationEngine.onNarrationUpdate = handleNarrationUpdate;
        
        console.log('✅ Konva engine initialized');
    } catch (error) {
        console.error('❌ Failed to initialize Konva engine:', error);
        alert('Failed to initialize animation engine: ' + error.message);
        return;
    }
    
    // Check backend health
    checkBackendHealth();
    
    console.log('✅ Tesseract ready!');
});

// ==========================================
// BACKEND HEALTH CHECK
// ==========================================

async function checkBackendHealth() {
    try {
        const response = await fetch(`${API_BASE}/`);
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Backend online:', data);
            
            const statusEl = document.getElementById('api-status');
            if (statusEl) {
                statusEl.textContent = `${data.engine} Ready ✓`;
                statusEl.style.background = 'rgba(0,255,136,0.1)';
            }
        }
    } catch (error) {
        console.error('❌ Backend offline:', error);
        const statusEl = document.getElementById('api-status');
        if (statusEl) {
            statusEl.textContent = 'Server Offline';
            statusEl.style.background = 'rgba(255,0,0,0.1)';
        }
    }
}

// ==========================================
// ANIMATION GENERATION
// ==========================================

async function generateAnimation() {
    const question = document.getElementById('question-input').value.trim();
    if (!question) {
        alert('Please enter a question!');
        return;
    }
    
    // Reset
    stopAnimation();
    animationEngine.clear();
    
    // Show loading (with safety checks)
    const loadingEl = document.getElementById('loading');
    const loadingMsg = document.getElementById('loading-message');
    const progressText = document.getElementById('progress-text');
    
    if (!loadingEl || !loadingMsg || !progressText) {
        console.error('❌ Loading UI elements not found!');
        alert('UI initialization error. Please refresh the page.');
        return;
    }
    
    loadingEl.style.display = 'flex';
    loadingMsg.textContent = '🤖 AI Generating Scene...';
    progressText.textContent = '0%';
    
    console.log('📤 Requesting animation for:', question);
    
    const startTime = Date.now();
    
    try {
        // Call Konva backend API
        progressText.textContent = '25%';
        loadingMsg.textContent = '🎬 Structuring scene...';
        
        const response = await fetch(`${API_BASE}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question })
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API Error ${response.status}: ${errorText}`);
        }
        
        progressText.textContent = '75%';
        loadingMsg.textContent = '✨ Creating animations...';
        
        const animationData = await response.json();
        console.log('✅ Animation data received:', animationData);
        
        currentAnimation = animationData;
        
        // Load animation into Konva engine
        animationEngine.loadAnimation(animationData);
        
        // Update UI
        updateUI(animationData);
        
        const elapsed = Date.now() - startTime;
        console.log(`✅ Complete in ${(elapsed / 1000).toFixed(2)}s`);
        
        // Hide loading
        loadingEl.style.display = 'none';
        
        // Start animation automatically
        setTimeout(() => {
            playAnimation();
        }, 500);
        
    } catch (error) {
        console.error('❌ Generation failed:', error);
        alert('Animation generation failed: ' + error.message);
        loadingEl.style.display = 'none';
    }
}

// ==========================================
// UI UPDATES
// ==========================================

function updateUI(animationData) {
    // Update concept display
    const concept = animationData.concept || 'Generated Animation';
    document.getElementById('concept-display').textContent = concept;
    
    // Update category/complexity
    const sceneDesc = animationData.scene_description || {};
    const category = sceneDesc.visual_style || 'Educational';
    document.getElementById('category-display').textContent = category;
    
    // Update frame count
    document.getElementById('step-count').textContent = animationData.metadata?.frame_count || 0;
    
    // Update explanation/narration
    updateExplanation(animationData);
    
    // Update sequence list
    updateSequenceList(animationData);
    
    // Speak narration if voice is enabled
    if (voiceEnabled && animationData.narration_sequence && animationData.narration_sequence.length > 0) {
        setTimeout(() => {
            speakText(animationData.narration_sequence[0].text);
        }, 500);
    }
}

function updateExplanation(animationData) {
    const narrationEl = document.getElementById('narration-display');
    narrationEl.style.fontSize = '0.85rem';
    narrationEl.style.lineHeight = '1.7';
    
    let html = '';
    
    // Scene description
    const sceneDesc = animationData.scene_description;
    if (sceneDesc) {
        if (sceneDesc.overview) {
            html += `<div style="margin-bottom: 12px; padding: 10px; background: rgba(0, 212, 255, 0.05); border-left: 3px solid #00d4ff; border-radius: 4px;">
                <strong style="color: #00d4ff;">Overview:</strong><br/>
                <span style="margin-top: 5px; display: block;">${sceneDesc.overview}</span>
            </div>`;
        }
        
        if (sceneDesc.educational_goal) {
            html += `<div style="margin-bottom: 12px; padding: 10px; background: rgba(100, 255, 100, 0.05); border-left: 3px solid #64ff64; border-radius: 4px;">
                <strong style="color: #64ff64;">Goal:</strong><br/>
                <span style="margin-top: 5px; display: block;">${sceneDesc.educational_goal}</span>
            </div>`;
        }
    }
    
    // Object summary
    if (animationData.objects && animationData.objects.length > 0) {
        html += `<div style="margin-top: 12px;">
            <strong style="color: #ffa500;">Objects (${animationData.objects.length}):</strong>
            <ul style="margin: 5px 0 0 20px; font-size: 0.8rem; color: rgba(255, 255, 255, 0.7);">`;
        
        animationData.objects.forEach(obj => {
            html += `<li style="margin: 3px 0;">${obj.label || obj.id} (${obj.type})</li>`;
        });
        
        html += `</ul></div>`;
    }
    
    // Metadata
    if (animationData.metadata) {
        html += `<div style="margin-top: 12px; font-size: 0.75rem; color: rgba(255, 255, 255, 0.5); padding: 8px; background: rgba(255, 255, 255, 0.02); border-radius: 4px;">
            <strong>Animation Info:</strong><br/>
            ${animationData.metadata.frame_count} frames • ${animationData.metadata.object_count} objects • ${(animationData.duration_ms / 1000).toFixed(1)}s duration<br/>
            Rendered with: ${animationData.metadata.render_engine}
        </div>`;
    }
    
    narrationEl.innerHTML = html || '<p style="color: rgba(255,255,255,0.4);">No explanation available</p>';
}

function updateSequenceList(animationData) {
    const list = document.getElementById('sequence-list');
    list.innerHTML = '';
    
    if (!animationData.narration_sequence || animationData.narration_sequence.length === 0) {
        list.innerHTML = '<p style="color: rgba(255,255,255,0.4); font-size: 0.8rem;">No sequence data</p>';
        return;
    }
    
    animationData.narration_sequence.forEach((narration, index) => {
        const div = document.createElement('div');
        div.style.padding = '8px';
        div.style.borderLeft = '2px solid #00d4ff';
        div.style.paddingLeft = '10px';
        div.style.marginBottom = '6px';
        div.style.background = 'rgba(0, 212, 255, 0.03)';
        div.style.borderRadius = '3px';
        
        const timeLabel = (narration.time / 1000).toFixed(1) + 's';
        div.innerHTML = `<strong style="color: #00d4ff;">${timeLabel}:</strong> ${narration.text}`;
        
        list.appendChild(div);
    });
}

// ==========================================
// PLAYBACK CONTROLS
// ==========================================

function togglePlay() {
    if (animationEngine.isPlaying) {
        pauseAnimation();
    } else {
        playAnimation();
    }
}

function playAnimation() {
    animationEngine.play();
    document.getElementById('play-btn').textContent = '⏸';
}

function pauseAnimation() {
    animationEngine.pause();
    document.getElementById('play-btn').textContent = '▶';
}

function stopAnimation() {
    animationEngine.stop();
    document.getElementById('play-btn').textContent = '▶';
    document.getElementById('timeline-fill').style.width = '0%';
    document.getElementById('time-display').textContent = '0 / 0';
}

function prevFrame() {
    pauseAnimation();
    animationEngine.prevFrame();
}

function nextFrame() {
    pauseAnimation();
    animationEngine.nextFrame();
}

function seekTimeline(event) {
    if (!currentAnimation) return;
    
    const rect = event.target.getBoundingClientRect();
    const percent = (event.clientX - rect.left) / rect.width;
    const timeMs = percent * currentAnimation.duration_ms;
    
    animationEngine.seekToTime(timeMs);
}

function setSpeed(speed) {
    animationEngine.setSpeed(speed);
    
    // Update active button
    document.querySelectorAll('.speed-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

// ==========================================
// ANIMATION CALLBACKS
// ==========================================

function handleTimeUpdate(currentMs, totalMs) {
    // Update timeline
    const percent = (currentMs / totalMs) * 100;
    document.getElementById('timeline-fill').style.width = percent + '%';
    
    // Update time display
    const currentSec = (currentMs / 1000).toFixed(1);
    const totalSec = (totalMs / 1000).toFixed(1);
    document.getElementById('time-display').textContent = `${currentSec}s / ${totalSec}s`;
}

function handleAnimationComplete() {
    console.log('✅ Animation playback complete');
    document.getElementById('play-btn').textContent = '▶';
}

function handleNarrationUpdate(text) {
    console.log('🎙️ Narration:', text);
    
    // Display narration in a notification or overlay
    // For now, speak it if voice is enabled
    if (voiceEnabled) {
        speakText(text);
    }
}

// ==========================================
// VOICE NARRATION
// ==========================================

function toggleVoice() {
    voiceEnabled = !voiceEnabled;
    const btn = document.getElementById('voice-btn');
    btn.textContent = voiceEnabled ? '🔊' : '🔇';
    btn.title = voiceEnabled ? 'Voice On' : 'Voice Off';
    
    if (!voiceEnabled && currentUtterance) {
        window.speechSynthesis.cancel();
        currentUtterance = null;
    }
}

function speakText(text) {
    if (!voiceEnabled || !text) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    // Create new utterance
    currentUtterance = new SpeechSynthesisUtterance(text);
    currentUtterance.rate = 0.9;
    currentUtterance.pitch = 1.0;
    currentUtterance.volume = 1.0;
    
    // Speak
    window.speechSynthesis.speak(currentUtterance);
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function setQuestion(question) {
    document.getElementById('question-input').value = question;
}

function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    html.setAttribute('data-theme', current === 'dark' ? 'light' : 'dark');
}

function exportAnimation() {
    if (!currentAnimation) {
        alert('No animation to export!');
        return;
    }
    
    const exportData = {
        question: document.getElementById('question-input').value,
        animation: currentAnimation,
        timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tesseract-animation-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    console.log('✅ Animation exported');
}

// ==========================================
// KEYBOARD SHORTCUTS
// ==========================================

document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'TEXTAREA') return;
    
    switch (e.key) {
        case ' ':
            e.preventDefault();
            togglePlay();
            break;
        case 'Escape':
            stopAnimation();
            break;
        case 'ArrowLeft':
            prevFrame();
            break;
        case 'ArrowRight':
            nextFrame();
            break;
    }
});
