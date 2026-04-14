let currentGame = null;

function showGame(gameType) {
    const overlay = document.getElementById('game-overlay');
    const stage = document.getElementById('game-stage');
    overlay.style.display = 'flex';
    stage.innerHTML = '';

    if (gameType === 'ttt') initTTT(stage);
    if (gameType === 'memory') initMemory(stage);
    if (gameType === 'catch') initCatch(stage);
    if (gameType === 'poke') initPoke(stage);
    if (gameType === 'simon') initSimon(stage);
    if (gameType === 'hangman') initHangman(stage);
    if (gameType === 'stars') initStars(stage);
    if (gameType === 'flappy') initFlappy(stage);
    if (gameType === 'quiz') initQuiz(stage);
}

function closeGame() {
    document.getElementById('game-overlay').style.display = 'none';
    if (currentGameInterval) clearInterval(currentGameInterval);
}

// --- (TTT, Memory, Catch, Poke logic already here...) ---

// --- SIMON DICE ---
function initSimon(stage) {
    stage.innerHTML = '<h2 class="game-title">Simon Dice</h2><div class="simon-grid"></div><p id="simon-status" style="text-align:center; margin-top:1rem;">Nivel: 1</p>';
    const grid = stage.querySelector('.simon-grid');
    const colors = ['#ff4d4d', '#4dff4d', '#4d4dff', '#ffff4d'];
    const buttons = [];
    let sequence = [];
    let playerSequence = [];
    let level = 1;
    let playing = false;

    colors.forEach((color, i) => {
        const btn = document.createElement('div');
        btn.className = 'simon-btn';
        btn.style.backgroundColor = color;
        btn.style.color = color;
        btn.onclick = () => {
            if (!playing) return;
            flashBtn(btn);
            playerSequence.push(i);
            if (playerSequence[playerSequence.length - 1] !== sequence[playerSequence.length - 1]) {
                document.getElementById('simon-status').innerText = '¡Game Over! Nivel alcanzado: ' + level;
                playing = false;
                return;
            }
            if (playerSequence.length === sequence.length) {
                level++;
                document.getElementById('simon-status').innerText = 'Nivel: ' + level;
                playing = false;
                setTimeout(nextRound, 1000);
            }
        };
        grid.appendChild(btn);
        buttons.push(btn);
    });

    function flashBtn(btn) {
        btn.classList.add('active');
        setTimeout(() => btn.classList.remove('active'), 300);
    }

    function nextRound() {
        playerSequence = [];
        sequence.push(Math.floor(Math.random() * 4));
        let i = 0;
        const interval = setInterval(() => {
            flashBtn(buttons[sequence[i]]);
            i++;
            if (i >= sequence.length) {
                clearInterval(interval);
                playing = true;
            }
        }, 600);
    }

    nextRound();
}

// --- AHORCADO ---
function initHangman(stage) {
    const phrases = ["ERES MI PERSONA FAVORITA", "TE QUIERO MUCHISIMO", "NUESTRO DUO DE VALORANT", "PARA SIEMPRE", "UN SOBRE MAS"];
    let phrase = phrases[Math.floor(Math.random() * phrases.length)];
    let guessed = [];
    let lives = 6;

    stage.innerHTML = `
        <h2 class="game-title">Ahorcado de Amor</h2>
        <div class="hangman-word" id="hangman-word"></div>
        <div class="hangman-letters" id="hangman-letters"></div>
        <p id="hangman-status" style="text-align:center; margin-top:1rem;">Vidas: ❤️❤️❤️❤️❤️❤️</p>
    `;

    function updateDisplay() {
        const display = phrase.split('').map(l => (l === ' ' ? ' ' : (guessed.includes(l) ? l : '_'))).join('');
        document.getElementById('hangman-word').innerText = display;
        if (!display.includes('_')) {
            document.getElementById('hangman-status').innerText = '¡Felicidades! Lo has adivinado. 🎉';
            document.getElementById('hangman-letters').innerHTML = '';
        } else if (lives <= 0) {
            document.getElementById('hangman-status').innerText = 'Game Over. La frase era: ' + phrase;
            document.getElementById('hangman-letters').innerHTML = '';
        }
    }

    const lettersDiv = document.getElementById('hangman-letters');
    "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split('').forEach(l => {
        const btn = document.createElement('button');
        btn.className = 'letter-btn';
        btn.innerText = l;
        btn.onclick = () => {
            btn.disabled = true;
            if (phrase.includes(l)) {
                guessed.push(l);
            } else {
                lives--;
                document.getElementById('hangman-status').innerText = 'Vidas: ' + '❤️'.repeat(lives);
            }
            updateDisplay();
        };
        lettersDiv.appendChild(btn);
    });

    updateDisplay();
}

