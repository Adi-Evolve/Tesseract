/**
 * API Client for Tesseract Backend
 * Handles all communication with Groq-powered FastAPI server
 * NOW with proper timeout handling for long AI requests
 */

// Auto-detect API base URL (works for both local and Vercel)
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8000'
    : window.location.origin;

class APIClient {
    /**
     * Fetch with timeout support
     * @param {string} url - URL to fetch
     * @param {object} options - Fetch options
     * @param {number} timeout - Timeout in milliseconds (default: 30000)
     */
    async fetchWithTimeout(url, options = {}, timeout = 30000) {
        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error('Request timed out. The AI is still processing. Please try again.');
            }
            throw error;
        }
    }

    async analyzeQuestion(question) {
        console.log('📡 [API Client] Calling /api/simulate for:', question);

        const maxRetries = 2;
        let lastError;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                console.log(`📡 [API Client] Attempt ${attempt}/${maxRetries}`);

                // Use 30 second timeout for AI processing
                const response = await this.fetchWithTimeout(
                    `${API_BASE_URL}/api/simulate`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ question })
                    },
                    30000 // 30 second timeout
                );

                console.log('📡 [API Client] Response status:', response.status, response.statusText);

                if (!response.ok) {
                    const error = await response.json();
                    console.error('❌ [API Client] Error response:', error);
                    throw new Error(error.detail || 'Failed to analyze question');
                }

                const data = await response.json();
                console.log('✅ [API Client] Received data:', data);
                return data;

            } catch (error) {
                console.error(`❌ [API Client] Attempt ${attempt} failed:`, error);
                lastError = error;

                // Don't retry on certain errors
                if (error.message.includes('400') || error.message.includes('Invalid')) {
                    throw error;
                }

                // Wait before retry (exponential backoff)
                if (attempt < maxRetries) {
                    const waitTime = 1000 * attempt; // 1s, 2s
                    console.log(`⏳ [API Client] Retrying in ${waitTime}ms...`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                }
            }
        }

        // All retries failed
        throw new Error(`Failed after ${maxRetries} attempts: ${lastError.message}`);
    }

    async getExplanation(question) {
        // Explanation is now included in the /api/simulate response
        // This method can be removed or redirected
        console.log('📡 [API Client] Explanation included in simulate response');
        return { explanation: '' };
    }

    async checkHealth() {
        try {
            console.log('🏥 [API Client] Checking backend health...');
            const response = await this.fetchWithTimeout(
                `${API_BASE_URL}/`,
                {},
                5000 // 5 second timeout for health check
            );
            const data = await response.json();
            console.log('🏥 [API Client] Health status:', data);
            return data;
        } catch (error) {
            console.error('Health check failed:', error);
            return { status: 'unavailable' };
        }
    }
}
