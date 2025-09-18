console.log('e-blocks.js script loaded and running');

document.addEventListener('DOMContentLoaded', () => {
    const blocks = document.querySelectorAll('.block');
    const bins = document.querySelectorAll('.bin');
    const scoreDisplay = document.getElementById('score');
    const healthBar = document.getElementById('health');
    let score = 0;
    let health = 100;

    // Audio objects for MP3 sounds
    const correctSound = new Audio('correct.mp3');
    const incorrectSound = new Audio('incorrect.mp3');

    // Fallback beep sounds using Web Audio API
    function beep(frequency, duration) {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.type = 'square';
        oscillator.frequency.value = frequency;
        oscillator.start();

        gainNode.gain.setValueAtTime(1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration / 1000);

        oscillator.stop(audioCtx.currentTime + duration / 1000);
    }

    function playSound(type) {
        if (type === 'correct') {
            correctSound.play().catch(() => {
                beep(880, 150); // A5 note beep fallback
                console.log('Fallback correct beep played');
            });
        } else if (type === 'incorrect') {
            incorrectSound.play().catch(() => {
                beep(220, 300); // A3 note beep fallback
                console.log('Fallback incorrect beep played');
            });
        } else if (type === 'gameover') {
            beep(110, 500); // A2 note beep
            console.log('Fallback gameover beep played');
        }
    }

    // Unlock audio on first user interaction
    function unlockAudio() {
        // Play short beep to unlock audio context
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        oscillator.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
        window.removeEventListener('click', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
    }
    window.addEventListener('click', unlockAudio);
    window.addEventListener('keydown', unlockAudio);

    blocks.forEach(block => {
        block.addEventListener('dragstart', dragStart);
        block.addEventListener('dragend', dragEnd);
    });

    bins.forEach(bin => {
        bin.addEventListener('dragover', dragOver);
        bin.addEventListener('dragenter', dragEnter);
        bin.addEventListener('dragleave', dragLeave);
        bin.addEventListener('drop', drop);
    });

    function dragStart(e) {
        e.dataTransfer.setData('text/plain', e.target.dataset.type);
        e.dataTransfer.setData('text/id', e.target.id);
        e.target.classList.add('dragging');
        e.target.style.opacity = '0.6';
    }

    function dragEnd(e) {
        e.target.classList.remove('dragging');
        e.target.style.opacity = '1';
    }

    function dragOver(e) {
        e.preventDefault();
    }

    function dragEnter(e) {
        e.preventDefault();
        e.target.classList.add('drag-over');
    }

    function dragLeave(e) {
        e.target.classList.remove('drag-over');
    }

    // Update drop() and resetGame() to use showGameOver()
    function drop(e) {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('text/id');
        const draggedElement = document.getElementById(draggedId);
        const binType = e.target.closest('.bin').dataset.type;

        if (!draggedElement) return;

        if (draggedElement.dataset.type === binType) {
            if (draggedElement.parentElement.classList.contains('bin-content')) {
                alert('This block is already placed in a bin.');
                draggedElement.style.display = 'block';
                return;
            }
            score += 10;
            scoreDisplay.textContent = `Score: ${score}`;
            e.target.closest('.bin').querySelector('.bin-content').appendChild(draggedElement);
            draggedElement.style.display = 'block';
            draggedElement.draggable = false;
            playSound('correct');
        } else {
            let currentHealth = parseInt(healthBar.value);
            currentHealth -= 20;
            if (currentHealth <= 0) {
                showGameOver();
                return;
            } else {
                alert('Wrong bin! Try again.');
                healthBar.value = currentHealth;
            }
            draggedElement.style.display = 'block';
            playSound('incorrect');
        }
    }

    function shakeElement(element) {
        element.classList.add('shake');
        setTimeout(() => {
            element.classList.remove('shake');
        }, 500);
    }

    function showGameOver() {
        const gameOverScreen = document.getElementById('game-over');
        const finalScoreDisplay = document.getElementById('final-score');
        finalScoreDisplay.textContent = score;
        gameOverScreen.classList.add('show');
        playSound('gameover');
    }

    window.resetGame = function() {
        score = 0;
        health = 100;
        scoreDisplay.textContent = `<i class="fas fa-star"></i> Score: ${score}`;
        healthBar.value = health;

        const binContents = document.querySelectorAll('.bin-content');
        binContents.forEach(binContent => {
            while (binContent.firstChild) {
                const block = binContent.firstChild;
                block.classList.remove('dropped');
                block.setAttribute('draggable', 'true');
                block.style.opacity = '1';
                document.getElementById('blocks').appendChild(block);
            }
        });

        const gameOverScreen = document.getElementById('game-over');
        gameOverScreen.classList.remove('show');
    };
});
