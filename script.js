// Menu Responsivo
const navSlide = () => {
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links li');

    burger.addEventListener('click', () => {
        nav.classList.toggle('nav-active');

        navLinks.forEach((link, index) => {
            if (link.style.animation) {
                link.style.animation = '';
            } else {
                link.style.animation = `navLinkFade 0.5s ease forwards ${index / 7 + 0.3}s`;
            }
        });
        burger.classList.toggle('toggle');
    });

    // Fechar o menu ao clicar em um link (para rolagem suave)
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('nav-active');
            burger.classList.remove('toggle');
            navLinks.forEach(item => item.style.animation = ''); // Resetar animação
        });
    });
}

// Dicas de Preservação Aleatórias
const tips = [ // Dicas de reciclagem e descarte correto
    "<h3>Reciclagem de Plástico:</h3><br>1. Lave e seque as embalagens (garrafas, potes).<br>2. Amasse para reduzir o volume.<br>3. Descarte em lixeiras de coleta seletiva para plástico.",
    "<h3>Descarte de Lixo Eletrônico:</h3><br>1. Não jogue no lixo comum.<br>2. Procure pontos de coleta específicos em lojas de eletrônicos, cooperativas ou ecopontos da prefeitura.",
    "<h3>Separação de Lixo Orgânico:</h3><br>1. Restos de comida, cascas de frutas e legumes.<br>2. Ideal para compostagem doméstica ou descarte no lixo comum, separado dos recicláveis.",
    "<h3>Reciclagem de Papel:</h3><br>1. Separe papéis limpos e secos (jornais, revistas, caixas).<br>2. Evite papéis engordurados, plastificados ou com adesivos.<br>3. Descarte em lixeiras de coleta seletiva para papel.",
    "<h3>Descarte de Pilhas e Baterias:</h3><br>1. Nunca jogue no lixo comum ou na natureza.<br>2. Leve a coletores específicos encontrados em supermercados, lojas de eletrônicos ou agências bancárias.",
    "<h3>Reciclagem de Vidro:</h3><br>1. Lave garrafas, potes e frascos.<br>2. Remova tampas e rótulos.<br>3. Descarte em lixeiras de coleta seletiva para vidro, com cuidado para não quebrar.",
    "<h3>Descarte de Óleo de Cozinha:</h3><br>1. Armazene o óleo de cozinha usado em garrafas PET.<br>2. Leve a pontos de coleta específicos ou cooperativas de reciclagem. Nunca descarte na pia ou no ralo!",
    "<h3>Descarte de Medicamentos Vencidos:</h3><br>1. Não jogue no lixo comum ou no vaso sanitário.<br>2. Entregue em farmácias que possuem programas de descarte seguro para medicamentos."
];

const tipBtn = document.getElementById('tip-btn');
const tipText = document.getElementById('tip-text');

if (tipBtn) {
    tipBtn.addEventListener('click', () => {
        const randomIndex = Math.floor(Math.random() * tips.length);
        tipText.style.opacity = 0; // Fade out
        setTimeout(() => {
            tipText.innerHTML = tips[randomIndex]; // Use innerHTML to render HTML tags
            tipText.style.opacity = 1; // Fade in
        }, 300); // Match this duration with the CSS transition for a smooth fade
    });
}

// Animação de Scroll Reveal
const animateOnScrollElements = document.querySelectorAll('.animate-on-scroll');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const element = entry.target;
            element.style.animationDelay = element.dataset.animationDelay || '0s';

            // Determinar o tipo de animação com base nas classes
            if (element.classList.contains('slide-left')) {
                element.classList.add('animated');
            } else if (element.classList.contains('slide-right')) {
                element.classList.add('animated');
            } else if (element.classList.contains('fade-in-up')) {
                element.classList.add('animated');
            } else if (element.classList.contains('fade-in')) {
                element.classList.add('animated');
            }
            observer.unobserve(element); // Parar de observar o elemento uma vez que ele foi animado
        }
    });
}, {
    threshold: 0.1, // Disparar quando 10% do elemento estiver visível para animações mais rápidas
    rootMargin: '0px 0px -50px 0px' // Ajustar para disparar quando o elemento estiver a 50px da parte inferior da viewport
});

animateOnScrollElements.forEach(element => observer.observe(element));

// Helper functions for color interpolation
function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return [r, g, b];
}

function interpolateColor(color1, color2, factor) {
    const result = [];
    for (let i = 0; i < 3; i++) {
        result[i] = Math.round(color1[i] + factor * (color2[i] - color1[i]));
    }
    return `rgb(${result[0]}, ${result[1]}, ${result[2]})`;
}

