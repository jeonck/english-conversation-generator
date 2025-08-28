// Conversation Generator with Gemini API Integration

class ConversationGenerator {
    constructor() {
        this.apiKey = null;
        this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
        // Alternative models to try if the primary fails
        this.alternativeModels = [
            'gemini-1.5-pro',
            'gemini-1.0-pro'
        ];
        this.conversationTypes = {
            casual: {
                name: 'Casual Chat',
                context: 'casual, friendly conversation between friends or acquaintances',
                personas: ['Friend A', 'Friend B']
            },
            business: {
                name: 'Business',
                context: 'professional business meeting or workplace conversation',
                personas: ['Colleague A', 'Colleague B']
            },
            travel: {
                name: 'Travel',
                context: 'travel-related conversation at airport, hotel, or tourist location',
                personas: ['Traveler', 'Local/Staff']
            },
            restaurant: {
                name: 'Restaurant',
                context: 'conversation at a restaurant between customer and staff',
                personas: ['Customer', 'Server/Staff']
            },
            shopping: {
                name: 'Shopping',
                context: 'shopping conversation between customer and store employee',
                personas: ['Customer', 'Store Employee']
            },
            interview: {
                name: 'Job Interview',
                context: 'professional job interview conversation',
                personas: ['Interviewer', 'Candidate']
            },
            phone: {
                name: 'Phone Call',
                context: 'telephone conversation for various purposes',
                personas: ['Caller', 'Recipient']
            },
            medical: {
                name: 'Medical',
                context: 'conversation at doctor\'s office or medical facility',
                personas: ['Doctor/Nurse', 'Patient']
            }
        };
        
        this.difficultyLevels = {
            beginner: {
                vocabulary: 'simple, basic vocabulary',
                grammar: 'simple present and past tense, basic sentence structures',
                complexity: 'short, direct sentences'
            },
            intermediate: {
                vocabulary: 'everyday vocabulary with some advanced terms',
                grammar: 'variety of tenses, conditional sentences, some complex structures',
                complexity: 'mixed sentence lengths with natural flow'
            },
            advanced: {
                vocabulary: 'sophisticated vocabulary, idioms, and expressions',
                grammar: 'complex grammar structures, subjunctive mood, advanced patterns',
                complexity: 'varied and complex sentence structures'
            }
        };

        this.lengthSettings = {
            short: { exchanges: '4-6', description: 'Brief conversation' },
            medium: { exchanges: '8-12', description: 'Standard conversation' },
            long: { exchanges: '15+', description: 'Extended dialogue' }
        };
    }

    // Initialize with API key
    init(apiKey) {
        if (!apiKey || typeof apiKey !== 'string') {
            throw new Error('Valid API key is required');
        }
        this.apiKey = apiKey.trim();
        return this;
    }

    // Test API connection
    async testConnection() {
        if (!this.apiKey) {
            throw new Error('API key not set');
        }

        const testPrompt = 'Say "Hello" in English. Just respond with the word "Hello" and nothing else.';
        
        // Try primary model first
        try {
            const response = await this.makeGeminiRequest(testPrompt);
            return response && response.trim().length > 0;
        } catch (error) {
            console.error('Primary model failed:', error);
            
            // If model not found, try alternative models
            if (error.message.includes('not found') || error.message.includes('not supported')) {
                for (const model of this.alternativeModels) {
                    try {
                        console.log(`Trying alternative model: ${model}`);
                        const originalUrl = this.baseUrl;
                        this.baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
                        
                        const response = await this.makeGeminiRequest(testPrompt);
                        if (response && response.trim().length > 0) {
                            console.log(`Successfully connected with model: ${model}`);
                            return true;
                        }
                    } catch (altError) {
                        console.error(`Alternative model ${model} failed:`, altError);
                        // Continue to next model
                    }
                }
                // If all models failed, restore original URL and throw error
                this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
            }
            
            // Re-throw with more specific error message
            if (error.message.includes('API key not valid')) {
                throw new Error('Invalid API key. Please check your Gemini API key.');
            } else if (error.message.includes('403')) {
                throw new Error('Access forbidden. Please check your API key permissions and billing.');
            } else if (error.message.includes('429')) {
                throw new Error('API quota exceeded. Please check your usage limits.');
            } else if (error.message.includes('CORS')) {
                throw new Error('CORS error. Try using a local HTTP server instead of opening the file directly.');
            } else {
                throw new Error(`API connection failed: ${error.message}`);
            }
        }
    }