// --- STARS HUNTER ---
function initStars(stage) {
    stage.innerHTML = '<h2 class="game-title">Cazador de Estrellas</h2><div class="star-container"></div><p id="star-score" style="text-align:center; margin-top:1rem;">Puntos: 0 | Tiempo: 30</p>';
    const container = stage.querySelector('.star-container');
    let score = 0;
    let time = 30;

    currentGameInterval = setInterval(() => {
        time--;
        document.getElementById('star-score').innerText = `Puntos: ${score} | Tiempo: ${time}`;
        if (time <= 0) {
            clearInterval(currentGameInterval);
            container.innerHTML = `<h2 style="color:white; text-align:center; padding-top:100px;">¡Tiempo agotado! Puntos: ${score}</h2>`;
        }

        if (Math.random() < 0.3) {
            const star = document.createElement('div');
            star.className = 'game-star';
            star.innerHTML = '⭐';
            star.style.left = Math.random() * 90 + '%';
            star.style.top = Math.random() * 90 + '%';
            star.onclick = () => {
                score++;
                star.remove();
            };
            container.appendChild(star);
            setTimeout(() => star.remove(), 2000);
        }
    }, 1000);
}

// --- FLAPPY HEART ---
function initFlappy(stage) {
    stage.innerHTML = '<h2 class="game-title">Flappy Heart</h2><canvas id="flappy-canvas"></canvas><p style="text-align:center;">Pulsa ESPACIO o CLICK para volar</p>';
    const canvas = document.getElementById('flappy-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = stage.clientWidth;
    canvas.height = 300;

    let heart = { x: 50, y: 150, v: 0, g: 0.5 };
    let pipes = [];
    let frame = 0;
    let score = 0;
    let dead = false;

    function jump() { if (!dead) heart.v = -8; }
    canvas.onclick = jump;
    window.onkeydown = (e) => { if (e.code === 'Space') jump(); };

    currentGameInterval = setInterval(() => {
        if (dead) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        heart.v += heart.g;
        heart.y += heart.v;

        ctx.font = '30px Arial';
        ctx.fillText('❤️', heart.x, heart.y);

        if (frame % 100 === 0) {
            let gap = 100;
            let h = Math.random() * (canvas.height - gap - 40) + 20;
            pipes.push({ x: canvas.width, top: h, bottom: canvas.height - h - gap });
        }

        pipes.forEach((p, i) => {
            p.x -= 3;
            ctx.fillStyle = '#ffb7c5';
            ctx.fillRect(p.x, 0, 40, p.top);
            ctx.fillRect(p.x, canvas.height - p.bottom, 40, p.bottom);

            if (p.x < heart.x + 20 && p.x + 40 > heart.x && (heart.y < p.top || heart.y > canvas.height - p.bottom)) {
                dead = true;
                alert('¡Oops! Puntos: ' + score);
                closeGame();
            }
            if (p.x === 20) score++;
        });

        if (heart.y > canvas.height || heart.y < 0) { dead = true; closeGame(); }
        frame++;
    }, 1000 / 60);
}

// --- LOVE QUIZ ---
function initQuiz(stage) {
    const questions = [
        { q: "¿Cuál fue nuestro primer juego juntos?", o: ["LoL", "Valorant", "Minecraft", "Roblox"], a: 1 },
        { q: "¿En qué ciudad nos vimos por primera vez?", o: ["Jaén", "Madrid", "Granada", "Sevilla"], a: 2 },
        { q: "¿Hasta qué hora nos quedamos hablando la primera vez?", o: ["Las 2 AM", "Las 4 AM", "Las 6 AM", "Las 8 AM"], a: 2 },
        { q: "¿Qué cenamos en el mirador?", o: ["Pizza", "Dürüm", "Burguer", "Sushi"], a: 1 },
        { q: "¿Cuándo es mi cumpleaños?", o: ["12 Diciembre", "9 Abril 2003", "14 Febrero", "20 Mayo"], a: 1 },
        { q: "¿Cuál es mi Pokémon favorito?", o: ["Pikachu", "Charizard", "Cinderace", "Sylveon"], a: 2 },
        { q: "¿Cuál es mi comida favorita?", o: ["Pizza", "Sushi", "Arroz a la cubana", "Pasta"], a: 2 },
        { q: "¿Mi bebida favorita?", o: ["Coca-Cola", "Nestea", "Agua", "Fanta"], a: 1 },
        { q: "¿Mi color favorito?", o: ["Azul", "Rojo", "Verde", "Rosa"], a: 2 },
        { q: "¿Mi agente favorito de Valorant?", o: ["Sage", "Jett", "Reyna", "Clove"], a: 2 },
        { q: "¿Mi juego favorito?", o: ["LoL", "Minecraft", "Valorant", "CS:GO"], a: 2 },
        { q: "¿El juego modo historia que más me gusta?", o: ["The Last of Us", "GTA", "God of War", "Spiderman"], a: 0 }
    ];
    let currentQ = 0;
    let score = 0;

    function render() {
        if (currentQ >= questions.length) {
            stage.innerHTML = `<h2 class="game-title">Resultado</h2><p style="text-align:center; font-size:1.5rem;">¡Has acertado ${score} de ${questions.length}! ❤️</p>`;
            return;
        }
        const q = questions[currentQ];
        stage.innerHTML = `
            <h2 class="game-title">Love Quiz</h2>
            <p style="margin-bottom:1.5rem; text-align:center; font-size:1.2rem;">${q.q}</p>
            <div id="quiz-options"></div>
        `;
        const optDiv = document.getElementById('quiz-options');
        q.o.forEach((opt, i) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option';
            btn.innerText = opt;
            btn.onclick = () => {
                if (i === q.a) score++;
                currentQ++;
                render();
            };
            optDiv.appendChild(btn);
        });
    }
    render();
}

