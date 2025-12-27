// Check for the Socket.io client
if (typeof io === 'undefined') {
    console.error('Socket.io client library is not loaded. Please ensure the CDN link is correct.');
}

const socket = io();
let roomId;
let currentPlayer;

// Utility to handle display logic
const roomSetupEl = document.getElementById('room-setup');
const gameEl = document.getElementById('game');
const statusEl = document.getElementById('status');
const roomIdInput = document.getElementById('roomId');
const joinBtn = document.getElementById('joinBtn');
const currentRoomIdEl = document.getElementById('currentRoomId');
const boardEl = document.getElementById('board');


joinBtn.addEventListener('click', () => {
    roomId = roomIdInput.value.trim();
    if (roomId) {
        socket.emit('joinRoom', roomId);
        roomSetupEl.style.display = 'none';
        gameEl.classList.remove('hidden');
        currentRoomIdEl.textContent = roomId;
        statusEl.textContent = 'Waiting for another player...';
    } else {
        statusEl.textContent = 'Please enter a valid Room ID.';
    }
});

// Event Listeners
socket.on('startGame', (room) => {
    renderBoard(room.board);
    statusEl.textContent = `Aapki turn: ${room.currentPlayer}`;
    currentPlayer = room.currentPlayer;
});

socket.on('updateBoard', (room) => {
    renderBoard(room.board);
    // Only update status if the game is still active (not winner/draw)
    if (!room.winner) {
        statusEl.textContent = `Aapki turn: ${room.currentPlayer}`;
    }
    currentPlayer = room.currentPlayer;
});

socket.on('gameOver', (data) => {
    statusEl.textContent = data.winner === 'Draw' ? 'Draw ho gaya!' : `${data.winner} jeeta!`;
    // Disable board interaction
    boardEl.querySelectorAll('.cell').forEach(cell => cell.style.pointerEvents = 'none');
});

socket.on('error', (message) => {
     statusEl.textContent = `Error: ${message}`;
     // Revert to join screen if a critical error occurs (e.g., room full)
     roomSetupEl.style.display = 'block';
     gameEl.classList.add('hidden');
});

function renderBoard(board) {
    boardEl.innerHTML = '';
    board.forEach((cell, index) => {
        const cellEl = document.createElement('div');
        cellEl.className = 'cell';
        cellEl.textContent = cell || '';
        cellEl.addEventListener('click', () => {
            // Check if the cell is empty AND it is this player's turn
            if (!cell && currentPlayer && socket.id) { 
                socket.emit('makeMove', { roomId, index });
            }
        });
        boardEl.appendChild(cellEl);
    });
}