    // Generate conversation based on chunks and settings
    async generateConversation(chunks, settings = {}) {
        if (!chunks || chunks.trim().length === 0) {
            throw new Error('Chunks are required to generate conversation');
        }

        if (!this.apiKey) {
            throw new Error('API key not set. Please configure your Gemini API key first.');
        }

        const {
            type = 'casual',
            difficulty = 'intermediate',
            length = 'medium',
            includeTranslation = false,
            includePhonetics = false
        } = settings;

        const prompt = this.buildPrompt(chunks, type, difficulty, length, includeTranslation, includePhonetics);
        
        try {
            const response = await this.makeGeminiRequest(prompt);
            return this.parseConversationResponse(response, includeTranslation, includePhonetics);
        } catch (error) {
            console.error('Failed to generate conversation:', error);
            throw new Error(`Failed to generate conversation: ${error.message}`);
        }
    }

    // Build the prompt for Gemini API
    buildPrompt(chunks, type, difficulty, length, includeTranslation, includePhonetics) {
        const typeInfo = this.conversationTypes[type];
        const difficultyInfo = this.difficultyLevels[difficulty];
        const lengthInfo = this.lengthSettings[length];

        let prompt = `Create a realistic English conversation based on the following requirements:

TOPIC/CHUNKS: ${chunks}

CONVERSATION TYPE: ${typeInfo.context}
SPEAKERS: ${typeInfo.personas.join(' and ')}
DIFFICULTY: ${difficulty.toUpperCase()}
- Vocabulary: ${difficultyInfo.vocabulary}
- Grammar: ${difficultyInfo.grammar}  
- Complexity: ${difficultyInfo.complexity}
LENGTH: ${lengthInfo.exchanges} exchanges (${lengthInfo.description})

REQUIREMENTS:
1. Create a natural, realistic conversation that incorporates the given topic/chunks
2. Use appropriate vocabulary and grammar for ${difficulty} level learners
3. Include natural conversation flow with appropriate greetings, transitions, and closings
4. Make the dialogue sound authentic and practical for real-world use
5. Each exchange should be meaningful and advance the conversation
6. Use the specified conversation context (${typeInfo.context})

FORMAT:
Present the conversation in this exact format:
[Speaker 1]: [Dialogue]
[Speaker 2]: [Dialogue]
[Speaker 1]: [Dialogue]
...

`;

        if (includeTranslation) {
            prompt += `
TRANSLATION REQUIREMENT:
- After each line of dialogue, provide Korean translation in parentheses
- Format: [Speaker]: [English dialogue] (Korean translation)
`;
        }

        if (includePhonetics) {
            prompt += `
PHONETICS REQUIREMENT:
- After each line of dialogue, provide pronunciation guide in square brackets
- Use simple phonetic notation that Korean learners can understand
- Format: [Speaker]: [English dialogue] [pronunciation guide]
`;
        }

        prompt += `
IMPORTANT: 
- Only provide the conversation dialogue, no extra explanations
- Make sure the conversation naturally incorporates all the provided chunks/topics
- Keep the language level appropriate for ${difficulty} English learners
- Make the conversation practical and useful for language learning`;

        return prompt;
    }

    // Make request to Gemini API
    async makeGeminiRequest(prompt) {
        const requestBody = {
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 2048,
            },
            safetySettings: [
                {
                    category: "HARM_CATEGORY_HARASSMENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_HATE_SPEECH",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                }
            ]
        };

        console.log('Making API request to:', `${this.baseUrl}?key=${this.apiKey.substring(0, 10)}...`);
        console.log('Request body:', JSON.stringify(requestBody, null, 2));

        const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        console.log('Response status:', response.status);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error response text:', errorText);
            
            let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
            
            try {
                const errorData = JSON.parse(errorText);
                if (errorData.error?.message) {
                    errorMessage = errorData.error.message;
                }
            } catch (e) {
                // If error response is not JSON, use the text
                if (errorText) {
                    errorMessage = errorText;
                }
            }
            
