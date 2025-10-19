class GermanFlashcardsApp {
    constructor() {
        this.words = [];
        this.sentences = [];
        this.currentCardIndex = 0;
        this.score = 0;
        this.isFlipped = false;
        this.currentGameMode = 'words';
        // Admin lock system
        this.isGameLocked = false;
        this.failedAttempts = 0;
        this.lockoutUntil = null;
        this.maxAttempts = 5;
        this.lockoutDuration = 60 * 60 * 1000; // 1 hour in milliseconds
        this.ADMIN_PASSWORD = 'F!kiPro2012';
        this.currentEditIndex = -1;
        this.serbianModeEnabled = false;
        // Game state
        this.currentGrade = 7;
        this.currentSection = 1;
        this.currentTranslationMode = 'german-to-english';
        this.gradeWords = {};
        this.serbianWords = [];
        this.initializeSentences();
        this.loadLockState();
        this.initializeDOM();
        this.initializeAuthentication();
        // Make admin panel button visible immediately on home screen
        this.initializeAdminButton();
        this.loadWordsFromXML().then(() => {
            this.shuffleCards();
            this.displayCard();
            this.setupEventListeners();
            this.updateStats();
            this.updateGameLockUI();
            // Welcome message is now handled by command-executor.js
        });
    }
    initializeSentences() {
        this.sentences = [
            {
                sentence: "Ich fahre ___ Gebirge.",
                answer: "ins",
                fullSentence: "Ich fahre ins Gebirge.",
                explanation: "ins = in + das (into the mountains)"
            },
            {
                sentence: "Wir gehen ___ Bodensee.",
                answer: "zum",
                fullSentence: "Wir gehen zum Bodensee.",
                explanation: "zum = zu + dem (to the Lake Constance)"
            },
            {
                sentence: "Sie fährt ___ Nordsee.",
                answer: "zur",
                fullSentence: "Sie fährt zur Nordsee.",
                explanation: "zur = zu + der (to the North Sea)"
            },
            {
                sentence: "Er reist ___ Schweiz.",
                answer: "in die",
                fullSentence: "Er reist in die Schweiz.",
                explanation: "in die = in + die (into Switzerland)"
            },
            {
                sentence: "Wir fliegen ___ USA.",
                answer: "in die",
                fullSentence: "Wir fliegen in die USA.",
                explanation: "in die = in + die (into the USA)"
            },
            {
                sentence: "Ich gehe ___ Schule.",
                answer: "zur",
                fullSentence: "Ich gehe zur Schule.",
                explanation: "zur = zu + der (to school)"
            },
            {
                sentence: "Sie arbeitet ___ Büro.",
                answer: "im",
                fullSentence: "Sie arbeitet im Büro.",
                explanation: "im = in + dem (in the office)"
            },
            {
                sentence: "Wir essen ___ Restaurant.",
                answer: "im",
                fullSentence: "Wir essen im Restaurant.",
                explanation: "im = in + dem (in the restaurant)"
            },
            {
                sentence: "Er wohnt ___ Stadt.",
                answer: "in der",
                fullSentence: "Er wohnt in der Stadt.",
                explanation: "in der = in + der (in the city)"
            },
            {
                sentence: "Sie studiert ___ Universität.",
                answer: "an der",
                fullSentence: "Sie studiert an der Universität.",
                explanation: "an der = an + der (at the university)"
            }
        ];
    }
    async loadWordsFromXML() {
        try {
            const response = await fetch('data/words.xml');
            const xmlText = await response.text();
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
            const wordElements = xmlDoc.getElementsByTagName('word');
            this.words = [];
            for (let i = 0; i < wordElements.length; i++) {
                const wordElement = wordElements[i];
                this.words.push({
                    german: wordElement.getElementsByTagName('german')[0].textContent || '',
                    english: wordElement.getElementsByTagName('english')[0].textContent || '',
                    type: wordElement.getElementsByTagName('type')[0].textContent || '',
                    example: wordElement.getElementsByTagName('example')[0].textContent || ''
                });
            }
        }
        catch (error) {
            console.error('Error loading words from XML:', error);
            // Fallback to basic words if XML fails to load
            this.words = [
                { german: "das Haus", english: "the house", type: "noun", example: "Das Haus ist sehr schön." },
                { german: "der Hund", english: "the dog", type: "noun", example: "Der Hund spielt im Garten." }
            ];
        }
    }
    initializeDOM() {
        this.flashcard = document.getElementById('flashcard');
        this.cardFront = document.getElementById('cardFront');
        this.cardBack = document.getElementById('cardBack');
        this.germanWord = document.getElementById('germanWord');
        this.englishTranslation = document.getElementById('englishTranslation');
        this.wordType = document.getElementById('wordType');
        this.example = document.getElementById('example');
        this.currentCardElement = document.getElementById('currentCard');
        this.totalCardsElement = document.getElementById('totalCards');
        this.scoreElement = document.getElementById('score');
        this.progressFill = document.getElementById('progressFill');
        this.flipButton = document.getElementById('flipButton');
        this.answerButtons = document.getElementById('answerButtons');
        this.nextButton = document.getElementById('nextButton');
        this.wrongButton = document.getElementById('wrongButton');
        this.correctButton = document.getElementById('correctButton');
        this.resetButton = document.getElementById('resetButton');
        this.shuffleButton = document.getElementById('shuffleButton');
        this.textInput = document.getElementById('textInput');
        this.submitAnswerButton = document.getElementById('submitAnswerButton');
        this.answerInputContainer = document.getElementById('answerInputContainer');
        this.showAnswerButton = document.getElementById('showAnswerButton');
        // Home screen elements
        this.homeScreen = document.getElementById('homeScreen');
        this.gameContainer = document.getElementById('gameContainer');
        this.guessingWordsBtn = document.getElementById('guessingWordsBtn');
        this.sentenceCompletionBtn = document.getElementById('sentenceCompletionBtn');
        this.testModeBtn = document.getElementById('testModeBtn');
        this.readingModeBtn = document.getElementById('readingModeBtn');
        this.backToHomeBtn = document.getElementById('backToHomeBtn');
        // Enhance home screen styling immediately
        this.enhanceHomeScreen();
        // Admin panel elements
        this.adminPanelButton = document.getElementById('adminPanelButton');
        this.passwordModal = document.getElementById('passwordModal');
        this.adminPassword = document.getElementById('adminPassword');
        this.passwordSubmit = document.getElementById('passwordSubmit');
        this.passwordCancel = document.getElementById('passwordCancel');
        this.adminModal = document.getElementById('adminModal');
        this.closeAdminModal = document.getElementById('closeAdminModal');
        this.fireworksBtn = document.getElementById('fireworksBtn');
        this.adminForceCorrectBtn = document.getElementById('adminForceCorrectBtn');
        this.adminResetScoresBtn = document.getElementById('adminResetScoresBtn');
        this.adminAddWordsBtn = document.getElementById('adminAddWordsBtn');
        this.adminChaosBtn = document.getElementById('adminChaosBtn');
        this.gameLockBtn = document.getElementById('gameLockBtn');
        this.gameUnlockBtn = document.getElementById('gameUnlockBtn');
        this.commandInput = document.getElementById('commandInput');
        this.commandSubmitBtn = document.getElementById('commandSubmitBtn');
        this.broadcastArea = document.getElementById('broadcastArea');
        // Serbian language elements
        this.serbianModeCheckbox = document.getElementById('serbianMode');
        this.serbianOptions = document.getElementById('serbianOptions');
        this.serbianToGermanBtn = document.getElementById('serbianToGermanBtn');
        this.germanToSerbianBtn = document.getElementById('germanToSerbianBtn');
        this.currentSerbianMode = document.getElementById('currentSerbianMode');
        // Grade selection elements
        this.gradeSelectionScreen = document.getElementById('gradeSelectionScreen');
        this.sectionSelectionScreen = document.getElementById('sectionSelectionScreen');
        this.translationModeScreen = document.getElementById('translationModeScreen');
        this.grade5Btn = document.getElementById('grade5Btn');
        this.grade6Btn = document.getElementById('grade6Btn');
        this.grade7Btn = document.getElementById('grade7Btn');
        this.grade8Btn = document.getElementById('grade8Btn');
        this.randomGradeBtn = document.getElementById('randomGradeBtn');
        this.section1Btn = document.getElementById('section1Btn');
        this.section2Btn = document.getElementById('section2Btn');
        this.section3Btn = document.getElementById('section3Btn');
        this.germanToEnglishBtn = document.getElementById('germanToEnglishBtn');
        this.englishToGermanBtn = document.getElementById('englishToGermanBtn');
        this.backToHomeFromGrade = document.getElementById('backToHomeFromGrade');
        this.backToGradeSelection = document.getElementById('backToGradeSelection');
        this.backToSectionSelection = document.getElementById('backToSectionSelection');
    }
    setupEventListeners() {
        // Game navigation
        this.guessingWordsBtn.addEventListener('click', () => this.startGuessingWordsGame());
        this.sentenceCompletionBtn.addEventListener('click', () => this.startSentenceCompletionGame());
        this.testModeBtn.addEventListener('click', () => this.startTestMode());
        this.readingModeBtn.addEventListener('click', () => this.startReadingMode());
        this.backToHomeBtn.addEventListener('click', () => this.showHomeScreen());
        this.submitAnswerButton.addEventListener('click', () => this.submitTextAnswer());
        this.showAnswerButton.addEventListener('click', () => this.showAnswer());
        this.nextButton.addEventListener('click', () => this.nextCard());
        this.resetButton.addEventListener('click', () => this.resetProgress());
        this.shuffleButton.addEventListener('click', () => this.shuffleCards());
        // Text input enter key
        this.textInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.submitTextAnswer();
            }
        });
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            switch (e.key) {
                case 'ArrowRight':
                case 'n':
                    if (this.nextButton.style.display !== 'none') {
                        this.nextCard();
                    }
                    break;
            }
        });
        // Admin panel event listeners
        this.adminPanelButton.addEventListener('click', () => this.showPasswordModal());
        this.passwordSubmit.addEventListener('click', () => this.checkPassword());
        this.passwordCancel.addEventListener('click', () => this.hidePasswordModal());
        this.closeAdminModal.addEventListener('click', () => this.hideAdminModal());
        // Admin abuse buttons
        this.fireworksBtn.addEventListener('click', () => this.startFireworks());
        this.adminForceCorrectBtn.addEventListener('click', () => this.adminForceCorrect());
        this.adminResetScoresBtn.addEventListener('click', () => this.adminResetAllScores());
        this.adminAddWordsBtn.addEventListener('click', () => this.adminAddRandomWords());
        this.adminChaosBtn.addEventListener('click', () => this.adminShuffleEverything());
        // Game lock buttons
        if (this.gameLockBtn && this.gameUnlockBtn) {
            this.gameLockBtn.addEventListener('click', () => this.lockGame());
            this.gameUnlockBtn.addEventListener('click', () => this.unlockGame());
        }
        // Command system
        if (this.commandSubmitBtn) {
            this.commandSubmitBtn.addEventListener('click', () => this.executeCommand());
        }
        if (this.commandInput) {
            this.commandInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.executeCommand();
                }
            });
        }
        // Grade selection event listeners
        this.grade5Btn.addEventListener('click', () => this.selectGrade(5));
        this.grade6Btn.addEventListener('click', () => this.selectGrade(6));
        this.grade7Btn.addEventListener('click', () => this.selectGrade(7));
        this.grade8Btn.addEventListener('click', () => this.selectGrade(8));
        this.randomGradeBtn.addEventListener('click', () => this.selectRandomGrade());
        // Section selection event listeners
        this.section1Btn.addEventListener('click', () => this.selectSection(1));
        this.section2Btn.addEventListener('click', () => this.selectSection(2));
        this.section3Btn.addEventListener('click', () => this.selectSection(3));
        // Translation mode event listeners
        this.germanToEnglishBtn.addEventListener('click', () => this.selectTranslationMode('german-to-english'));
        this.englishToGermanBtn.addEventListener('click', () => this.selectTranslationMode('english-to-german'));
        this.serbianToGermanBtn.addEventListener('click', () => this.selectTranslationMode('serbian-to-german'));
        this.germanToSerbianBtn.addEventListener('click', () => this.selectTranslationMode('german-to-serbian'));
        // Navigation event listeners
        this.backToHomeFromGrade.addEventListener('click', () => this.showHomeScreen());
        this.backToGradeSelection.addEventListener('click', () => this.showGradeSelection());
        this.backToSectionSelection.addEventListener('click', () => this.showSectionSelection());
        // Serbian language admin controls
        if (this.serbianModeCheckbox) {
            this.serbianModeCheckbox.addEventListener('change', () => this.toggleSerbianMode());
        }
    }
    displayCard() {
        // When Serbian mode is enabled, use Serbian words instead of regular words
        let currentWord;
        if (this.serbianModeEnabled && this.serbianWords.length > 0) {
            // Use Serbian words when Serbian mode is enabled
            currentWord = this.serbianWords[this.currentCardIndex % this.serbianWords.length];
        }
        else {
            // Use regular words for standard mode
            currentWord = this.words[this.currentCardIndex];
        }
        if (this.serbianModeEnabled && this.serbianWords.length > 0) {
            // Serbian language mode - use loaded Serbian words
            if (this.currentTranslationMode === 'serbian-to-german') {
                // Show Serbian word, expect German translation
                this.germanWord.textContent = currentWord.serbian; // Show actual Serbian word
                this.englishTranslation.textContent = currentWord.german; // Show German answer on back
                this.wordType.textContent = `(Serbian → German) 🇷🇸➡️🇩🇪`;
                this.textInput.placeholder = 'Type the German translation...';
            }
            else if (this.currentTranslationMode === 'german-to-serbian') {
                // Show German word, expect Serbian translation
                this.germanWord.textContent = currentWord.german; // Show German word
                this.englishTranslation.textContent = currentWord.serbian; // Show actual Serbian answer on back
                this.wordType.textContent = `(German → Serbian) 🇩🇪➡️🇷🇸`;
                this.textInput.placeholder = 'Type the Serbian translation...';
            }
            else {
                // Default behavior for Serbian mode
                this.germanWord.textContent = currentWord.serbian;
                this.englishTranslation.textContent = currentWord.german;
                this.wordType.textContent = `(Serbian Mode)`;
                this.textInput.placeholder = 'Type the German translation...';
            }
        }
        else {
            // Standard German/English mode
            if (this.currentTranslationMode === 'english-to-german') {
                // Show English word, expect German translation
                this.germanWord.textContent = currentWord.english; // Show English word
                this.englishTranslation.textContent = currentWord.german; // Show German answer on back
                this.wordType.textContent = `(English → German)`;
                this.textInput.placeholder = 'Type the German translation...';
            }
            else {
                // Show German word, expect English translation (default behavior)
                let displayGerman = currentWord.german;
                if (currentWord.german.includes('Hund')) {
                    displayGerman = currentWord.german.replace('Hund', 'Dog');
                }
                this.germanWord.textContent = displayGerman;
                this.englishTranslation.textContent = currentWord.english;
                this.wordType.textContent = `(${currentWord.type})`;
                this.textInput.placeholder = 'Type the English translation...';
            }
        }
        this.example.textContent = currentWord.example || '';
        // Clear text input
        this.textInput.value = '';
        // Reset card state - always show input container
        this.isFlipped = false;
        this.flashcard.classList.remove('flipped');
        this.answerInputContainer.style.display = 'flex';
        this.nextButton.style.display = 'none';
        this.showAnswerButton.style.display = 'block';
    }
    showAnswer() {
        // Show the answer by flipping the card
        this.isFlipped = true;
        this.flashcard.classList.add('flipped');
        this.answerInputContainer.style.display = 'none';
        this.showAnswerButton.style.display = 'none';
        this.nextButton.style.display = 'block';
    }
    submitTextAnswer() {
        if (this.currentGameMode === 'sentences') {
            this.submitSentenceAnswer();
        }
        else {
            const userAnswer = this.textInput.value.trim().toLowerCase();
            const currentWord = this.words[this.currentCardIndex];
            let correctAnswer;
            let displayAnswer;
            if (this.currentTranslationMode === 'english-to-german') {
                // In English->German mode, check against German answer
                correctAnswer = currentWord.german.toLowerCase();
                displayAnswer = currentWord.german; // Show German word in feedback
            }
            else {
                // In German->English mode, check against English answer (default)
                correctAnswer = currentWord.english.toLowerCase();
                displayAnswer = currentWord.english; // Show English word in feedback
            }
            // Check if the answer is correct
            const isCorrect = userAnswer === correctAnswer;
            if (isCorrect) {
                this.score++;
                this.showGuessFeedback(true, displayAnswer);
            }
            else {
                this.showGuessFeedback(false, displayAnswer);
            }
            // Show feedback and next button
            this.answerInputContainer.style.display = 'none';
            this.nextButton.style.display = 'block';
            this.updateStats();
        }
    }
    showGuessFeedback(isCorrect, correctAnswer) {
        const feedbackElement = document.createElement('div');
        feedbackElement.className = `guess-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
        if (isCorrect) {
            feedbackElement.innerHTML = `
                <div class="feedback-icon">✅</div>
                <div class="feedback-text">
                    <h3>Correct!</h3>
                    <p>Great job! You guessed it right.</p>
                </div>
            `;
        }
        else {
            feedbackElement.innerHTML = `
                <div class="feedback-icon">❌</div>
                <div class="feedback-text">
                    <h3>Not quite right!</h3>
                    <p>The correct answer is: <strong>${correctAnswer}</strong></p>
                    <p>Keep trying, you'll get it next time!</p>
                </div>
            `;
        }
        // Add styles for feedback
        feedbackElement.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: ${isCorrect ? '#d4edda' : '#f8d7da'};
            border: 2px solid ${isCorrect ? '#c3e6cb' : '#f5c6cb'};
            border-radius: 10px;
            padding: 20px;
            text-align: center;
            z-index: 1000;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
            animation: feedbackPop 0.5s ease-out;
        `;
        document.body.appendChild(feedbackElement);
        // Remove feedback after 3 seconds
        setTimeout(() => {
            if (feedbackElement.parentNode) {
                feedbackElement.parentNode.removeChild(feedbackElement);
            }
        }, 3000);
    }
    answerCard(isCorrect) {
        if (isCorrect) {
            this.score++;
        }
        this.answerButtons.style.display = 'none';
        this.nextButton.style.display = 'block';
        this.updateStats();
    }
    nextCard() {
        if (this.currentGameMode === 'sentences') {
            this.currentCardIndex = (this.currentCardIndex + 1) % this.sentences.length;
            this.displaySentenceCard();
            this.updateSentenceStats();
        }
        else {
            this.currentCardIndex = (this.currentCardIndex + 1) % this.words.length;
            this.displayCard();
            this.updateStats();
            this.updateProgress();
        }
    }
    updateStats() {
        this.currentCardElement.textContent = (this.currentCardIndex + 1).toString();
        this.totalCardsElement.textContent = this.words.length.toString();
        this.scoreElement.textContent = this.score.toString();
    }
    updateProgress() {
        const progress = ((this.currentCardIndex + 1) / this.words.length) * 100;
        this.progressFill.style.width = `${progress}%`;
    }
    resetProgress() {
        this.currentCardIndex = 0;
        this.score = 0;
        this.shuffleCards();
        this.displayCard();
        this.updateStats();
        this.updateProgress();
    }
    shuffleCards() {
        for (let i = this.words.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.words[i], this.words[j]] = [this.words[j], this.words[i]];
        }
        if (this.currentCardIndex >= this.words.length) {
            this.currentCardIndex = 0;
        }
        this.displayCard();
        this.updateStats();
        this.updateProgress();
    }
    // Edit Mode Methods
    toggleEditMode() {
        this.editPanel.style.display = 'flex';
        this.displayWordsList();
        document.body.style.overflow = 'hidden';
    }
    closeEditMode() {
        this.editPanel.style.display = 'none';
        document.body.style.overflow = 'auto';
        this.resetEditForm();
    }
    resetEditForm() {
        this.wordForm.reset();
        this.formTitle.textContent = 'Add New Word';
        this.editWordButton.style.display = 'none';
        this.currentEditIndex = -1;
    }
    handleFormSubmit(e) {
        e.preventDefault();
        const newWord = {
            german: this.germanWordInput.value.trim(),
            english: this.englishWordInput.value.trim(),
            type: this.wordTypeInput.value,
            example: this.exampleInput.value.trim()
        };
        if (this.currentEditIndex === -1) {
            this.words.push(newWord);
        }
        else {
            this.words[this.currentEditIndex] = newWord;
        }
        this.saveWordsToXML();
        this.resetEditForm();
        this.displayWordsList();
        this.updateStats();
    }
    editWord(index) {
        const word = this.words[index];
        this.germanWordInput.value = word.german;
        this.englishWordInput.value = word.english;
        this.wordTypeInput.value = word.type;
        this.exampleInput.value = word.example || '';
        this.formTitle.textContent = 'Edit Word';
        this.editWordButton.style.display = 'inline-block';
        this.currentEditIndex = index;
    }
    cancelEditWord() {
        this.resetEditForm();
    }
    deleteWord(index) {
        if (confirm('Are you sure you want to delete this word?')) {
            this.words.splice(index, 1);
            if (index <= this.currentCardIndex && this.currentCardIndex > 0) {
                this.currentCardIndex--;
            }
            this.saveWordsToXML();
            this.displayWordsList();
            this.updateStats();
            if (this.currentCardIndex < this.words.length) {
                this.displayCard();
            }
            else if (this.words.length > 0) {
                this.currentCardIndex = 0;
                this.displayCard();
            }
        }
    }
    displayWordsList() {
        if (this.words.length === 0) {
            this.wordsListContainer.innerHTML = '<div class="empty-state">No words available. Add some words to get started!</div>';
            return;
        }
        this.wordsListContainer.innerHTML = '';
        this.words.forEach((word, index) => {
            const wordItem = document.createElement('div');
            wordItem.className = 'word-item';
            wordItem.innerHTML = `
                <div class="word-info">
                    <div class="word-german">${this.escapeHtml(word.german)}</div>
                    <div class="word-english">${this.escapeHtml(word.english)}</div>
                    <div class="word-meta">${word.type} ${word.example ? '• ' + word.example : ''}</div>
                </div>
                <div class="word-actions">
                    <button class="btn btn-small btn-edit" onclick="app.editWord(${index})">Edit</button>
                    <button class="btn btn-small btn-delete" onclick="app.deleteWord(${index})">Delete</button>
                </div>
            `;
            this.wordsListContainer.appendChild(wordItem);
        });
    }
    async saveWordsToXML() {
        try {
            let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n<words>\n';
            this.words.forEach(word => {
                xmlContent += '    <word>\n';
                xmlContent += `        <german>${this.escapeXml(word.german)}</german>\n`;
                xmlContent += `        <english>${this.escapeXml(word.english)}</english>\n`;
                xmlContent += `        <type>${this.escapeXml(word.type)}</type>\n`;
                xmlContent += `        <example>${this.escapeXml(word.example || '')}</example>\n`;
                xmlContent += '    </word>\n';
            });
            xmlContent += '</words>';
            localStorage.setItem('germanWords', xmlContent);
            this.downloadXMLFile(xmlContent, 'words.xml');
            console.log('Words saved successfully!');
        }
        catch (error) {
            console.error('Error saving words:', error);
            alert('Error saving words. Please try again.');
        }
    }
    downloadXMLFile(content, filename) {
        const blob = new Blob([content], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    escapeXml(text) {
        return text
            .replace(/&/g, '&')
            .replace(/</g, '<')
            .replace(/>/g, '>')
            .replace(/"/g, '"')
            .replace(/'/g, '&#39;');
    }
    // Fireworks functionality
    createFirework() {
        const firework = document.createElement('div');
        firework.className = 'firework';
        // Random position and color
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#800080'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        firework.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${color};
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            animation: fireworkAnim 2s ease-out forwards;
        `;
        // Random position on screen
        firework.style.left = Math.random() * window.innerWidth + 'px';
        firework.style.top = Math.random() * window.innerHeight + 'px';
        document.body.appendChild(firework);
        // Remove after animation
        setTimeout(() => {
            if (firework.parentNode) {
                firework.parentNode.removeChild(firework);
            }
        }, 2000);
    }
    startFireworks() {
        const fireworkInterval = setInterval(() => {
            for (let i = 0; i < 5; i++) {
                setTimeout(() => this.createFirework(), i * 200);
            }
        }, 500);
        // Stop after 5 seconds
        setTimeout(() => {
            clearInterval(fireworkInterval);
        }, 5000);
    }
    // Admin abuse functions
    adminForceCorrect() {
        this.score += 10;
        this.updateStats();
        alert('Admin abuse: Added 10 points! 🔥');
    }
    adminResetAllScores() {
        this.score = 0;
        this.currentCardIndex = 0;
        this.updateStats();
        this.updateProgress();
        alert('Admin abuse: All scores reset! 💥');
    }
    adminAddRandomWords() {
        const randomWords = [
            { german: "die Katze", english: "the cat", type: "noun", example: "Die Katze schläft." },
            { german: "das Auto", english: "the car", type: "noun", example: "Das Auto ist schnell." },
            { german: "der Baum", english: "the tree", type: "noun", example: "Der Baum ist groß." },
            { german: "die Sonne", english: "the sun", type: "noun", example: "Die Sonne scheint." },
            { german: "das Wasser", english: "the water", type: "noun", example: "Das Wasser ist kalt." }
        ];
        randomWords.forEach(word => this.words.push(word));
        this.updateStats();
        alert('Admin abuse: Added random words! 📚');
    }
    adminShuffleEverything() {
        this.shuffleCards();
        this.adminForceCorrect();
        this.startFireworks();
        alert('Admin abuse: Chaos mode activated! 🎉');
    }
    // Admin panel modal methods
    showPasswordModal() {
        this.passwordModal.style.display = 'flex';
        this.adminPassword.focus();
    }
    hidePasswordModal() {
        this.passwordModal.style.display = 'none';
        this.adminPassword.value = '';
    }
    hideAdminModal() {
        this.adminModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    checkPassword() {
        const password = this.adminPassword.value;
        // Check password
        if (password === this.ADMIN_PASSWORD) {
            this.failedAttempts = 0;
            this.saveLockState();
            this.hidePasswordModal();
            this.showAdminModal();
        }
        else {
            // Show error but don't increment failed attempts or lock out
            document.getElementById('passwordError').style.display = 'block';
            document.getElementById('passwordError').textContent =
                `Wrong password! Please try again.`;
            setTimeout(() => {
                document.getElementById('passwordError').style.display = 'none';
            }, 3000);
        }
    }
    loadLockState() {
        const lockState = localStorage.getItem('adminLockState');
        if (lockState) {
            const state = JSON.parse(lockState);
            this.failedAttempts = state.failedAttempts || 0;
            this.lockoutUntil = state.lockoutUntil ? new Date(state.lockoutUntil).getTime() : null;
            this.isGameLocked = state.isGameLocked || false;
        }
    }
    saveLockState() {
        const state = {
            failedAttempts: this.failedAttempts,
            lockoutUntil: this.lockoutUntil,
            isGameLocked: this.isGameLocked
        };
        localStorage.setItem('adminLockState', JSON.stringify(state));
    }
    isLockedOut() {
        if (!this.lockoutUntil)
            return false;
        return Date.now() < this.lockoutUntil;
    }
    getRemainingLockoutTime() {
        if (!this.lockoutUntil)
            return 0;
        return Math.max(0, this.lockoutUntil - Date.now());
    }
    updateGameLockUI() {
        // Update admin button appearance based on lock status
        if (this.isGameLocked) {
            this.adminPanelButton.innerHTML = '🔒 AP';
            this.adminPanelButton.style.background = 'linear-gradient(135deg, #ff4757 0%, #ff3838 100%)';
            this.adminPanelButton.title = 'Game is LOCKED - Click to access admin panel';
        }
        else {
            this.adminPanelButton.innerHTML = '🔑 AP';
            this.adminPanelButton.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            this.adminPanelButton.title = 'Admin Panel - Click to access';
        }
        // Apply enhanced shiny styling to admin button - ALWAYS VISIBLE
        this.adminPanelButton.style.cssText = `
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            color: white;
            padding: 15px 20px;
            font-size: 14px;
            font-weight: bold;
            border-radius: 50px;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
            text-shadow: 0 1px 2px rgba(0,0,0,0.2);
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1000;
            width: 60px;
            height: 60px;
            display: flex !important;
            align-items: center;
            justify-content: center;
            animation: adminButtonPulse 2s ease-in-out infinite;
        `;
        // Add hover effects
        this.adminPanelButton.addEventListener('mouseenter', () => {
            this.adminPanelButton.style.transform = 'translateY(-2px) scale(1.1)';
            this.adminPanelButton.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
        });
        this.adminPanelButton.addEventListener('mouseleave', () => {
            this.adminPanelButton.style.transform = 'translateY(0) scale(1)';
            this.adminPanelButton.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
        });
        // Complete game lock - hide everything and show lock overlay
        if (this.isGameLocked) {
            this.showGameLockedOverlay();
            this.guessingWordsBtn.disabled = true;
            this.sentenceCompletionBtn.disabled = true;
            this.testModeBtn.disabled = true;
            this.readingModeBtn.disabled = true;
            this.guessingWordsBtn.textContent = '🔒 Game Locked';
            this.sentenceCompletionBtn.textContent = '🔒 Game Locked';
            this.testModeBtn.textContent = '🔒 Test Locked';
            this.readingModeBtn.textContent = '🔒 Reading Locked';
        }
        else {
            this.hideGameLockedOverlay();
            this.guessingWordsBtn.disabled = false;
            this.sentenceCompletionBtn.disabled = false;
            this.testModeBtn.disabled = false;
            this.readingModeBtn.disabled = false;
            this.guessingWordsBtn.textContent = '🇩🇪 Guessing Words';
            this.sentenceCompletionBtn.textContent = '📝 Sentence Completion';
            this.testModeBtn.textContent = '🧪 Test Mode';
            this.readingModeBtn.textContent = '📖 Reading Practice';
        }
    }
    showGameLockedOverlay() {
        // Create full-screen lock overlay
        const lockOverlay = document.createElement('div');
        lockOverlay.id = 'gameLockOverlay';
        lockOverlay.className = 'game-locked-overlay';
        lockOverlay.innerHTML = `
            <div style="text-align: center; color: white;">
                <h2 style="font-size: 3em; margin-bottom: 20px; color: #f44336; text-shadow: 0 0 20px rgba(244, 67, 54, 0.5);">
                    🔒 GAME LOCKED
                </h2>
                <p style="font-size: 1.2em; margin-bottom: 30px; opacity: 0.8;">
                    This game has been locked by the administrator.<br>
                    Access is restricted until further notice.
                </p>
                <div style="font-size: 1em; opacity: 0.6;">
                    Contact the administrator for access information.
                </div>
            </div>
        `;
        // Style the overlay to cover the entire game area
        lockOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.95);
            z-index: 1500;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            color: white;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        `;
        document.body.appendChild(lockOverlay);
    }
    hideGameLockedOverlay() {
        const existingOverlay = document.getElementById('gameLockOverlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }
    }
    showAdminModal() {
        this.adminModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        this.updateLockButtons();
    }
    updateLockButtons() {
        if (this.gameLockBtn && this.gameUnlockBtn) {
            if (this.isGameLocked) {
                this.gameLockBtn.style.display = 'none';
                this.gameUnlockBtn.style.display = 'inline-block';
            }
            else {
                this.gameLockBtn.style.display = 'inline-block';
                this.gameUnlockBtn.style.display = 'none';
            }
        }
    }
    lockGame() {
        this.isGameLocked = true;
        this.saveLockState();
        this.updateGameLockUI();
        this.updateLockButtons();
        alert('🔒 Game has been locked! All users are now blocked from playing.');
    }
    unlockGame() {
        this.isGameLocked = false;
        this.saveLockState();
        this.updateGameLockUI();
        this.updateLockButtons();
        alert('🔓 Game has been unlocked! Users can now play again.');
    }
    // Command System
    executeCommand() {
        if (!this.commandInput)
            return;
        const command = this.commandInput.value.trim();
        if (!command)
            return;
        // Clear input after getting command
        this.commandInput.value = '';
        // Parse and execute command
        if (command.startsWith('/say ')) {
            const message = command.substring(5); // Remove '/say '
            this.showRainbowMessage(message);
        }
        else if (command.startsWith('/announce ')) {
            const announcement = command.substring(10); // Remove '/announce '
            this.broadcastMessage(`🚨 ANNOUNCEMENT: ${announcement}`, true);
        }
        else if (command === '/clear') {
            this.clearBroadcasts();
        }
        else if (command === '/help') {
            this.showCommandHelp();
        }
        else {
            this.showCommandError(`Unknown command: ${command}. Type /help for available commands.`);
        }
    }
    broadcastMessage(message, isAnnouncement = false) {
        if (!this.broadcastArea)
            return;
        const messageElement = document.createElement('div');
        messageElement.className = `broadcast-message ${isAnnouncement ? 'announcement' : 'regular'}`;
        const timestamp = new Date().toLocaleTimeString();
        messageElement.innerHTML = `
            <div class="message-content">
                <span class="message-time">[${timestamp}]</span>
                <span class="message-text">${this.escapeHtml(message)}</span>
            </div>
        `;
        // Add to broadcast area
        this.broadcastArea.appendChild(messageElement);
        // Auto-scroll to bottom
        this.broadcastArea.scrollTop = this.broadcastArea.scrollHeight;
        // Auto-remove after 30 seconds for regular messages, 60 seconds for announcements
        const timeout = isAnnouncement ? 60000 : 30000;
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, timeout);
        // Also show as a temporary overlay for announcements
        if (isAnnouncement) {
            this.showAnnouncementOverlay(message);
        }
    }
    showAnnouncementOverlay(message) {
        const overlay = document.createElement('div');
        overlay.className = 'announcement-overlay';
        overlay.innerHTML = `
            <div class="announcement-content">
                <h2>🚨 Announcement 🚨</h2>
                <p>${this.escapeHtml(message)}</p>
            </div>
        `;
        // Style the overlay
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            z-index: 3000;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            animation: announcementFade 0.5s ease-out;
        `;
        document.body.appendChild(overlay);
        // Remove after 5 seconds
        setTimeout(() => {
            if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
        }, 5000);
    }
    clearBroadcasts() {
        if (!this.broadcastArea)
            return;
        this.broadcastArea.innerHTML = '';
        this.showCommandFeedback('✅ All broadcasts cleared!');
    }
    showCommandHelp() {
        const helpMessage = `
        📖 Available Commands:
        /say <message> - Broadcast a message to all users
        /announce <message> - Make an important announcement (stays longer)
        /clear - Clear all broadcast messages
        /help - Show this help message

        Example: /say Hello everyone! Welcome to German class! 👋
        `;
        this.showCommandFeedback(helpMessage);
    }
    showCommandError(error) {
        this.showCommandFeedback(`❌ ${error}`);
    }
    showCommandFeedback(message) {
        if (!this.commandInput)
            return;
        // Create temporary feedback element
        const feedback = document.createElement('div');
        feedback.className = 'command-feedback';
        feedback.textContent = message;
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 15px;
            border-radius: 10px;
            max-width: 300px;
            z-index: 4000;
            font-size: 0.9em;
            line-height: 1.4;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
            animation: feedbackSlide 0.3s ease-out;
        `;
        document.body.appendChild(feedback);
        // Remove after 4 seconds
        setTimeout(() => {
            if (feedback.parentNode) {
                feedback.parentNode.removeChild(feedback);
            }
        }, 4000);
    }
    showRainbowMessage(message) {
        // Create rainbow message box
        const rainbowBox = document.createElement('div');
        rainbowBox.className = 'rainbow-message-box';
        rainbowBox.innerHTML = `
            <div class="rainbow-message-content">
                <div class="rainbow-text">${this.escapeHtml(message)}</div>
                <div class="rainbow-author">by owner</div>
            </div>
        `;
        // Style the rainbow box
        rainbowBox.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #9400d3);
            background-size: 400% 400%;
            animation: rainbowShift 2s ease-in-out infinite, messageFade 4s ease-out forwards;
            border-radius: 15px;
            padding: 20px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            z-index: 5000;
            text-align: center;
            min-width: 300px;
            border: 3px solid white;
        `;
        document.body.appendChild(rainbowBox);
        // Remove after 4 seconds with fade effect
        setTimeout(() => {
            if (rainbowBox.parentNode) {
                rainbowBox.parentNode.removeChild(rainbowBox);
            }
        }, 4000);
    }
    showWelcomeMessage() {
        // Show a welcome rainbow message when the app loads
        setTimeout(() => {
            this.showRainbowMessage('HIIIII');
        }, 1000); // Show after 1 second delay
    }
    enhanceHomeScreen() {
        // Make the home screen title MUCH bigger, cooler, and shinier
        const homeTitle = document.querySelector('.animated-title');
        const homeSubtitle = document.querySelector('.animated-subtitle');
        if (homeTitle) {
            homeTitle.style.fontSize = '4.5rem';
            homeTitle.style.fontWeight = '900';
            homeTitle.style.textShadow = `
                0 0 10px rgba(255, 215, 0, 0.8),
                0 0 20px rgba(255, 215, 0, 0.6),
                0 0 30px rgba(255, 215, 0, 0.4),
                2px 2px 4px rgba(0, 0, 0, 0.8)
            `;
            homeTitle.style.background = 'linear-gradient(135deg, #FFD700, #FFA500, #FF6B35, #F7931E)';
            homeTitle.style.backgroundSize = '300% 300%';
            homeTitle.style.animation = 'shinyText 3s ease-in-out infinite';
            homeTitle.style.webkitBackgroundClip = 'text';
            homeTitle.style.webkitTextFillColor = 'transparent';
            homeTitle.style.backgroundClip = 'text';
        }
        if (homeSubtitle) {
            homeSubtitle.style.fontSize = '2rem';
            homeSubtitle.style.fontWeight = '600';
            homeSubtitle.style.textShadow = '2px 2px 4px rgba(0, 0, 0, 0.5)';
            homeSubtitle.style.color = '#E0E0E0';
        }
        // DO NOT override game button styles - they are handled by CSS
        // Game buttons are styled by CSS with proper colors
        // Add CSS animations if not already present
        if (!document.querySelector('#shiny-animations')) {
            const style = document.createElement('style');
            style.id = 'shiny-animations';
            style.textContent = `
                @keyframes shinyText {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }

                @keyframes adminButtonPulse {
                    0% { transform: scale(1); box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4); }
                    50% { transform: scale(1.05); box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6); }
                    100% { transform: scale(1); box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4); }
                }
            `;
            document.head.appendChild(style);
        }
    }
    // Lobby and Game Management
    showHomeScreen() {
        this.homeScreen.style.display = 'flex';
        this.gameContainer.style.display = 'none';
        this.resetProgress();
    }
    startGuessingWordsGame() {
        this.showGradeSelection();
    }
    // Grade Selection Methods
    showGradeSelection() {
        this.homeScreen.style.display = 'none';
        this.gradeSelectionScreen.style.display = 'flex';
    }
    selectGrade(grade) {
        this.currentGrade = grade;
        // Add click animation to the selected button
        const buttonId = `grade${grade}Btn`;
        const button = document.getElementById(buttonId);
        if (button) {
            button.classList.add('clicked');
            setTimeout(() => {
                button.classList.remove('clicked');
            }, 600);
        }
        if (grade === 7) {
            this.showSectionSelection();
        }
        else {
            this.showTranslationModeSelection();
        }
    }
    selectRandomGrade() {
        const grades = [5, 6, 7, 8];
        this.currentGrade = grades[Math.floor(Math.random() * grades.length)];
        if (this.currentGrade === 7) {
            this.showSectionSelection();
        }
        else {
            this.showTranslationModeSelection();
        }
    }
    showSectionSelection() {
        this.gradeSelectionScreen.style.display = 'none';
        this.sectionSelectionScreen.style.display = 'flex';
    }
    selectSection(section) {
        this.currentSection = section;
        this.showTranslationModeSelection();
    }
    showTranslationModeSelection() {
        this.sectionSelectionScreen.style.display = 'none';
        this.translationModeScreen.style.display = 'flex';
    }
    selectTranslationMode(mode) {
        this.currentTranslationMode = mode;
        this.loadGradeWords();
        this.startGradeBasedGame();
    }
    loadGradeWords() {
        var _a;
        // Initialize grade-based word collections
        if (Object.keys(this.gradeWords).length === 0) {
            this.initializeGradeWords();
        }
        // Get words for current grade and section
        const gradeSectionWords = ((_a = this.gradeWords[this.currentGrade]) === null || _a === void 0 ? void 0 : _a[this.currentSection]) || [];
        if (gradeSectionWords.length > 0) {
            this.words = [...gradeSectionWords];
        }
        else {
            // Fallback to basic words if no words found for this grade/section
            this.words = [
                { german: "das Haus", english: "the house", type: "noun", example: "Das Haus ist sehr schön." },
                { german: "der Hund", english: "the dog", type: "noun", example: "Der Hund spielt im Garten." }
            ];
        }
    }
    initializeGradeWords() {
        // 7th Grade - Section 1 Words (Travel & Vacation vocabulary)
        this.gradeWords[7] = {
            1: [
                { german: "der Urlaub", english: "the vacation", type: "noun", grade: 7, section: 1 },
                { german: "die Grenze", english: "the border", type: "noun", grade: 7, section: 1 },
                { german: "der See", english: "the lake", type: "noun", grade: 7, section: 1 },
                { german: "besuchen", english: "to visit", type: "verb", grade: 7, section: 1 },
                { german: "das Surfen", english: "the surfing", type: "noun", grade: 7, section: 1 },
                { german: "das Kitesurfen", english: "the kitesurfing", type: "noun", grade: 7, section: 1 },
                { german: "das Schiff", english: "the ship", type: "noun", grade: 7, section: 1 },
                { german: "die Insel", english: "the island", type: "noun", grade: 7, section: 1 },
                { german: "das Waldgebiet", english: "the forest area", type: "noun", grade: 7, section: 1 },
                { german: "wandern", english: "to hike", type: "verb", grade: 7, section: 1 },
                { german: "tauchen", english: "to dive", type: "verb", grade: 7, section: 1 },
                { german: "der Freizeitpark", english: "the amusement park", type: "noun", grade: 7, section: 1 },
                { german: "die Nähe", english: "the vicinity", type: "noun", grade: 7, section: 1 },
                { german: "in der Nähe", english: "nearby", type: "phrase", grade: 7, section: 1 },
                { german: "die Stadt", english: "the city", type: "noun", grade: 7, section: 1 },
                { german: "boomen", english: "to boom", type: "verb", grade: 7, section: 1 },
                { german: "der Bewohner", english: "the inhabitant", type: "noun", grade: 7, section: 1 },
                { german: "der Strand", english: "the beach", type: "noun", grade: 7, section: 1 },
                { german: "der Strandkorb", english: "the beach chair", type: "noun", grade: 7, section: 1 },
                { german: "die Stelle", english: "the place", type: "noun", grade: 7, section: 1 },
                { german: "an der dritten Stelle", english: "in third place", type: "phrase", grade: 7, section: 1 },
                { german: "die Sehenswürdigkeit", english: "the sight", type: "noun", grade: 7, section: 1 },
                { german: "sich befinden", english: "to be located", type: "verb", grade: 7, section: 1 },
                { german: "der Norden", english: "the north", type: "noun", grade: 7, section: 1 },
                { german: "der Süden", english: "the south", type: "noun", grade: 7, section: 1 },
                { german: "der Westen", english: "the west", type: "noun", grade: 7, section: 1 },
                { german: "der Osten", english: "the east", type: "noun", grade: 7, section: 1 },
                { german: "das Meer", english: "the sea", type: "noun", grade: 7, section: 1 },
                { german: "das Gebirge", english: "the mountains", type: "noun", grade: 7, section: 1 },
                { german: "sich freuen", english: "to be happy", type: "verb", grade: 7, section: 1 },
                { german: "begrüßen", english: "to greet", type: "verb", grade: 7, section: 1 },
                { german: "der Bauernhof", english: "the farm", type: "noun", grade: 7, section: 1 },
                { german: "der Urlaubsplan", english: "the vacation plan", type: "noun", grade: 7, section: 1 },
                { german: "das Ferienhaus", english: "the vacation home", type: "noun", grade: 7, section: 1 },
                { german: "der Animateur", english: "the entertainer", type: "noun", grade: 7, section: 1 },
                { german: "der Ausflug", english: "the trip", type: "noun", grade: 7, section: 1 },
                { german: "fliegen", english: "to fly", type: "verb", grade: 7, section: 1 },
                { german: "das Studentenwohnheim", english: "the dormitory", type: "noun", grade: 7, section: 1 },
                { german: "kennenlernen", english: "to get to know", type: "verb", grade: 7, section: 1 },
                { german: "bleiben", english: "to stay", type: "verb", grade: 7, section: 1 },
                { german: "leider", english: "unfortunately", type: "adverb", grade: 7, section: 1 },
                { german: "hassen", english: "to hate", type: "verb", grade: 7, section: 1 },
                { german: "das Wohnmobil", english: "the camper", type: "noun", grade: 7, section: 1 },
                { german: "die Küste", english: "the coast", type: "noun", grade: 7, section: 1 },
                { german: "lustig", english: "funny", type: "adjective", grade: 7, section: 1 },
                { german: "wissen", english: "to know", type: "verb", grade: 7, section: 1 },
                { german: "das Trinkgeld", english: "the tip", type: "noun", grade: 7, section: 1 },
                { german: "reiten", english: "to ride", type: "verb", grade: 7, section: 1 },
                { german: "der Verwandte", english: "the relative", type: "noun", grade: 7, section: 1 },
                { german: "der Fluss", english: "the river", type: "noun", grade: 7, section: 1 },
                { german: "das Wetter", english: "the weather", type: "noun", grade: 7, section: 1 },
                { german: "regnen", english: "to rain", type: "verb", grade: 7, section: 1 },
                { german: "sonnig", english: "sunny", type: "adjective", grade: 7, section: 1 },
                { german: "bewölkt", english: "cloudy", type: "adjective", grade: 7, section: 1 },
                { german: "schneien", english: "to snow", type: "verb", grade: 7, section: 1 },
                { german: "windig", english: "windy", type: "adjective", grade: 7, section: 1 },
                { german: "neblig", english: "foggy", type: "adjective", grade: 7, section: 1 },
                { german: "heiß", english: "hot", type: "adjective", grade: 7, section: 1 },
                { german: "warm", english: "warm", type: "adjective", grade: 7, section: 1 },
                { german: "kühl", english: "cool", type: "adjective", grade: 7, section: 1 },
                { german: "kalt", english: "cold", type: "adjective", grade: 7, section: 1 },
                { german: "der Herbst", english: "the autumn", type: "noun", grade: 7, section: 1 },
                { german: "der Winter", english: "the winter", type: "noun", grade: 7, section: 1 },
                { german: "der Frühling", english: "the spring", type: "noun", grade: 7, section: 1 },
                { german: "der Sommer", english: "the summer", type: "noun", grade: 7, section: 1 }
            ]
        };
        // Add basic words for other grades (simplified for now)
        for (let grade = 5; grade <= 8; grade++) {
            if (!this.gradeWords[grade]) {
                this.gradeWords[grade] = {};
            }
            for (let section = 1; section <= 3; section++) {
                if (!this.gradeWords[grade][section]) {
                    this.gradeWords[grade][section] = [
                        { german: "das Haus", english: "the house", type: "noun", grade: grade, section: section },
                        { german: "der Hund", english: "the dog", type: "noun", grade: grade, section: section }
                    ];
                }
            }
        }
    }
    startGradeBasedGame() {
        this.translationModeScreen.style.display = 'none';
        this.gameContainer.style.display = 'flex';
        // Update game title and description based on mode
        const modeText = this.currentTranslationMode === 'german-to-english' ? 'German → English' : 'English → German';
        const gradeText = this.currentGrade === 0 ? 'Random' : `Grade ${this.currentGrade}`;
        const sectionText = this.currentGrade === 7 ? ` - Section ${this.currentSection}` : '';
        document.getElementById('gameTitle').textContent = `🇩🇪 ${modeText} (${gradeText}${sectionText})`;
        document.getElementById('gameDescription').textContent =
            `Translate ${this.currentTranslationMode === 'german-to-english' ? 'German to English' : 'English to German'} - ${gradeText} Level`;
        // Select only 10 random words instead of all 65
        this.selectRandomWordsForGame();
        this.resetProgress();
    }
    selectRandomWordsForGame() {
        if (this.words.length <= 10) {
            return; // If we have 10 or fewer words, use all of them
        }
        // Shuffle the words array and select first 10
        const shuffled = [...this.words].sort(() => Math.random() - 0.5);
        this.words = shuffled.slice(0, 10);
    }
    displaySentenceCard() {
        if (this.sentences.length === 0)
            return;
        const currentSentence = this.sentences[this.currentCardIndex];
        this.germanWord.textContent = currentSentence.sentence;
        this.englishTranslation.textContent = currentSentence.fullSentence;
        this.wordType.textContent = 'Sentence';
        this.example.textContent = currentSentence.explanation || '';
        // Clear text input
        this.textInput.value = '';
        // Reset card state
        this.isFlipped = false;
        this.flashcard.classList.remove('flipped');
        this.answerInputContainer.style.display = 'flex';
        this.nextButton.style.display = 'none';
        this.showAnswerButton.style.display = 'block';
    }
    updateSentenceStats() {
        this.currentCardElement.textContent = (this.currentCardIndex + 1).toString();
        this.totalCardsElement.textContent = this.sentences.length.toString();
        this.scoreElement.textContent = this.score.toString();
    }
    submitSentenceAnswer() {
        const userAnswer = this.textInput.value.trim().toLowerCase();
        const currentSentence = this.sentences[this.currentCardIndex];
        const correctAnswer = currentSentence.answer.toLowerCase();
        // Check if the answer is correct
        const isCorrect = userAnswer === correctAnswer;
        if (isCorrect) {
            this.score++;
            this.showGuessFeedback(true, correctAnswer);
        }
        else {
            this.showGuessFeedback(false, correctAnswer);
        }
        // Show feedback and next button
        this.answerInputContainer.style.display = 'none';
        this.nextButton.style.display = 'block';
        this.updateSentenceStats();
    }
    startSentenceCompletionGame() {
        this.currentGameMode = 'sentences';
        this.currentCardIndex = 0;
        this.homeScreen.style.display = 'none';
        this.gameContainer.style.display = 'flex';
        document.getElementById('gameTitle').textContent = '📝 Sentence Completion';
        document.getElementById('gameDescription').textContent = 'Fill in the blanks in German sentences';
        this.displaySentenceCard();
        this.updateSentenceStats();
    }
    startTestMode() {
        this.currentGameMode = 'test';
        this.currentCardIndex = 0;
        this.score = 0;
        // Select 10 random words for the test
        this.selectRandomWordsForGame();
        this.homeScreen.style.display = 'none';
        this.gameContainer.style.display = 'flex';
        document.getElementById('gameTitle').textContent = '🧪 Vocabulary Test';
        document.getElementById('gameDescription').textContent = 'Test your knowledge with 10 random words';
        // Show test interface
        this.showTestInterface();
        this.updateStats();
    }
    startReadingMode() {
        this.currentGameMode = 'reading';
        this.homeScreen.style.display = 'none';
        this.gameContainer.style.display = 'flex';
        document.getElementById('gameTitle').textContent = '📖 Reading Practice';
        document.getElementById('gameDescription').textContent = 'Read and learn with 7th grade level German text';
        // Show reading interface
        this.showReadingInterface();
    }
    showTestInterface() {
        // Hide normal flashcard elements
        this.flashcard.style.display = 'none';
        this.answerInputContainer.style.display = 'none';
        // Create test interface
        const testContainer = document.createElement('div');
        testContainer.id = 'testContainer';
        testContainer.className = 'test-container';
        testContainer.innerHTML = `
            <div class="test-header">
                <h2>Vocabulary Test</h2>
                <p>Test your knowledge with these ${this.words.length} words!</p>
            </div>
            <div class="test-words-list" id="testWordsList">
                ${this.words.map((word, index) => `<div class="test-word-item" data-index="${index}">
                        <div class="test-word-german">${word.german}</div>
                        <input type="text" class="test-word-input" placeholder="Type English translation..." data-index="${index}">
                        <div class="test-word-result" id="result-${index}" style="display: none;"></div>
                    </div>`).join('')}
            </div>
            <div class="test-actions">
                <button class="btn btn-primary" id="submitTestBtn">Submit Test</button>
                <button class="btn btn-secondary" id="showTestAnswersBtn">Show Answers</button>
            </div>
            <div class="test-results" id="testResults" style="display: none;">
                <h3>Test Results</h3>
                <div class="test-score" id="testScore"></div>
                <div class="test-words-review" id="testWordsReview"></div>
            </div>
        `;
        // Clear game container and add test interface
        this.gameContainer.innerHTML = '';
        this.gameContainer.appendChild(testContainer);
        // Add event listeners for test
        const submitTestBtn = document.getElementById('submitTestBtn');
        const showAnswersBtn = document.getElementById('showTestAnswersBtn');
        submitTestBtn.addEventListener('click', () => this.submitTest());
        showAnswersBtn.addEventListener('click', () => this.showTestAnswers());
    }
    showReadingInterface() {
        // Hide normal flashcard elements
        this.flashcard.style.display = 'none';
        this.answerInputContainer.style.display = 'none';
        // Create reading interface
        const readingContainer = document.createElement('div');
        readingContainer.id = 'readingContainer';
        readingContainer.className = 'reading-container';
        // Generate reading text using 7th grade level words
        const readingText = this.generateReadingText();
        readingContainer.innerHTML = `
            <div class="reading-header" style="font-size: 28px; margin-bottom: 30px;">
                <h2 style="font-size: 36px; margin-bottom: 15px; color: #333;">German Reading Practice</h2>
                <p style="font-size: 22px; color: #666; margin: 0;">Read this text and practice your German vocabulary!</p>
            </div>
            <div class="reading-text" id="readingText" style="font-size: 26px; line-height: 1.8; margin: 40px 0; padding: 30px; background: #f9f9f9; border-radius: 15px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
                ${readingText}
            </div>
            <div class="reading-actions" style="margin: 40px 0; display: flex; gap: 20px; justify-content: center;">
                <button class="btn btn-primary" id="highlightWordsBtn" style="font-size: 20px; padding: 15px 30px;">Highlight Vocabulary Words</button>
                <button class="btn btn-secondary" id="showTranslationBtn" style="font-size: 20px; padding: 15px 30px;">Show English Translation</button>
                <button class="btn btn-secondary" id="newReadingBtn" style="font-size: 20px; padding: 15px 30px;">Generate New Text</button>
            </div>
            <div class="reading-vocab" id="readingVocab" style="display: none; margin-top: 40px; padding: 30px; background: #fff; border-radius: 15px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
                <h3 style="font-size: 28px; margin-bottom: 25px; color: #333;">Vocabulary Words in This Text</h3>
                <div class="vocab-list" id="vocabList" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 15px;"></div>
            </div>
        `;
        // Clear game container and add reading interface
        this.gameContainer.innerHTML = '';
        this.gameContainer.appendChild(readingContainer);
        // Add event listeners for reading
        const highlightBtn = document.getElementById('highlightWordsBtn');
        const showTranslationBtn = document.getElementById('showTranslationBtn');
        const newReadingBtn = document.getElementById('newReadingBtn');
        highlightBtn.addEventListener('click', () => this.highlightVocabularyWords());
        showTranslationBtn.addEventListener('click', () => this.showReadingTranslation());
        newReadingBtn.addEventListener('click', () => this.showReadingInterface());
    }
    submitTest() {
        let correct = 0;
        const testInputs = document.querySelectorAll('.test-word-input');
        testInputs.forEach((input, index) => {
            const userAnswer = input.value.trim().toLowerCase();
            const word = this.words[index];
            const correctAnswer = this.currentTranslationMode === 'english-to-german'
                ? word.german.toLowerCase()
                : word.english.toLowerCase();
            const resultDiv = document.getElementById(`result-${index}`);
            if (userAnswer === correctAnswer) {
                correct++;
                resultDiv.innerHTML = '✅ Correct!';
                resultDiv.className = 'test-word-result correct';
                input.style.borderColor = '#28a745';
            }
            else {
                resultDiv.innerHTML = `❌ Incorrect - Correct: ${this.currentTranslationMode === 'english-to-german' ? word.german : word.english}`;
                resultDiv.className = 'test-word-result incorrect';
                input.style.borderColor = '#dc3545';
            }
            resultDiv.style.display = 'block';
        });
        this.score = correct;
        // Show results
        const testResults = document.getElementById('testResults');
        const testScore = document.getElementById('testScore');
        const testWordsReview = document.getElementById('testWordsReview');
        testScore.textContent = `You got ${correct} out of ${this.words.length} words correct! (${Math.round((correct / this.words.length) * 100)}%)`;
        // Generate review section
        testWordsReview.innerHTML = this.words.map((word, index) => {
            const input = testInputs[index];
            const wasCorrect = input.style.borderColor === 'rgb(40, 167, 69)'; // #28a745 in RGB
            return `
                <div class="word-review-item ${wasCorrect ? 'correct' : 'incorrect'}">
                    <div class="review-word">${word.german} = ${word.english}</div>
                    <div class="review-answer">Your answer: "${input.value || '(empty)'}"</div>
                </div>
            `;
        }).join('');
        testResults.style.display = 'block';
        // Update overall score display
        this.updateStats();
    }
    showTestAnswers() {
        const testInputs = document.querySelectorAll('.test-word-input');
        testInputs.forEach((input, index) => {
            const word = this.words[index];
            const correctAnswer = this.currentTranslationMode === 'english-to-german' ? word.german : word.english;
            if (!input.value.trim()) {
                input.value = correctAnswer;
                input.style.color = '#6c757d';
                input.style.fontStyle = 'italic';
            }
        });
    }
    generateReadingText() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5;
        // Select 10 random words from 7th grade vocabulary
        const selectedWords = this.words.slice(0, 10);
        // Create a simple reading text using these words
        const textTemplates = [
            `Hallo! Ich heiße Maria und ich bin ${((_a = selectedWords[0]) === null || _a === void 0 ? void 0 : _a.english) || 'happy'} heute. Ich wohne in einer schönen ${((_b = selectedWords[1]) === null || _b === void 0 ? void 0 : _b.english) || 'city'} in Deutschland. Meine Familie und ich machen oft ${((_c = selectedWords[2]) === null || _c === void 0 ? void 0 : _c.english) || 'trips'} zusammen. Letzten Sommer sind wir an die ${((_d = selectedWords[3]) === null || _d === void 0 ? void 0 : _d.english) || 'sea'} gefahren. Das Wetter war sehr ${((_e = selectedWords[4]) === null || _e === void 0 ? void 0 : _e.english) || 'sunny'} und wir haben viel ${((_f = selectedWords[5]) === null || _f === void 0 ? void 0 : _f.english) || 'fun'} gehabt. Wir haben ${((_g = selectedWords[6]) === null || _g === void 0 ? void 0 : _g.english) || 'visited'} viele interessante ${((_h = selectedWords[7]) === null || _h === void 0 ? void 0 : _h.english) || 'places'} und haben ${((_j = selectedWords[8]) === null || _j === void 0 ? void 0 : _j.english) || 'learned'} neue Dinge kennengelernt. Nächstes Jahr wollen wir in die ${((_k = selectedWords[9]) === null || _k === void 0 ? void 0 : _k.english) || 'mountains'} fahren.`,
            `In meiner Schule lernen wir viele interessante Fächer. Deutsch ist mein Lieblingsfach, weil ich gerne ${((_l = selectedWords[0]) === null || _l === void 0 ? void 0 : _l.english) || 'read'} und ${((_m = selectedWords[1]) === null || _m === void 0 ? void 0 : _m.english) || 'write'}. Die ${((_o = selectedWords[2]) === null || _o === void 0 ? void 0 : _o.english) || 'teacher'} ist sehr ${((_p = selectedWords[3]) === null || _p === void 0 ? void 0 : _p.english) || 'friendly'} und hilft uns immer. In der Pause spielen wir auf dem ${((_q = selectedWords[4]) === null || _q === void 0 ? void 0 : _q.english) || 'playground'} oder essen in der ${((_r = selectedWords[5]) === null || _r === void 0 ? void 0 : _r.english) || 'cafeteria'}. Nach der Schule treffe ich mich mit meinen ${((_s = selectedWords[6]) === null || _s === void 0 ? void 0 : _s.english) || 'friends'} und wir machen ${((_t = selectedWords[7]) === null || _t === void 0 ? void 0 : _t.english) || 'homework'} zusammen. Manchmal gehen wir in die ${((_u = selectedWords[8]) === null || _u === void 0 ? void 0 : _u.english) || 'city'} und ${((_v = selectedWords[9]) === null || _v === void 0 ? void 0 : _v.english) || 'visit'} Geschäfte.`,
            `Meine Familie plant einen ${((_w = selectedWords[0]) === null || _w === void 0 ? void 0 : _w.english) || 'trip'} in den ${((_x = selectedWords[1]) === null || _x === void 0 ? void 0 : _x.english) || 'summer'}. Wir wollen an einen ${((_y = selectedWords[2]) === null || _y === void 0 ? void 0 : _y.english) || 'beautiful'} ${((_z = selectedWords[3]) === null || _z === void 0 ? void 0 : _z.english) || 'lake'} fahren. Das ${((_0 = selectedWords[4]) === null || _0 === void 0 ? void 0 : _0.english) || 'weather'} soll sehr ${((_1 = selectedWords[5]) === null || _1 === void 0 ? void 0 : _1.english) || 'warm'} sein. Wir nehmen unser ${((_2 = selectedWords[6]) === null || _2 === void 0 ? void 0 : _2.english) || 'car'} und fahren durch viele ${((_3 = selectedWords[7]) === null || _3 === void 0 ? void 0 : _3.english) || 'cities'}. Unterwegs wollen wir ${((_4 = selectedWords[8]) === null || _4 === void 0 ? void 0 : _4.english) || 'visit'} historische ${((_5 = selectedWords[9]) === null || _5 === void 0 ? void 0 : _5.english) || 'places'}. Ich freue mich schon sehr auf diese Reise!`
        ];
        return textTemplates[Math.floor(Math.random() * textTemplates.length)];
    }
    highlightVocabularyWords() {
        var _a;
        const readingText = document.getElementById('readingText');
        const vocabSection = document.getElementById('readingVocab');
        const vocabList = document.getElementById('vocabList');
        // Get 7th grade words for highlighting
        const grade7Words = ((_a = this.gradeWords[7]) === null || _a === void 0 ? void 0 : _a[1]) || [];
        const selectedWords = grade7Words.slice(0, 8); // Use 8 words for highlighting
        let highlightedText = readingText.textContent || '';
        // Highlight words in the text
        selectedWords.forEach(word => {
            const regex = new RegExp(`\\b${word.german}\\b`, 'gi');
            highlightedText = highlightedText.replace(regex, `<mark class="vocab-highlight" title="${word.english}">${word.german}</mark>`);
        });
        readingText.innerHTML = highlightedText;
        // Show vocabulary list
        vocabList.innerHTML = selectedWords.map(word => `<div class="vocab-item">
                <span class="vocab-german">${word.german}</span>
                <span class="vocab-english">= ${word.english}</span>
            </div>`).join('');
        vocabSection.style.display = 'block';
    }
    showReadingTranslation() {
        const readingText = document.getElementById('readingText');
        const originalText = readingText.textContent || '';
        // Simple translation (in a real app, you'd use a proper translation API)
        const translationDiv = document.createElement('div');
        translationDiv.className = 'reading-translation';
        translationDiv.innerHTML = `
            <h3>English Translation</h3>
            <p>${originalText} (Translation feature - would integrate with translation API in production)</p>
        `;
        readingText.appendChild(translationDiv);
    }
    toggleSerbianMode() {
        this.serbianModeEnabled = this.serbianModeCheckbox.checked;
        // Show/hide Serbian options based on checkbox state
        if (this.serbianModeEnabled) {
            this.serbianOptions.style.display = 'block';
            this.currentSerbianMode.textContent = 'Enabled';
            // Load Serbian words if not already loaded
            this.loadSerbianWords();
        }
        else {
            this.serbianOptions.style.display = 'none';
            this.currentSerbianMode.textContent = 'Disabled';
        }
        // Save Serbian mode state
        localStorage.setItem('serbianModeEnabled', this.serbianModeEnabled.toString());
        console.log(`Serbian mode ${this.serbianModeEnabled ? 'enabled' : 'disabled'}`);
    }
    loadSerbianWords() {
        // Load Serbian words from XML file if available
        fetch('data/words-sr.xml')
            .then(response => response.text())
            .then(xmlText => {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
            const wordElements = xmlDoc.getElementsByTagName('word');
            this.serbianWords = [];
            for (let i = 0; i < wordElements.length; i++) {
                const wordElement = wordElements[i];
                this.serbianWords.push({
                    german: wordElement.getElementsByTagName('german')[0].textContent || '',
                    english: wordElement.getElementsByTagName('english')[0].textContent || '',
                    serbian: wordElement.getElementsByTagName('serbian')[0].textContent || '',
                    type: wordElement.getElementsByTagName('type')[0].textContent || ''
                });
            }
            console.log(`Loaded ${this.serbianWords.length} Serbian words`);
        })
            .catch(error => {
            console.error('Error loading Serbian words:', error);
            // If Serbian XML doesn't exist, use basic words with Serbian translations
            this.serbianWords = [
                { german: "das Haus", english: "the house", serbian: "kuća", type: "noun" },
                { german: "der Hund", english: "the dog", serbian: "pas", type: "noun" }
            ];
        });
    }
    initializeAdminButton() {
        // Make sure admin panel button is visible immediately on page load
        if (this.adminPanelButton) {
            this.adminPanelButton.style.cssText = `
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
                border: none !important;
                color: white !important;
                padding: 15px 20px !important;
                font-size: 14px !important;
                font-weight: bold !important;
                border-radius: 50px !important;
                cursor: pointer !important;
                transition: all 0.3s ease !important;
                box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4) !important;
                text-shadow: 0 1px 2px rgba(0,0,0,0.2) !important;
                position: fixed !important;
                top: 20px !important;
                right: 20px !important;
                z-index: 9999 !important;
                width: 60px !important;
                height: 60px !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                animation: adminButtonPulse 2s ease-in-out infinite !important;
                visibility: visible !important;
                opacity: 1 !important;
            `;
            this.adminPanelButton.innerHTML = '🔑 AP';
            this.adminPanelButton.title = 'Admin Panel - Click to access';
            // Force show the button
            this.adminPanelButton.style.display = 'flex';
            console.log('✅ Admin panel button initialized and visible on home screen');
            console.log('Admin button element:', this.adminPanelButton);
            console.log('Admin button styles:', this.adminPanelButton.style.cssText);
        }
        else {
            console.error('❌ Admin panel button element not found!');
        }
    }
    // Authentication System
    initializeAuthentication() {
        console.log('🔐 Initializing authentication system...');
        try {
            this.signInBtn = document.getElementById('signInBtn');
            this.loginModal = document.getElementById('loginModal');
            this.closeLoginModal = document.getElementById('closeLoginModal');
            this.loginTab = document.getElementById('loginTab');
            this.signupTab = document.getElementById('signupTab');
            this.loginForm = document.getElementById('loginForm');
            this.signupForm = document.getElementById('signupForm');
            this.loginEmail = document.getElementById('loginEmail');
            this.loginPassword = document.getElementById('loginPassword');
            this.signupName = document.getElementById('signupName');
            this.signupEmail = document.getElementById('signupEmail');
            this.signupPassword = document.getElementById('signupPassword');
            this.confirmPassword = document.getElementById('confirmPassword');
            this.rememberMe = document.getElementById('rememberMe');
            this.agreeTerms = document.getElementById('agreeTerms');
            this.loginSubmitBtn = document.getElementById('loginSubmitBtn');
            this.signupSubmitBtn = document.getElementById('signupSubmitBtn');
            this.demoLoginBtn = document.getElementById('demoLoginBtn');
            this.forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
            this.authSection = document.getElementById('authSection');
            this.userDisplayName = document.getElementById('userDisplayName');
            this.userScore = document.getElementById('userScore');
            this.userDiamonds = document.getElementById('userDiamonds');
            this.logoutBtn = document.getElementById('logoutBtn');
            this.welcomeModal = document.getElementById('welcomeModal');
            this.welcomeMessage = document.getElementById('welcomeMessage');
            this.welcomeProgressFill = document.getElementById('welcomeProgressFill');
            console.log('✅ Authentication elements initialized successfully');
            // Check if user is already logged in
            this.checkAutoLogin();
            // Set up authentication event listeners
            this.setupAuthenticationEventListeners();
            console.log('✅ Authentication system ready!');
        }
        catch (error) {
            console.error('❌ Error initializing authentication:', error);
        }
    }
    setupAuthenticationEventListeners() {
        // Sign in button
        this.signInBtn.addEventListener('click', () => this.showLoginModal());
        // Close login modal
        this.closeLoginModal.addEventListener('click', () => this.hideLoginModal());
        // Tab switching
        this.loginTab.addEventListener('click', () => this.switchToLoginTab());
        this.signupTab.addEventListener('click', () => this.switchToSignupTab());
        // Form submissions
        this.loginSubmitBtn.addEventListener('click', () => this.handleLogin());
        this.signupSubmitBtn.addEventListener('click', () => this.handleSignup());
        // Demo login
        this.demoLoginBtn.addEventListener('click', () => this.handleDemoLogin());
        // Logout
        this.logoutBtn.addEventListener('click', () => this.handleLogout());
        // Click outside modal to close
        this.loginModal.addEventListener('click', (e) => {
            if (e.target === this.loginModal) {
                this.hideLoginModal();
            }
        });
        // Enter key for forms
        this.loginEmail.addEventListener('keydown', (e) => {
            if (e.key === 'Enter')
                this.handleLogin();
        });
        this.loginPassword.addEventListener('keydown', (e) => {
            if (e.key === 'Enter')
                this.handleLogin();
        });
        this.signupName.addEventListener('keydown', (e) => {
            if (e.key === 'Enter')
                this.handleSignup();
        });
        this.signupEmail.addEventListener('keydown', (e) => {
            if (e.key === 'Enter')
                this.handleSignup();
        });
        this.signupPassword.addEventListener('keydown', (e) => {
            if (e.key === 'Enter')
                this.handleSignup();
        });
        this.confirmPassword.addEventListener('keydown', (e) => {
            if (e.key === 'Enter')
                this.handleSignup();
        });
    }
    checkAutoLogin() {
        const savedUser = localStorage.getItem('currentUser');
        const rememberMe = localStorage.getItem('rememberMe');
        if (savedUser && rememberMe === 'true') {
            const user = JSON.parse(savedUser);
            this.loginUser(user);
        }
        else {
            this.showGuestView();
        }
    }
    showLoginModal() {
        this.loginModal.style.display = 'flex';
        this.loginEmail.focus();
    }
    hideLoginModal() {
        this.loginModal.style.display = 'none';
        this.clearAuthForms();
    }
    switchToLoginTab() {
        this.loginTab.classList.add('active');
        this.signupTab.classList.remove('active');
        this.loginForm.classList.add('active');
        this.signupForm.classList.remove('active');
        this.loginEmail.focus();
    }
    switchToSignupTab() {
        this.signupTab.classList.add('active');
        this.loginTab.classList.remove('active');
        this.signupForm.classList.add('active');
        this.loginForm.classList.remove('active');
        this.signupName.focus();
    }
    clearAuthForms() {
        this.loginEmail.value = '';
        this.loginPassword.value = '';
        this.signupName.value = '';
        this.signupEmail.value = '';
        this.signupPassword.value = '';
        this.confirmPassword.value = '';
        this.rememberMe.checked = false;
        this.agreeTerms.checked = false;
    }
    handleLogin() {
        const email = this.loginEmail.value.trim();
        const password = this.loginPassword.value;
        if (!email || !password) {
            this.showAuthError('Please fill in all fields');
            return;
        }
        // Get users from localStorage
        const users = this.getUsersFromStorage();
        // Find user by email
        const user = users.find(u => u.email === email);
        if (!user) {
            this.showAuthError('No account found with this email address');
            return;
        }
        // Check password (in a real app, this would be hashed)
        if (user.password !== password) {
            this.showAuthError('Incorrect password');
            return;
        }
        // Login successful
        this.loginUser(user);
        this.hideLoginModal();
        this.showWelcomeBack(user.name);
    }
    handleSignup() {
        const name = this.signupName.value.trim();
        const email = this.signupEmail.value.trim();
        const password = this.signupPassword.value;
        const confirmPass = this.confirmPassword.value;
        // Validation
        if (!name || !email || !password || !confirmPass) {
            this.showAuthError('Please fill in all fields');
            return;
        }
        if (password !== confirmPass) {
            this.showAuthError('Passwords do not match');
            return;
        }
        if (password.length < 6) {
            this.showAuthError('Password must be at least 6 characters long');
            return;
        }
        if (!this.agreeTerms.checked) {
            this.showAuthError('Please agree to the Terms of Service');
            return;
        }
        // Get existing users
        const users = this.getUsersFromStorage();
        // Check if email already exists
        if (users.some(u => u.email === email)) {
            this.showAuthError('An account with this email already exists');
            return;
        }
        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name: name,
            email: email,
            password: password, // In a real app, this would be hashed
            createdAt: new Date().toISOString(),
            progress: {
                totalScore: 0,
                diamonds: 0,
                gamesPlayed: 0,
                bestScore: 0,
                wordsLearned: 0
            }
        };
        // Save user
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        // Login the new user
        this.loginUser(newUser);
        this.hideLoginModal();
        this.showWelcomeBack(name);
    }
    handleDemoLogin() {
        const demoUser = {
            id: 'demo-user',
            name: 'Demo Student',
            email: 'demo@germanapp.com',
            password: 'demo123',
            createdAt: new Date().toISOString(),
            progress: {
                totalScore: 150,
                diamonds: 25,
                gamesPlayed: 8,
                bestScore: 45,
                wordsLearned: 30
            }
        };
        this.loginUser(demoUser);
        this.hideLoginModal();
        this.showWelcomeBack('Demo Student');
    }
    handleLogout() {
        if (confirm('Are you sure you want to log out? Your progress will be saved.')) {
            this.logoutUser();
            this.showGuestView();
        }
    }
    loginUser(user) {
        // Save current user to localStorage
        localStorage.setItem('currentUser', JSON.stringify(user));
        // Update UI
        this.showLoggedInView(user);
        // Save user progress to app state
        this.loadUserProgress(user);
    }
    logoutUser() {
        // Clear current user from localStorage
        localStorage.removeItem('currentUser');
        localStorage.removeItem('rememberMe');
        // Save current progress before logging out
        this.saveCurrentProgress();
    }
    showLoggedInView(user) {
        // Hide sign in button
        this.signInBtn.style.display = 'none';
        // Show user info section
        this.authSection.style.display = 'block';
        this.userDisplayName.textContent = user.name;
        this.userScore.textContent = user.progress.totalScore.toString();
        this.userDiamonds.textContent = user.progress.diamonds.toString();
        // Update game buttons to show logged in state
        this.updateGameButtonsForLoggedInUser();
    }
    showGuestView() {
        // Show sign in button
        this.signInBtn.style.display = 'block';
        // Hide user info section
        this.authSection.style.display = 'none';
        // Update game buttons for guest state
        this.updateGameButtonsForGuest();
    }
    updateGameButtonsForLoggedInUser() {
        // Add logged-in styling to game buttons
        const gameButtons = document.querySelectorAll('.game-btn');
        gameButtons.forEach(button => {
            button.classList.add('logged-in');
        });
    }
    updateGameButtonsForGuest() {
        // Remove logged-in styling from game buttons
        const gameButtons = document.querySelectorAll('.game-btn');
        gameButtons.forEach(button => {
            button.classList.remove('logged-in');
        });
    }
    showWelcomeBack(userName) {
        this.welcomeMessage.textContent = `Welcome back, ${userName}! Loading your progress...`;
        this.welcomeModal.style.display = 'flex';
        // Animate progress bar
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += 10;
            this.welcomeProgressFill.style.width = `${progress}%`;
            if (progress >= 100) {
                clearInterval(progressInterval);
                setTimeout(() => {
                    this.welcomeModal.style.display = 'none';
                    this.welcomeProgressFill.style.width = '0%';
                }, 1000);
            }
        }, 50);
    }
    showAuthError(message) {
        // Create error element if it doesn't exist
        let errorElement = document.getElementById('authError');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.id = 'authError';
            errorElement.className = 'auth-error';
            errorElement.style.cssText = `
                background: #f8d7da;
                color: #721c24;
                border: 1px solid #f5c6cb;
                border-radius: 8px;
                padding: 10px 15px;
                margin: 15px 0;
                font-size: 0.9em;
            `;
            this.loginForm.insertBefore(errorElement, this.loginForm.firstChild);
        }
        errorElement.textContent = message;
        // Remove error after 5 seconds
        setTimeout(() => {
            if (errorElement.parentNode) {
                errorElement.parentNode.removeChild(errorElement);
            }
        }, 5000);
    }
    getUsersFromStorage() {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    }
    loadUserProgress(user) {
        // Load user's game progress
        this.score = user.progress.totalScore;
        this.updateStats();
        // Update diamonds display if function exists
        if (typeof window.updateDiamondDisplay === 'function') {
            window.updateDiamondDisplay();
        }
    }
    saveCurrentProgress() {
        const currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
            const user = JSON.parse(currentUser);
            const users = this.getUsersFromStorage();
            // Find and update user
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
                users[userIndex].progress.totalScore = this.score;
                users[userIndex].progress.gamesPlayed += 1;
                if (this.score > users[userIndex].progress.bestScore) {
                    users[userIndex].progress.bestScore = this.score;
                }
                localStorage.setItem('users', JSON.stringify(users));
            }
        }
    }
}
// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new GermanFlashcardsApp();
});
