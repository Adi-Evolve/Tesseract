/**
 * TESSERACT MAIN APPLICATION
 * Connects UI, Animation Engine, and API
 */

// Global variables
let apiClient;
let animationEngine;
let questionInput, askButton, chatHistory;
let loadingOverlay, loadingMessage, welcomeMessage, explanationContent;
let playBtn, pauseBtn, resetBtn;
let speedSlider, speedValue;
let currentTimeDisplay, totalTimeDisplay, timelineProgress;

// State
let currentAnimation = null;
let history = [];
let currentNarrationIndex = -1;

// ===== INITIALIZATION =====

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Tesseract...');

    // Initialize API client and animation engine
    apiClient = new APIClient();
    animationEngine = new AnimationEngine('animation-canvas');

    // Get DOM Elements
    questionInput = document.getElementById('question-input');
    askButton = document.getElementById('ask-button');
    chatHistory = document.getElementById('chat-history');
    loadingOverlay = document.getElementById('loading-overlay');
    loadingMessage = document.getElementById('loading-message');
    welcomeMessage = document.getElementById('welcome-message');
    explanationContent = document.getElementById('explanation-content');

    // Control elements
    playBtn = document.getElementById('play-btn');
    pauseBtn = document.getElementById('pause-btn');
    resetBtn = document.getElementById('reset-btn');
    speedSlider = document.getElementById('speed-slider');
    speedValue = document.getElementById('speed-value');
    currentTimeDisplay = document.getElementById('current-time');
    totalTimeDisplay = document.getElementById('total-time');
    timelineProgress = document.getElementById('timeline-progress');

    // Check if critical elements exist
    if (!questionInput || !askButton) {
        console.error('❌ Critical DOM elements not found!');
        return;
    }

    console.log('✅ All DOM elements found');

    // Setup event listeners
    setupEventListeners();

    // Check backend health
    checkBackendHealth();

    console.log('✅ Tesseract initialized successfully');
});

function setupEventListeners() {
    // Ask button
    askButton.addEventListener('click', handleAskQuestion);

    // Enter key in textarea
    questionInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleAskQuestion();
        }
    });

    // Example questions
    document.querySelectorAll('.example-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            questionInput.value = btn.dataset.question;
            handleAskQuestion();
        });
    });

    // Animation controls
    playBtn.addEventListener('click', () => animationEngine.play());
    pauseBtn.addEventListener('click', () => animationEngine.pause());
    resetBtn.addEventListener('click', () => animationEngine.reset());

    // Speed control
    speedSlider.addEventListener('input', (e) => {
        const speed = parseFloat(e.target.value);
        speedValue.textContent = `${speed}x`;
        animationEngine.setSpeed(speed);
    });

    // Animation engine callbacks
    animationEngine.onTimeUpdate = handleTimeUpdate;
    animationEngine.onComplete = handleAnimationComplete;
    animationEngine.onNarrationUpdate = handleNarrationUpdate;

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Space: Play/Pause
        if (e.code === 'Space' && currentAnimation) {
            e.preventDefault();
            if (animationEngine.isPlaying) {
                animationEngine.pause();
            } else {
                animationEngine.play();
            }
        }

        // R: Reset
        if (e.code === 'KeyR' && currentAnimation) {
            e.preventDefault();
            animationEngine.reset();
        }
    });
}

async function checkBackendHealth() {
    const health = await apiClient.checkHealth();
    if (health.status !== 'healthy') {
        showError('Backend server not available. Please start the server.');
    }
}

// ===== MAIN FLOW =====