// --- TRES EN RAYA ---
function initTTT(stage) {
    stage.innerHTML = '<h2 class="game-title">Tres en Raya</h2><div class="ttt-grid"></div><p id="ttt-status" style="text-align:center; margin-top:1rem;"></p>';
    const grid = stage.querySelector('.ttt-grid');
    let board = ['', '', '', '', '', '', '', '', ''];
    let userTurn = true;

    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.className = 'ttt-cell';
        cell.dataset.index = i;
        cell.onclick = () => {
            if (userTurn && board[i] === '') {
                makeMove(i, '❤️');
                if (!checkWinner()) {
                    userTurn = false;
                    setTimeout(aiMove, 500);
                }
            }
        };
        grid.appendChild(cell);
    }

    function makeMove(index, symbol) {
        board[index] = symbol;
        grid.children[index].innerText = symbol;
    }

    function aiMove() {
        let empty = board.flatMap((v, i) => v === '' ? i : []);
        if (empty.length > 0) {
            let move = empty[Math.floor(Math.random() * empty.length)];
            makeMove(move, '💙');
            checkWinner();
            userTurn = true;
        }
    }

    function checkWinner() {
        const wins = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
        for (let w of wins) {
            if (board[w[0]] && board[w[0]] === board[w[1]] && board[w[0]] === board[w[2]]) {
                document.getElementById('ttt-status').innerText = board[w[0]] === '❤️' ? '¡Has ganado! 🎉' : 'Ha ganado la CPU 🤖';
                userTurn = false;
                return true;
            }
        }
        if (!board.includes('')) {
            document.getElementById('ttt-status').innerText = '¡Empate! 🤝';
            return true;
        }
        return false;
    }
}