// Lógica do Jogo de Limpeza Ativa
if (document.getElementById('game-container')) {
const gameContainer = document.getElementById('game-container');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const startBtn = document.getElementById('start-game-btn');
const overlay = document.getElementById('game-start-overlay');
const pollutionLevelDisplayEl = document.getElementById('pollution-level-display');

let score = 0;
let timeLeft = 30;
let pollutionLevel = 0; // Will be initialized in startGame
let gameActive = false;
let gameInterval;
let spawnInterval;

const trashTypes = ['🥤', '🛍️', '🍼', '🥫', '📦', '🔋'];
const maxPollution = 200; // Total pollution to be cleaned
const pollutionReductionPerTrash = 10; // How much pollution each trash item reduces
const cleanColorRgb = hexToRgb('#ADD8E6'); // Light Blue
const pollutedColorRgb = hexToRgb('#6B8E23'); // Olive Drab (murky green)

function updatePollutionVisual() {
    // pollutionFactor: 1 (max pollution) to 0 (no pollution)
    const pollutionFactor = pollutionLevel / maxPollution; 
    // Interpolate from polluted color (factor 0) to clean color (factor 1)
    const interpolationFactor = 1 - pollutionFactor; 
    const currentColor = interpolateColor(pollutedColorRgb, cleanColorRgb, interpolationFactor);
    gameContainer.style.backgroundColor = currentColor;
}

function startGame() {
    if (gameActive) return;

    score = 0;
    timeLeft = 30;
    pollutionLevel = maxPollution; // Start with max pollution
    gameActive = true;
    scoreEl.innerText = score;
    timerEl.innerText = timeLeft;
    pollutionLevelDisplayEl.innerText = `${(pollutionLevel / maxPollution * 100).toFixed(0)}%`; // Initial display
    overlay.style.display = 'none';

    updatePollutionVisual(); // Set initial background color

    gameInterval = setInterval(() => {
        timeLeft--;
        timerEl.innerText = timeLeft;
        if (timeLeft <= 0) endGame();
    }, 1000);

    spawnInterval = setInterval(spawnTrash, 800);
}

function cleanupTrash() {
    const items = gameContainer.querySelectorAll('.trash-item');
    items.forEach(item => item.remove());
}

function spawnTrash() {
    if (!gameActive) return;

    const trash = document.createElement('div');
    trash.classList.add('trash-item');
    trash.innerText = trashTypes[Math.floor(Math.random() * trashTypes.length)];

    const x = Math.random() * (gameContainer.clientWidth - 50);
    const y = Math.random() * (gameContainer.clientHeight - 50);

    trash.style.left = `${x}px`;
    trash.style.top = `${y}px`;

    trash.addEventListener('click', () => {
        if (!gameActive) return;
        score += 10;
        scoreEl.innerText = score;
        
        pollutionLevel -= pollutionReductionPerTrash;
        if (pollutionLevel < 0) pollutionLevel = 0; // Ensure it doesn't go below 0
        pollutionLevelDisplayEl.innerText = `${(pollutionLevel / maxPollution * 100).toFixed(0)}%`;
        updatePollutionVisual(); // Update background color

        trash.style.transform = 'scale(0)';
        trash.style.transition = '0.2s';
        setTimeout(() => { // Allow animation to play before removing
            trash.remove();
            if (pollutionLevel <= 0 && gameActive) { // Check for win condition immediately
                endGame();
            }
        }, 200); // Match this with the transition duration
    });

    gameContainer.appendChild(trash);

    setTimeout(() => {
        if (trash.parentElement) trash.remove();
    }, 1500); // Trash disappears faster if not clicked
}

function endGame() {
    gameActive = false;
    clearInterval(gameInterval);
    clearInterval(spawnInterval);
    
    cleanupTrash();

    let finalMessage = "";
    if (pollutionLevel <= 0) {
        finalMessage = `Parabéns! Você limpou as marés do Itaqui-Bacanga!`;
    } else {
        finalMessage = `Fim de jogo! A poluição ainda está alta. Tente novamente!`;
    }

    // Atualiza o overlay para mostrar o resultado sem travar o navegador com alert
    const instructions = overlay.querySelector('p');
    if (instructions) {
        instructions.innerHTML = finalMessage + `<br> <strong>Sua pontuação final: ${score}</strong>`;
    }
    startBtn.innerText = "Jogar Novamente";
    overlay.style.display = 'flex';
}

if (startBtn) {
    startBtn.addEventListener('click', startGame);
}
}

navSlide();