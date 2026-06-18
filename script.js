document.addEventListener('DOMContentLoaded', () => {
    const cardGrid = document.getElementById('card-grid');
    const playerHealthBar = document.getElementById('player-health-bar');
    const playerHealthText = document.getElementById('player-health-text');
    const enemyHealthBar = document.getElementById('enemy-health-bar');
    const enemyHealthText = document.getElementById('enemy-health-text');
    const levelText = document.getElementById('level-text');
    const statusMessage = document.getElementById('status-message');
    const enemyName = document.getElementById('enemy-name');
    
    const overlay = document.getElementById('overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalBtn = document.getElementById('modal-btn');

    // Game State
    let level = 1;
    let playerMaxHealth = 100;
    let playerHealth = 100;
    
    let enemyMaxHealth = 50;
    let enemyHealth = 50;
    let enemyDamage = 10;
    
    const enemyNames = ["Goblin", "Orc", "Skeleton", "Dark Mage", "Dragon"];

    let cards = [];
    let flippedCards = [];
    let lockBoard = false;
    let matchedPairs = 0;
    let totalPairs = 0;

    const cardTypes = [
        { type: 'attack', icon: '⚔️', color: 'var(--attack-color)' },
        { type: 'heal', icon: '💖', color: 'var(--heal-color)' },
        { type: 'defend', icon: '🛡️', color: 'var(--defend-color)' }
    ];

    function initLevel() {
        // Setup stats based on level
        enemyMaxHealth = 40 + (level * 10);
        enemyHealth = enemyMaxHealth;
        enemyDamage = 5 + (level * 5);
        enemyName.textContent = enemyNames[Math.min(level - 1, enemyNames.length - 1)];
        levelText.textContent = `Level ${level}`;
        
        updateHealthBars();
        statusMessage.textContent = "Match cards to attack or heal!";
        
        // Generate Cards
        generateCards();
    }

    function updateHealthBars() {
        const pPercent = Math.max(0, (playerHealth / playerMaxHealth) * 100);
        playerHealthBar.style.width = `${pPercent}%`;
        playerHealthText.textContent = `${playerHealth}/${playerMaxHealth}`;

        const ePercent = Math.max(0, (enemyHealth / enemyMaxHealth) * 100);
        enemyHealthBar.style.width = `${ePercent}%`;
        enemyHealthText.textContent = `${enemyHealth}/${enemyMaxHealth}`;
    }

    function generateCards() {
        cardGrid.innerHTML = '';
        cards = [];
        flippedCards = [];
        lockBoard = false;
        matchedPairs = 0;

        // Base pairs: 4 attack, 2 heal, 2 defend (8 pairs total = 16 cards)
        let pairsNeeded = 8;
        totalPairs = pairsNeeded;
        
        let deck = [];
        for(let i=0; i<4; i++) deck.push(cardTypes[0]); // 4 Attack pairs
        for(let i=0; i<2; i++) deck.push(cardTypes[1]); // 2 Heal pairs
        for(let i=0; i<2; i++) deck.push(cardTypes[2]); // 2 Defend pairs

        // Create card objects
        deck.forEach(card => {
            cards.push({ ...card, id: Math.random() });
            cards.push({ ...card, id: Math.random() });
        });

        // Shuffle
        cards.sort(() => 0.5 - Math.random());

        // Render
        cards.forEach((card, index) => {
            const cardEl = document.createElement('div');
            cardEl.classList.add('card');
            cardEl.dataset.type = card.type;
            cardEl.dataset.index = index;
            
            cardEl.innerHTML = `
                <div class="card-face card-back"></div>
                <div class="card-face card-front" data-type="${card.type}">
                    ${card.icon}
                </div>
            `;
            
            cardEl.addEventListener('click', flipCard);
            cardGrid.appendChild(cardEl);
        });
    }

    function flipCard() {
        if (lockBoard) return;
        if (this === flippedCards[0]) return;
        if (this.classList.contains('matched')) return;

        this.classList.add('flipped');
        flippedCards.push(this);

        if (flippedCards.length === 2) {
            checkForMatch();
        }
    }

    function checkForMatch() {
        lockBoard = true;

        const card1 = flippedCards[0];
        const card2 = flippedCards[1];
        const type1 = card1.dataset.type;
        const type2 = card2.dataset.type;

        if (type1 === type2) {
            handleMatch(type1);
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            resetBoard();
            
            if (matchedPairs === totalPairs && enemyHealth > 0) {
                // Board cleared but enemy alive? Reshuffle or deal massive damage.
                // For simplicity, just damage enemy.
                enemyTakesDamage(20);
                setTimeout(() => {
                    if(enemyHealth > 0) {
                        statusMessage.textContent = "Board cleared! Redrawing cards...";
                        generateCards();
                    }
                }, 1000);
            }
        } else {
            handleMismatch();
            setTimeout(() => {
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                resetBoard();
            }, 1000);
        }
    }

    function handleMatch(type) {
        if (type === 'attack') {
            const damage = 20;
            statusMessage.textContent = `Attack matched! Dealt ${damage} damage.`;
            statusMessage.style.color = 'var(--attack-color)';
            enemyTakesDamage(damage);
        } else if (type === 'heal') {
            const heal = 20;
            statusMessage.textContent = `Heal matched! Recovered ${heal} HP.`;
            statusMessage.style.color = 'var(--heal-color)';
            playerTakesHealing(heal);
        } else if (type === 'defend') {
            const damage = 10;
            const heal = 10;
            statusMessage.textContent = `Defend matched! Dealt ${damage} dmg and healed ${heal}.`;
            statusMessage.style.color = 'var(--defend-color)';
            enemyTakesDamage(damage);
            playerTakesHealing(heal);
        }
    }

    function handleMismatch() {
        statusMessage.textContent = `Mismatch! Enemy attacks for ${enemyDamage} damage.`;
        statusMessage.style.color = 'var(--health-color)';
        
        // Shake screen
        document.body.classList.add('shake');
        setTimeout(() => document.body.classList.remove('shake'), 400);

        playerTakesDamage(enemyDamage);
    }

    function enemyTakesDamage(amount) {
        enemyHealth -= amount;
        if (enemyHealth <= 0) {
            enemyHealth = 0;
            updateHealthBars();
            setTimeout(winLevel, 500);
        } else {
            updateHealthBars();
        }
    }

    function playerTakesDamage(amount) {
        playerHealth -= amount;
        if (playerHealth <= 0) {
            playerHealth = 0;
            updateHealthBars();
            setTimeout(loseGame, 500);
        } else {
            updateHealthBars();
        }
    }

    function playerTakesHealing(amount) {
        playerHealth = Math.min(playerMaxHealth, playerHealth + amount);
        updateHealthBars();
    }

    function resetBoard() {
        flippedCards = [];
        lockBoard = false;
        setTimeout(() => {
            statusMessage.style.color = '#cbd5e1';
            if (enemyHealth > 0 && playerHealth > 0) {
                 statusMessage.textContent = "Match cards to attack or heal!";
            }
        }, 1500);
    }

    function winLevel() {
        overlay.classList.remove('hidden');
        modalTitle.textContent = "Victory!";
        modalTitle.style.background = "linear-gradient(to right, #10b981, #3b82f6)";
        modalTitle.style.webkitBackgroundClip = "text";
        modalDesc.textContent = `You defeated the ${enemyName.textContent}!`;
        modalBtn.textContent = "Next Level";
        modalBtn.onclick = () => {
            level++;
            overlay.classList.add('hidden');
            initLevel();
        };
    }

    function loseGame() {
        overlay.classList.remove('hidden');
        modalTitle.textContent = "Defeat...";
        modalTitle.style.background = "linear-gradient(to right, #dc2626, #ef4444)";
        modalTitle.style.webkitBackgroundClip = "text";
        modalDesc.textContent = `You were slain by the ${enemyName.textContent}.`;
        modalBtn.textContent = "Try Again";
        modalBtn.onclick = () => {
            level = 1;
            playerHealth = playerMaxHealth;
            overlay.classList.add('hidden');
            initLevel();
        };
    }

    // Start game
    initLevel();
});