async function handleAskQuestion() {
    const question = questionInput.value.trim();

    if (!question) {
        alert('Please enter a question');
        return;
    }

    try {
        // Show loading
        showLoading('Analyzing concept...');
        welcomeMessage.style.display = 'none';
        enableControls(false);

        // Add to history
        addToHistory(question);

        // Call API
        loadingMessage.textContent = 'Stage 1: Analyzing concept...';
        await sleep(500);

        loadingMessage.textContent = 'Stage 2: Planning visualization...';
        await sleep(500);

        loadingMessage.textContent = 'Stage 3: Generating animation...';

        const response = await apiClient.analyzeQuestion(question);

        console.log('Response received:', response);

        // Hide loading
        hideLoading();

        // Load animation
        currentAnimation = response;
        loadAnimation(response);

        // Clear input
        questionInput.value = '';

    } catch (error) {
        hideLoading();

        // Show more user-friendly error messages
        let errorMessage = error.message;

        if (error.message.includes('timed out')) {
            errorMessage = '⏱️ The AI is taking longer than expected.\n\nThis is normal for complex questions. Please try again or try a simpler question.';
        } else if (error.message.includes('Failed to fetch') || error.message.includes('CONNECTION_RESET')) {
            errorMessage = '🔌 Cannot connect to backend.\n\nPlease make sure the backend server is running:\npython backend/server.py';
        } else if (error.message.includes('Failed after')) {
            errorMessage = '🔄 Multiple attempts failed.\n\nThe backend might be overloaded. Please wait a moment and try again.';
        }

        showError(errorMessage);
        console.error('❌ [App] Error in handleAskQuestion:', error);
    }
}

function loadAnimation(response) {
    const { animation_script, concept_analysis } = response;

    // Load script into engine
    animationEngine.loadScript(animation_script);

    // Update total time display
    totalTimeDisplay.textContent = `${(animation_script.duration / 1000).toFixed(1)}s`;

    // Load narration into sidebar
    loadNarration(animation_script.narration);

    // Enable controls
    enableControls(true);

    // Auto-play
    setTimeout(() => {
        animationEngine.play();
    }, 500);

    console.log(`Animation loaded: ${animation_script.concept}`);
}

function loadNarration(narration) {
    if (!narration || narration.length === 0) {
        explanationContent.innerHTML = '<p class="placeholder">No explanation available.</p>';
        return;
    }

    // Create narration items
    explanationContent.innerHTML = '';

    narration.forEach((segment, index) => {
        const item = document.createElement('div');
        item.className = 'narration-item';
        item.dataset.index = index;
        item.textContent = segment.text;
        explanationContent.appendChild(item);
    });
}

function handleTimeUpdate(currentTime, totalTime) {
    // Update displays
    currentTimeDisplay.textContent = `${(currentTime / 1000).toFixed(1)}s`;

    // Update progress bar
    const progress = (currentTime / totalTime) * 100;
    timelineProgress.style.width = `${progress}%`;
}

function handleAnimationComplete() {
    console.log('Animation complete');
    playBtn.disabled = false;
    pauseBtn.disabled = true;
}

function handleNarrationUpdate(segment, index) {
    // Highlight active narration
    if (index !== currentNarrationIndex) {
        // Remove previous active
        document.querySelectorAll('.narration-item.active').forEach(item => {
            item.classList.remove('active');
        });

        // Add new active
        const item = document.querySelector(`.narration-item[data-index="${index}"]`);
        if (item) {
            item.classList.add('active');
            // Scroll into view
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        currentNarrationIndex = index;
    }
}

// ===== HELPER FUNCTIONS =====

function addToHistory(question) {
    history.push({
        question,
        timestamp: new Date()
    });

    const item = document.createElement('div');
    item.className = 'history-item';
    item.textContent = question;
    item.addEventListener('click', () => {
        questionInput.value = question;
    });

    chatHistory.prepend(item);

    // Limit history to 10 items
    if (chatHistory.children.length > 10) {
        chatHistory.removeChild(chatHistory.lastChild);
    }
}

function showLoading(message) {
    loadingMessage.textContent = message;
    loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
    loadingOverlay.classList.add('hidden');
}

function enableControls(enabled) {
    playBtn.disabled = !enabled;
    pauseBtn.disabled = !enabled;
    resetBtn.disabled = !enabled;
    speedSlider.disabled = !enabled;
}

function showError(message) {
    alert(message);
    // Could create a custom error modal instead
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
