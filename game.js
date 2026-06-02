document.addEventListener('DOMContentLoaded', () => {
    const BOARD_WIDTH = 10;
    const BOARD_HEIGHT = 10;
    const ZOMBIE_COUNT = 10;

    const boardElement = document.getElementById('game-board');
    const zombiesLeftElement = document.getElementById('zombies-left');
    const timerElement = document.getElementById('timer');
    const restartButton = document.getElementById('restart-button');
    const gameOverMessageElement = document.getElementById('game-over-message');
    const messageTextElement = document.getElementById('message-text');

    let board = [];
    let isGameOver = false;
    let isFirstClick = true;
    let flagsPlaced = 0;
    let timerInterval;
    let seconds = 0;

    function initGame() {
        isGameOver = false;
        isFirstClick = true;
        flagsPlaced = 0;
        seconds = 0;
        board = [];
        boardElement.innerHTML = '';
        gameOverMessageElement.classList.add('hidden');
        zombiesLeftElement.textContent = ZOMBIE_COUNT;
        timerElement.textContent = '0';
        clearInterval(timerInterval);

        for (let y = 0; y < BOARD_HEIGHT; y++) {
            const row = [];
            for (let x = 0; x < BOARD_WIDTH; x++) {
                const cell = {
                    isZombie: false,
                    isRevealed: false,
                    isFlagged: false,
                    adjacentZombies: 0,
                    x,
                    y,
                    element: createCellElement(x, y)
                };
                row.push(cell);
                boardElement.appendChild(cell.element);
            }
            board.push(row);
        }
    }

    function createCellElement(x, y) {
        const element = document.createElement('div');
        element.classList.add('cell', 'closed');
        element.dataset.x = x;
        element.dataset.y = y;

        element.addEventListener('click', () => handleCellClick(x, y));
        element.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            handleRightClick(x, y);
        });

        return element;
    }

    function placeZombies(firstClickX, firstClickY) {
        let zombiesToPlace = ZOMBIE_COUNT;
        while (zombiesToPlace > 0) {
            const x = Math.floor(Math.random() * BOARD_WIDTH);
            const y = Math.floor(Math.random() * BOARD_HEIGHT);

            if (!board[y][x].isZombie && !(x === firstClickX && y === firstClickY)) {
                board[y][x].isZombie = true;
                zombiesToPlace--;
            }
        }

        calculateAdjacentZombies();
    }

    function calculateAdjacentZombies() {
        for (let y = 0; y < BOARD_HEIGHT; y++) {
            for (let x = 0; x < BOARD_WIDTH; x++) {
                if (board[y][x].isZombie) continue;
                let count = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        if (dx === 0 && dy === 0) continue;
                        const nx = x + dx;
                        const ny = y + dy;
                        if (nx >= 0 && nx < BOARD_WIDTH && ny >= 0 && ny < BOARD_HEIGHT && board[ny][nx].isZombie) {
                            count++;
                        }
                    }
                }
                board[y][x].adjacentZombies = count;
            }
        }
    }

    function handleCellClick(x, y) {
        if (isGameOver) return;

        const cell = board[y][x];
        if (cell.isFlagged || cell.isRevealed) return;

        if (isFirstClick) {
            isFirstClick = false;
            placeZombies(x, y);
            startTimer();
        }

        if (cell.isZombie) {
            gameOver(false);
            return;
        }

        revealCell(x, y);
        checkWinCondition();
    }

    function handleRightClick(x, y) {
        if (isGameOver) return;
        const cell = board[y][x];
        if (cell.isRevealed) return;

        cell.isFlagged = !cell.isFlagged;
        if (cell.isFlagged) {
            cell.element.textContent = '🌱';
            flagsPlaced++;
        } else {
            cell.element.textContent = '';
            flagsPlaced--;
        }
        zombiesLeftElement.textContent = ZOMBIE_COUNT - flagsPlaced;
    }

    function revealCell(x, y) {
        const cell = board[y][x];
        if (cell.isRevealed || cell.isFlagged) return;

        cell.isRevealed = true;
        cell.element.classList.remove('closed');
        cell.element.classList.add('open');

        if (cell.adjacentZombies > 0) {
            cell.element.textContent = cell.adjacentZombies;
            cell.element.dataset.number = cell.adjacentZombies;
        } else {
            // Flood fill for empty cells
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    if (dx === 0 && dy === 0) continue;
                    const nx = x + dx;
                    const ny = y + dy;
                    if (nx >= 0 && nx < BOARD_WIDTH && ny >= 0 && ny < BOARD_HEIGHT) {
                        revealCell(nx, ny);
                    }
                }
            }
        }
    }

    function checkWinCondition() {
        let revealedCount = 0;
        for (let y = 0; y < BOARD_HEIGHT; y++) {
            for (let x = 0; x < BOARD_WIDTH; x++) {
                if (board[y][x].isRevealed) {
                    revealedCount++;
                }
            }
        }

        if (revealedCount === BOARD_WIDTH * BOARD_HEIGHT - ZOMBIE_COUNT) {
            gameOver(true);
        }
    }

    function gameOver(isWin) {
        isGameOver = true;
        clearInterval(timerInterval);

        for (let y = 0; y < BOARD_HEIGHT; y++) {
            for (let x = 0; x < BOARD_WIDTH; x++) {
                const cell = board[y][x];
                if (cell.isZombie) {
                    cell.element.classList.remove('closed');
                    if (!isWin) {
                        cell.element.classList.add('zombie');
                        cell.element.textContent = '🧟';
                    }
                }
            }
        }

        gameOverMessageElement.classList.remove('hidden');
        if (isWin) {
            messageTextElement.textContent = 'You survived!';
        } else {
            messageTextElement.textContent = 'The zombies got you!';
        }
    }

    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            seconds++;
            timerElement.textContent = seconds;
        }, 1000);
    }

    restartButton.addEventListener('click', initGame);

    initGame();
});