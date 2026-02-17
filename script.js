const box = document.getElementById("omikujiBox");
const stick = document.getElementById("stick");
const usernameInput = document.getElementById("username");

const music = document.getElementById("bgm");
const musicBtn = document.getElementById("musicBtn");
const shakeSound = document.getElementById("shakeSound");

const scroll = document.getElementById("scroll");
const warning = document.getElementById("nameWarning");
const volumeSlider = document.getElementById("volumeSlider");
const horse = document.getElementById("horse");
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

let warningShowing = false;
let shakeCount = 0;
let lastX = 0;
let lastY = 0;
let revealed = false;
let musicPlaying = false;

/* ✅ Responsive Canvas */
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

/* Music */
music.volume = volumeSlider.value;

musicBtn.onclick = () => {
    if (!musicPlaying) {
        music.play();
        musicBtn.textContent = "🔇 MUSIC OFF";
    } else {
        music.pause();
        musicBtn.textContent = "🎵 MUSIC ON";
    }
    musicPlaying = !musicPlaying;
};

volumeSlider.addEventListener("input", () => {
    music.volume = volumeSlider.value;
});

/* Warning */
function showWarning() {
    if (warningShowing) return;
    warningShowing = true;
    warning.classList.remove("hidden");
    usernameInput.focus();

    setTimeout(() => {
        warning.classList.add("hidden");
        warningShowing = false;
    }, 1800);
}

/* Horse movement stays inside viewport */
function moveHorse() {
    const x = Math.random() * (window.innerWidth - 50);
    const y = Math.random() * (window.innerHeight - 50);

    horse.style.transition = "all 1s linear";
    horse.style.left = x + "px";
    horse.style.top = y + "px";
}
setInterval(moveHorse, 1000);

/* Shake detection */
function handleMove(x, y) {
    if (revealed) return;

    if (!usernameInput.value.trim()) {
        showWarning();
        return;
    }

    const dx = Math.abs(x - lastX);
    const dy = Math.abs(y - lastY);

    if (dx > 8 || dy > 8) {
        shakeCount++;
        shakeSound.currentTime = 0;
        shakeSound.play();

        stick.style.transform =
            `rotate(${Math.random() * 40 - 20}deg)`;

        if (shakeCount > 18) {
            revealFortune();
            shakeCount = 0;
        }
    }

    lastX = x;
    lastY = y;
}

/* Mouse */
box.addEventListener("mousedown", e => {
    lastX = e.clientX;
    lastY = e.clientY;

    function moveHandler(e) {
        handleMove(e.clientX, e.clientY);
    }

    document.addEventListener("mousemove", moveHandler);

    document.addEventListener("mouseup", () => {
        document.removeEventListener("mousemove", moveHandler);
    }, { once: true });
});

/* Touch (mobile optimized) */
box.addEventListener("touchstart", e => {
    const t = e.touches[0];
    lastX = t.clientX;
    lastY = t.clientY;
}, { passive: true });

box.addEventListener("touchmove", e => {
    e.preventDefault();
    const t = e.touches[0];
    handleMove(t.clientX, t.clientY);
}, { passive: false });

function revealFortune() {
    revealed = true;

    stick.style.transition = "transform 0.6s ease";
    stick.style.transform = "translateY(-140px) scale(1.3)";

    if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
    }

    setTimeout(showFortune, 700);
}

function showFortune() {
    const randomIndex = Math.floor(Math.random() * fortunes.length);
    const fortune = fortunes[randomIndex];
    const name = usernameInput.value;

    document.getElementById("fortuneTitle").textContent =
        `${name}'s Fortune: ${fortune.title}`;

    document.getElementById("fortuneMessage").textContent =
        `${name}, ${fortune.message}`;

    document.getElementById("love").textContent = fortune.love;
    document.getElementById("career").textContent = fortune.career;
    document.getElementById("health").textContent = fortune.health;
    document.getElementById("item").textContent = fortune.item;
    document.getElementById("direction").textContent = fortune.direction;

    scroll.classList.remove("hidden");

    setTimeout(() => {
        scroll.classList.add("show");
    }, 50);

    createParticles();
}

function createParticles() {
    const particles = [];

    for (let i = 0; i < 80; i++) {
        particles.push({
            x: canvas.width / 2,
            y: canvas.height / 2,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            life: 100
        });
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            ctx.fillStyle = "gold";
            ctx.fillRect(p.x, p.y, 4, 4);
        });

        if (particles.some(p => p.life > 0)) {
            requestAnimationFrame(animate);
        }
    }

    animate();
}