// --- MEMORIA ---
function initMemory(stage) {
    stage.innerHTML = '<h2 class="game-title">Memoria</h2><div class="memory-grid"></div>';
    const grid = stage.querySelector('.memory-grid');
    const icons = ['🌸', '💖', '🎮', '⚡', '📸', '💎', '🔥', '✨'];
    let cards = [...icons, ...icons].sort(() => Math.random() - 0.5);
    let flipped = [];
    let matched = 0;

    cards.forEach((icon, i) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.icon = icon;
        card.onclick = () => {
            if (flipped.length < 2 && !card.classList.contains('flipped')) {
                card.classList.add('flipped');
                card.innerText = icon;
                flipped.push(card);
                if (flipped.length === 2) {
                    if (flipped[0].dataset.icon === flipped[1].dataset.icon) {
                        matched++;
                        flipped = [];
                        if (matched === icons.length) alert('¡Felicidades! Has completado el juego.');
                    } else {
                        setTimeout(() => {
                            flipped.forEach(c => {
                                c.classList.remove('flipped');
                                c.innerText = '';
                            });
                            flipped = [];
                        }, 1000);
                    }
                }
            }
        };
        grid.appendChild(card);
    });
}

// --- CATCH HEARTS ---
let currentGameInterval = null;
function initCatch(stage) {
    stage.innerHTML = '<h2 class="game-title">Lluvia de Amor</h2><canvas id="catch-canvas"></canvas><p id="catch-score" style="text-align:center;">Puntos: 0</p>';
    const canvas = document.getElementById('catch-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = stage.clientWidth;
    canvas.height = 300;

    let score = 0;
    let basket = { x: canvas.width / 2 - 25, y: canvas.height - 40, w: 50, h: 20 };
    let hearts = [];

    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' && basket.x > 0) basket.x -= 20;
        if (e.key === 'ArrowRight' && basket.x < canvas.width - basket.w) basket.x += 20;
    });

    currentGameInterval = setInterval(() => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Basket
        ctx.fillStyle = '#ffb7c5';
        ctx.fillRect(basket.x, basket.y, basket.w, basket.h);

        // Hearts
        if (Math.random() < 0.05) hearts.push({ x: Math.random() * (canvas.width - 20), y: 0 });

        hearts.forEach((h, i) => {
            h.y += 3;
            ctx.font = '20px Arial';
            ctx.fillText('❤️', h.x, h.y);

            if (h.y > basket.y && h.x > basket.x && h.x < basket.x + basket.w) {
                score++;
                document.getElementById('catch-score').innerText = 'Puntos: ' + score;
                hearts.splice(i, 1);
            } else if (h.y > canvas.height) {
                hearts.splice(i, 1);
            }
        });
    }, 1000 / 60);
}

// --- POKE GUESS ---
function initPoke(stage) {
    const pokeList = [
        { name: 'Pikachu', img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png' },
        { name: 'Gardevoir', img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/282.png' },
        { name: 'Sylveon', img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/700.png' },
        { name: 'Charizard', img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png' }
    ];
    let current = pokeList[Math.floor(Math.random() * pokeList.length)];

    stage.innerHTML = `
        <h2 class="game-title">¿Quién es este Pokémon?</h2>
        <img src="${current.img}" class="poke-silhouette" id="poke-img">
        <div style="text-align:center; margin-top:2rem;">
            <input type="text" id="poke-guess" placeholder="Nombre..." style="padding:0.5rem; border-radius:10px;">
            <button onclick="checkPoke('${current.name}')" class="play-btn">Adivinar</button>
            <p id="poke-result" style="margin-top:1rem;"></p>
        </div>
    `;
}

function checkPoke(correct) {
    const guess = document.getElementById('poke-guess').value.trim();
    const result = document.getElementById('poke-result');
    const img = document.getElementById('poke-img');

    if (guess.toLowerCase() === correct.toLowerCase()) {
        result.innerHTML = '¡Correcto! Es ' + correct + ' 🎉';
        img.classList.add('revealed');
    } else {
        result.innerText = '¡Casi! Inténtalo de nuevo.';
    }
}
