// Main Application Logic for English Conversation Generator

class ConversationApp {
    constructor() {
        this.conversationGenerator = new ConversationGenerator();
        this.currentConversation = null;
        this.conversationHistory = [];
        this.settings = {
            type: 'casual',
            difficulty: 'intermediate',
            length: 'medium',
            includePhonetics: false,
            includeTranslation: false,
            autoSave: true,
            fontSize: 'medium'
        };
        
        this.elements = {};
        this.isGenerating = false;
        this.storageKeys = {
            apiKey: 'english_conv_api_key',
            history: 'english_conv_history',
            settings: 'english_conv_settings',
            stats: 'english_conv_stats'
        };
    }

    // Initialize the application
    init() {
        this.loadSettings();
        this.loadHistory();
        this.loadStats();
        this.bindElements();
        this.bindEvents();
        this.checkApiKey();
        this.updateUI();
    }

    // Bind DOM elements
    bindElements() {
        this.elements = {
            // API Key elements
            apiKeySection: Utils.$('#apiKeySection'),
            mainInputSection: Utils.$('#mainInputSection'),
            apiKeyInput: Utils.$('#apiKeyInput'),
            saveApiKeyBtn: Utils.$('#saveApiKeyBtn'),
            testApiKeyBtn: Utils.$('#testApiKeyBtn'),
            showApiKeyBtn: Utils.$('#showApiKeyBtn'),
            changeApiKeyBtn: Utils.$('#changeApiKeyBtn'),
            apiStatus: Utils.$('#apiStatus'),

            // Main input elements
            chunkInput: Utils.$('#chunkInput'),
            generateBtn: Utils.$('#generateBtn'),
            
            // Conversation type buttons
            conversationTypes: Utils.$$('.type-btn'),
            
            // Settings
            difficultyLevel: Utils.$('#difficultyLevel'),
            conversationLength: Utils.$('#conversationLength'),
            
            // Output elements
            outputSection: Utils.$('#outputSection'),
            conversationOutput: Utils.$('#conversationOutput'),
            noOutput: Utils.$('#noOutput'),
            
            // Output actions
            copyBtn: Utils.$('#copyBtn'),
            saveBtn: Utils.$('#saveBtn'),
            regenerateBtn: Utils.$('#regenerateBtn'),
            
            // Header actions
            historyBtn: Utils.$('#historyBtn'),
            settingsBtn: Utils.$('#settingsBtn'),
            
            // Modals
            historyModal: Utils.$('#historyModal'),
            settingsModal: Utils.$('#settingsModal'),
            closeHistoryModal: Utils.$('#closeHistoryModal'),
            closeSettingsModal: Utils.$('#closeSettingsModal'),
            
            // History modal elements
            historyContent: Utils.$('#historyContent'),
            clearHistoryBtn: Utils.$('#clearHistoryBtn'),
            
            // Settings modal elements
            includePhonetics: Utils.$('#includePhonetics'),
            includeTranslation: Utils.$('#includeTranslation'),
            autoSave: Utils.$('#autoSave'),
            fontSize: Utils.$('#fontSize'),
            saveSettingsBtn: Utils.$('#saveSettingsBtn'),
            
            // Stats
            generatedCount: Utils.$('#generatedCount'),
            savedCount: Utils.$('#savedCount')
        };
    }