            // Provide specific error messages based on status codes
            if (response.status === 400) {
                throw new Error(`Bad Request: ${errorMessage}. Please check your API request format.`);
            } else if (response.status === 403) {
                throw new Error(`Access Forbidden: ${errorMessage}. Please check your API key permissions and billing status.`);
            } else if (response.status === 429) {
                throw new Error(`Rate Limited: ${errorMessage}. Please wait before making another request.`);
            } else {
                throw new Error(errorMessage);
            }
        }

        const responseText = await response.text();
        console.log('Response text:', responseText);
        
        let data;
        try {
            data = JSON.parse(responseText);
        } catch (e) {
            throw new Error(`Invalid JSON response: ${responseText}`);
        }
        
        if (!data.candidates || data.candidates.length === 0) {
            if (data.promptFeedback?.blockReason) {
                throw new Error(`Content blocked: ${data.promptFeedback.blockReason}`);
            }
            throw new Error('No response generated from API');
        }

        const candidate = data.candidates[0];
        if (candidate.finishReason === 'SAFETY') {
            throw new Error('Response blocked due to safety concerns');
        }

        if (!candidate.content?.parts?.[0]?.text) {
            throw new Error('No text content in API response');
        }

        return candidate.content.parts[0].text;
    }

    // Parse the conversation response from Gemini
    parseConversationResponse(response, includeTranslation, includePhonetics) {
        if (!response) {
            throw new Error('Empty response from API');
        }

        const lines = response.split('\n').filter(line => line.trim());
        const exchanges = [];
        let currentExchange = null;

        for (const line of lines) {
            const trimmedLine = line.trim();
            
            // Skip empty lines or non-dialogue lines
            if (!trimmedLine || !trimmedLine.includes(':')) {
                continue;
            }

            // Extract speaker and dialogue
            const colonIndex = trimmedLine.indexOf(':');
            if (colonIndex === -1) continue;

            const speaker = trimmedLine.substring(0, colonIndex).trim();
            let dialogue = trimmedLine.substring(colonIndex + 1).trim();

            // Extract translation if present
            let translation = '';
            if (includeTranslation) {
                const translationMatch = dialogue.match(/\(([^)]+)\)$/);
                if (translationMatch) {
                    translation = translationMatch[1];
                    dialogue = dialogue.replace(translationMatch[0], '').trim();
                }
            }

            // Extract phonetics if present
            let phonetics = '';
            if (includePhonetics) {
                const phoneticsMatch = dialogue.match(/\[([^\]]+)\]$/);
                if (phoneticsMatch) {
                    phonetics = phoneticsMatch[1];
                    dialogue = dialogue.replace(phoneticsMatch[0], '').trim();
                }
            }

            // Clean up speaker names
            const cleanSpeaker = speaker.replace(/[\[\]]/g, '').trim();
            
            if (dialogue) {
                exchanges.push({
                    id: Utils.generateId(),
                    speaker: cleanSpeaker,
                    dialogue: dialogue,
                    translation: translation,
                    phonetics: phonetics
                });
            }
        }

        if (exchanges.length === 0) {
            throw new Error('No valid conversation exchanges found in response');
        }

        return {
            id: Utils.generateId(),
            exchanges: exchanges,
            metadata: {
                generatedAt: new Date().toISOString(),
                totalExchanges: exchanges.length,
                includeTranslation,
                includePhonetics
            }
        };
    }

    // Get conversation type info
    getConversationType(type) {
        return this.conversationTypes[type] || this.conversationTypes.casual;
    }

    // Get all conversation types
    getConversationTypes() {
        return Object.keys(this.conversationTypes).map(key => ({
            id: key,
            ...this.conversationTypes[key]
        }));
    }

    // Get difficulty levels
    getDifficultyLevels() {
        return Object.keys(this.difficultyLevels).map(key => ({
            id: key,
            ...this.difficultyLevels[key]
        }));
    }

    // Get length settings
    getLengthSettings() {
        return Object.keys(this.lengthSettings).map(key => ({
            id: key,
            ...this.lengthSettings[key]
        }));
    }

    // Validate API key format (basic validation)
    static validateApiKey(apiKey) {
        if (!apiKey || typeof apiKey !== 'string') {
            return { valid: false, error: 'API key must be a non-empty string' };
        }

        const trimmed = apiKey.trim();
        if (trimmed.length < 30) {
            return { valid: false, error: 'API key appears to be too short (should be at least 30 characters)' };
        }

        // Basic format check for Google API keys
        if (!trimmed.startsWith('AIza')) {
            return { valid: false, error: 'Google API key should start with "AIza"' };
        }

        // Check for valid characters (alphanumeric, hyphens, underscores)
        if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) {
            return { valid: false, error: 'API key contains invalid characters' };
        }

        return { valid: true };
    }

    // Format conversation for display
    static formatConversationForDisplay(conversation) {
        if (!conversation || !conversation.exchanges) {
            return '';
        }

        return conversation.exchanges.map(exchange => {
            let formatted = `${exchange.speaker}: ${exchange.dialogue}`;
            
            if (exchange.translation) {
                formatted += `\n(${exchange.translation})`;
            }
            
            if (exchange.phonetics) {
                formatted += `\n[${exchange.phonetics}]`;
            }
            
            return formatted;
        }).join('\n\n');
    }

    // Format conversation for copying/export
    static formatConversationForExport(conversation, includeMetadata = true) {
        if (!conversation) return '';

        let formatted = '';
        
        if (includeMetadata) {
            formatted += `Generated on: ${Utils.formatDate(conversation.metadata.generatedAt)}\n`;
            formatted += `Total exchanges: ${conversation.metadata.totalExchanges}\n`;
            formatted += `---\n\n`;
        }

        formatted += conversation.exchanges.map(exchange => {
            let line = `${exchange.speaker}: ${exchange.dialogue}`;
            
            if (exchange.translation) {
                line += `\n(Korean: ${exchange.translation})`;
            }
            
            if (exchange.phonetics) {
                line += `\n[Pronunciation: ${exchange.phonetics}]`;
            }
            
            return line;
        }).join('\n\n');

        return formatted;
    }
}

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.ConversationGenerator = ConversationGenerator;
}