    // Bind event listeners
    bindEvents() {
        // API Key events
        this.elements.saveApiKeyBtn?.addEventListener('click', () => this.saveApiKey());
        this.elements.testApiKeyBtn?.addEventListener('click', () => this.testApiKey());
        this.elements.showApiKeyBtn?.addEventListener('click', () => this.toggleApiKeyVisibility());
        this.elements.changeApiKeyBtn?.addEventListener('click', () => this.changeApiKey());
        this.elements.apiKeyInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.saveApiKey();
        });

        // Main functionality events
        this.elements.generateBtn?.addEventListener('click', () => this.generateConversation());
        this.elements.chunkInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) this.generateConversation();
        });

        // Conversation type selection
        this.elements.conversationTypes.forEach(btn => {
            btn.addEventListener('click', () => this.selectConversationType(btn.dataset.type));
        });

        // Settings events
        this.elements.difficultyLevel?.addEventListener('change', (e) => {
            this.settings.difficulty = e.target.value;
            this.saveSettings();
        });

        this.elements.conversationLength?.addEventListener('change', (e) => {
            this.settings.length = e.target.value;
            this.saveSettings();
        });

        // Output actions
        this.elements.copyBtn?.addEventListener('click', () => this.copyConversation());
        this.elements.saveBtn?.addEventListener('click', () => this.saveConversation());
        this.elements.regenerateBtn?.addEventListener('click', () => this.regenerateConversation());

        // Header actions
        this.elements.historyBtn?.addEventListener('click', () => this.showHistory());
        this.elements.settingsBtn?.addEventListener('click', () => this.showSettings());

        // Modal events
        this.elements.closeHistoryModal?.addEventListener('click', () => this.hideHistory());
        this.elements.closeSettingsModal?.addEventListener('click', () => this.hideSettings());
        this.elements.clearHistoryBtn?.addEventListener('click', () => this.clearHistory());
        this.elements.saveSettingsBtn?.addEventListener('click', () => this.saveSettingsFromModal());

        // Click outside modal to close
        this.elements.historyModal?.addEventListener('click', (e) => {
            if (e.target === this.elements.historyModal) this.hideHistory();
        });

        this.elements.settingsModal?.addEventListener('click', (e) => {
            if (e.target === this.elements.settingsModal) this.hideSettings();
        });
    }

    // Check if API key is already saved
    checkApiKey() {
        const savedApiKey = Utils.getStorage(this.storageKeys.apiKey);
        if (savedApiKey) {
            this.conversationGenerator.init(savedApiKey);
            Utils.hide(this.elements.apiKeySection);
            Utils.show(this.elements.mainInputSection);
        } else {
            Utils.show(this.elements.apiKeySection);
            Utils.hide(this.elements.mainInputSection);
        }
    }

    // Save API key
    async saveApiKey() {
        const apiKey = this.elements.apiKeyInput.value.trim();
        
        if (!apiKey) {
            Utils.showMessage('Please enter your API key', 'error');
            return;
        }

        const validation = ConversationGenerator.validateApiKey(apiKey);
        if (!validation.valid) {
            Utils.showMessage(validation.error, 'error');
            return;
        }

        this.elements.saveApiKeyBtn.disabled = true;
        this.elements.saveApiKeyBtn.textContent = 'Saving...';

        try {
            this.conversationGenerator.init(apiKey);
            const isWorking = await this.conversationGenerator.testConnection();
            
            if (isWorking) {
                Utils.setStorage(this.storageKeys.apiKey, apiKey);
                Utils.hide(this.elements.apiKeySection);
                Utils.show(this.elements.mainInputSection);
                Utils.showMessage('API key saved successfully!', 'success');
            } else {
                Utils.showMessage('API key test failed. Please check your key.', 'error');
            }
        } catch (error) {
            Utils.showMessage(`API key test failed: ${error.message}`, 'error');
        } finally {
            this.elements.saveApiKeyBtn.disabled = false;
            this.elements.saveApiKeyBtn.textContent = 'Save API Key';
        }
    }

    // Test API key
    async testApiKey() {
        this.elements.testApiKeyBtn.disabled = true;
        this.elements.testApiKeyBtn.textContent = 'Testing...';

        try {
            const isWorking = await this.conversationGenerator.testConnection();
            if (isWorking) {
                Utils.showMessage('API connection is working!', 'success');
            } else {
                Utils.showMessage('API test failed', 'error');
            }
        } catch (error) {
            Utils.showMessage(`API test failed: ${error.message}`, 'error');
        } finally {
            this.elements.testApiKeyBtn.disabled = false;
            this.elements.testApiKeyBtn.textContent = 'Test Connection';
        }
    }

    // Toggle API key visibility
    toggleApiKeyVisibility() {
        const input = this.elements.apiKeyInput;
        if (input.type === 'password') {
            input.type = 'text';
            this.elements.showApiKeyBtn.textContent = '🙈';
        } else {
            input.type = 'password';
            this.elements.showApiKeyBtn.textContent = '👁️';
        }
    }

    // Change API key
    changeApiKey() {
        Utils.removeStorage(this.storageKeys.apiKey);
        Utils.show(this.elements.apiKeySection);
        Utils.hide(this.elements.mainInputSection);
        this.elements.apiKeyInput.value = '';
    }

    // Select conversation type
    selectConversationType(type) {
        this.settings.type = type;
        this.saveSettings();
        
        // Update UI
        this.elements.conversationTypes.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.type === type) {
                btn.classList.add('active');
            }
        });
    }

    // Generate conversation
    async generateConversation() {
        const chunks = this.elements.chunkInput.value.trim();
        
        if (!chunks) {
            Utils.showMessage('Please enter some topic chunks or keywords', 'error');
            this.elements.chunkInput.focus();
            return;
        }

        if (this.isGenerating) {
            return;
        }

        this.isGenerating = true;
        this.elements.generateBtn.disabled = true;
        this.elements.generateBtn.innerHTML = '<span class="loading-spinner"></span> Generating...';

        try {
            const conversation = await this.conversationGenerator.generateConversation(chunks, this.settings);
            this.currentConversation = { ...conversation, chunks };
            
            this.displayConversation(this.currentConversation);
            
            if (this.settings.autoSave) {
                this.addToHistory(this.currentConversation);
            }
            
            this.updateStats('generated');
            Utils.showMessage('Conversation generated successfully!', 'success');
            
        } catch (error) {
            console.error('Generation failed:', error);
            Utils.showMessage(`Failed to generate conversation: ${error.message}`, 'error');
        } finally {
            this.isGenerating = false;
            this.elements.generateBtn.disabled = false;
            this.elements.generateBtn.innerHTML = '🗨️ Generate Conversation';
        }
    }

    // Display conversation in the output section
    displayConversation(conversation) {
        if (!conversation || !conversation.exchanges) {
            return;
        }

        const container = this.elements.conversationOutput;
        container.innerHTML = '';

        conversation.exchanges.forEach((exchange, index) => {
            const exchangeElement = Utils.createElement('div', {
                className: 'conversation-exchange'
            });

            const speakerElement = Utils.createElement('div', {
                className: `speaker ${index % 2 === 0 ? 'person-a' : 'person-b'}`
            }, exchange.speaker);

            const dialogueElement = Utils.createElement('div', {
                className: 'dialogue'
            }, exchange.dialogue);

            exchangeElement.appendChild(speakerElement);
            exchangeElement.appendChild(dialogueElement);

            if (exchange.translation) {
                const translationElement = Utils.createElement('div', {
                    className: 'translation'
                }, exchange.translation);
                exchangeElement.appendChild(translationElement);
            }

            if (exchange.phonetics) {
                const phoneticsElement = Utils.createElement('div', {
                    className: 'phonetics'
                }, `[${exchange.phonetics}]`);
                exchangeElement.appendChild(phoneticsElement);
            }

            container.appendChild(exchangeElement);
        });

        Utils.show(this.elements.outputSection);
        Utils.hide(this.elements.noOutput);
    }

    // Copy conversation to clipboard
    async copyConversation() {
        if (!this.currentConversation) return;

        const text = ConversationGenerator.formatConversationForExport(this.currentConversation, false);
        const success = await Utils.copyToClipboard(text);
        
        if (success) {
            Utils.showMessage('Conversation copied to clipboard!', 'success');
        } else {
            Utils.showMessage('Failed to copy to clipboard', 'error');
        }
    }

    // Save conversation to history
    saveConversation() {
        if (!this.currentConversation) return;

        this.addToHistory(this.currentConversation);
        this.updateStats('saved');
        Utils.showMessage('Conversation saved to history!', 'success');
    }

    // Regenerate current conversation
    regenerateConversation() {
        if (!this.currentConversation?.chunks) return;
        
        const chunks = this.currentConversation.chunks;
        this.elements.chunkInput.value = chunks;
        this.generateConversation();
    }

    // Add conversation to history
    addToHistory(conversation) {
        const historyItem = {
            ...conversation,
            savedAt: new Date().toISOString()
        };

        this.conversationHistory.unshift(historyItem);
        
        // Keep only the last 50 conversations
        if (this.conversationHistory.length > 50) {
            this.conversationHistory = this.conversationHistory.slice(0, 50);
        }

        this.saveHistory();
        this.updateUI();
    }

    // Show history modal
    showHistory() {
        this.renderHistory();
        Utils.show(this.elements.historyModal);
    }

    // Hide history modal
    hideHistory() {
        Utils.hide(this.elements.historyModal);
    }

    // Render history items
    renderHistory() {
        const container = this.elements.historyContent;
        container.innerHTML = '';

        if (this.conversationHistory.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No conversation history yet.</p>';
            return;
        }

        this.conversationHistory.forEach(item => {
            const historyItem = Utils.createElement('div', {
                className: 'history-item'
            });

            const header = Utils.createElement('div', {
                className: 'history-header'
            });

            const date = Utils.createElement('div', {
                className: 'history-date'
            }, Utils.formatDate(item.savedAt));

            const chunks = Utils.createElement('div', {
                className: 'history-chunks'
            }, `Chunks: ${item.chunks || 'N/A'}`);

            const preview = Utils.createElement('div', {
                className: 'history-preview'
            }, Utils.truncate(ConversationGenerator.formatConversationForExport(item, false), 150));

            const actions = Utils.createElement('div', {
                className: 'history-actions'
            });

            const loadBtn = Utils.createElement('button', {
                className: 'btn btn-secondary'
            }, '📁 Load');

            const deleteBtn = Utils.createElement('button', {
                className: 'btn btn-danger'
            }, '🗑️ Delete');

            loadBtn.addEventListener('click', () => {
                this.loadFromHistory(item);
                this.hideHistory();
            });

            deleteBtn.addEventListener('click', () => {
                this.deleteFromHistory(item);
            });

            actions.appendChild(loadBtn);
            actions.appendChild(deleteBtn);

            header.appendChild(date);
            historyItem.appendChild(header);
            historyItem.appendChild(chunks);
            historyItem.appendChild(preview);
            historyItem.appendChild(actions);

            container.appendChild(historyItem);
        });
    }

    // Load conversation from history
    loadFromHistory(item) {
        this.currentConversation = item;
        this.elements.chunkInput.value = item.chunks || '';
        this.displayConversation(item);
    }

    // Delete conversation from history
    deleteFromHistory(item) {
        if (confirm('Are you sure you want to delete this conversation?')) {
            this.conversationHistory = this.conversationHistory.filter(h => h.id !== item.id);
            this.saveHistory();
            this.renderHistory();
            this.updateUI();
        }
    }

    // Clear all history
    clearHistory() {
        if (confirm('Are you sure you want to clear all conversation history?')) {
            this.conversationHistory = [];
            this.saveHistory();
            this.renderHistory();
            this.updateUI();
            Utils.showMessage('History cleared', 'success');
        }
    }

    // Show settings modal
    showSettings() {
        this.loadSettingsToModal();
        Utils.show(this.elements.settingsModal);
    }

    // Hide settings modal
    hideSettings() {
        Utils.hide(this.elements.settingsModal);
    }

    // Load current settings to modal
    loadSettingsToModal() {
        if (this.elements.includePhonetics) {
            this.elements.includePhonetics.checked = this.settings.includePhonetics;
        }
        if (this.elements.includeTranslation) {
            this.elements.includeTranslation.checked = this.settings.includeTranslation;
        }
        if (this.elements.autoSave) {
            this.elements.autoSave.checked = this.settings.autoSave;
        }
        if (this.elements.fontSize) {
            this.elements.fontSize.value = this.settings.fontSize;
        }
    }

    // Save settings from modal
    saveSettingsFromModal() {
        this.settings.includePhonetics = this.elements.includePhonetics?.checked || false;
        this.settings.includeTranslation = this.elements.includeTranslation?.checked || false;
        this.settings.autoSave = this.elements.autoSave?.checked || true;
        this.settings.fontSize = this.elements.fontSize?.value || 'medium';

        this.saveSettings();
        this.applySettings();
        this.hideSettings();
        Utils.showMessage('Settings saved!', 'success');
    }

    // Apply settings to UI
    applySettings() {
        // Apply font size
        document.body.className = document.body.className.replace(/font-size-\w+/, '');
        document.body.classList.add(`font-size-${this.settings.fontSize}`);
    }

    // Update UI elements
    updateUI() {
        // Update stats
        if (this.elements.generatedCount) {
            const stats = this.loadStats();
            this.elements.generatedCount.textContent = stats.generated || 0;
        }
        
        if (this.elements.savedCount) {
            this.elements.savedCount.textContent = this.conversationHistory.length;
        }

        // Update difficulty level
        if (this.elements.difficultyLevel) {
            this.elements.difficultyLevel.value = this.settings.difficulty;
        }

        // Update conversation length
        if (this.elements.conversationLength) {
            this.elements.conversationLength.value = this.settings.length;
        }

        // Update conversation type buttons
        this.elements.conversationTypes.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.type === this.settings.type) {
                btn.classList.add('active');
            }
        });
    }

    // Update and save stats
    updateStats(type) {
        const stats = this.loadStats();
        stats[type] = (stats[type] || 0) + 1;
        Utils.setStorage(this.storageKeys.stats, stats);
        this.updateUI();
    }

    // Load settings from localStorage
    loadSettings() {
        const saved = Utils.getStorage(this.storageKeys.settings, {});
        this.settings = { ...this.settings, ...saved };
        this.applySettings();
    }

    // Save settings to localStorage
    saveSettings() {
        Utils.setStorage(this.storageKeys.settings, this.settings);
    }

    // Load conversation history from localStorage
    loadHistory() {
        this.conversationHistory = Utils.getStorage(this.storageKeys.history, []);
    }

    // Save conversation history to localStorage
    saveHistory() {
        Utils.setStorage(this.storageKeys.history, this.conversationHistory);
    }

    // Load stats from localStorage
    loadStats() {
        return Utils.getStorage(this.storageKeys.stats, { generated: 0, saved: 0 });
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new ConversationApp();
    app.init();
    
    // Make app globally available for debugging
    window.conversationApp = app;
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.ConversationApp = ConversationApp;
}