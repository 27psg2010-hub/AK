// Change this 4-digit PIN to your birthdate passcode
const PASSCODE = "2720";
let enteredPin = "";

const canvas = document.getElementById("flowerCanvas");
const ctx = canvas.getContext("2d");
let width, height;

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Step 1 -> Step 2
function goToPin() {
  triggerMiniBloom(width / 2, height / 2);
  setTimeout(() => {
    document.getElementById("screen1").classList.add("hidden");
    document.getElementById("screen2").classList.remove("hidden");
  }, 350);
}

// Keypad logic
function pressKey(num) {
  if (enteredPin.length >= 4) return;
  enteredPin += num;
  updateDots();

  if (enteredPin.length === 4) {
    if (enteredPin === PASSCODE) {
      setTimeout(launchFullFloralBloom, 200);
    } else {
      const dots = document.getElementById("dotsContainer");
      dots.style.animation = "shake 0.35s";
      setTimeout(() => {
        dots.style.animation = "";
        enteredPin = "";
        updateDots();
      }, 400);
    }
  }
}

function deleteKey() {
  enteredPin = enteredPin.slice(0, -1);
  updateDots();
}

function updateDots() {
  const dots = document.querySelectorAll(".dot");
  dots.forEach((dot, idx) => {
    dot.classList.toggle("filled", idx < enteredPin.length);
  });
}

// Procedural multi-colored flower renderer
const palettes = [
  { petal: "#f472b6", inner: "#fbcfe8", center: "#fde047" }, // Pink
  { petal: "#fb7185", inner: "#fecdd3", center: "#fef08a" }, // Rose
  { petal: "#c084fc", inner: "#e9d5ff", center: "#fde047" }, // Lavender
  { petal: "#60a5fa", inner: "#bfdbfe", center: "#fef08a" }, // Periwinkle Blue
  { petal: "#fb923c", inner: "#fed7aa", center: "#fef08a" }, // Peach/Orange
  { petal: "#facc15", inner: "#fef08a", center: "#f97316" }, // Butter Yellow
  { petal: "#f8fafc", inner: "#fce7f3", center: "#facc15" }  // Cream White
];

function drawFlower(x, y, radius, rotation, palette, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;

  const petals = 8;
  for (let i = 0; i < petals; i++) {
    ctx.rotate((Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.55, radius * 0.35, radius * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.petal;
    ctx.fill();
  }

  for (let i = 0; i < petals; i++) {
    ctx.rotate((Math.PI * 2) / petals + 0.35);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.35, radius * 0.24, radius * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.inner;
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = palette.center;
  ctx.fill();

  ctx.restore();
}

function triggerMiniBloom(cx, cy) {
  let particles = [];
  for (let i = 0; i < 18; i++) {
    const angle = (Math.PI * 2 * i) / 18;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * (2 + Math.random() * 3),
      vy: Math.sin(angle) * (2 + Math.random() * 3),
      r: 12 + Math.random() * 12,
      rot: Math.random() * Math.PI,
      pal: palettes[Math.floor(Math.random() * palettes.length)],
      alpha: 1
    });
  }
  function animateMini() {
    ctx.clearRect(0, 0, width, height);
    let alive = false;
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.03;
      if (p.alpha > 0) {
        alive = true;
        drawFlower(p.x, p.y, p.r, p.rot, p.pal, p.alpha);
      }
    });
    if (alive) requestAnimationFrame(animateMini);
  }
  animateMini();
}

// Dense Full-Screen Floral Bloom Transition
function launchFullFloralBloom() {
  const flowers = [];
  const cols = Math.ceil(width / 42);
  const rows = Math.ceil(height / 42);

  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const jitterX = (Math.random() - 0.5) * 35;
      const jitterY = (Math.random() - 0.5) * 35;
      flowers.push({
        x: c * 42 + jitterX,
        y: r * 42 + jitterY,
        maxR: 28 + Math.random() * 24,
        curR: 0,
        rot: Math.random() * Math.PI * 2,
        pal: palettes[Math.floor(Math.random() * palettes.length)],
        delay: Math.random() * 35
      });
    }
  }

  flowers.sort(() => Math.random() - 0.5);

  let frame = 0;
  let phase = "grow";
  let globalAlpha = 1;

  function animateBloom() {
    ctx.clearRect(0, 0, width, height);
    frame++;

    if (phase === "grow") {
      flowers.forEach(f => {
        if (frame > f.delay && f.curR < f.maxR) {
          f.curR += (f.maxR - f.curR) * 0.16;
        }
        if (f.curR > 0.5) {
          drawFlower(f.x, f.y, f.curR, f.rot, f.pal, 1);
        }
      });

      if (frame === 65) {
        document.getElementById("screen2").classList.add("hidden");
        document.getElementById("screen3").classList.remove("hidden");
        phase = "fade";
      }
      requestAnimationFrame(animateBloom);
    } else if (phase === "fade") {
      globalAlpha -= 0.035;
      flowers.forEach(f => {
        drawFlower(f.x, f.y, f.curR, f.rot, f.pal, Math.max(0, globalAlpha));
      });

      if (globalAlpha > 0) {
        requestAnimationFrame(animateBloom);
      } else {
        ctx.clearRect(0, 0, width, height);
        playLetterSequence();
      }
    }
  }

  animateBloom();
}

// Sequential Message Reveal -> Heart & Arrow -> Balloons -> Final Screen
function playLetterSequence() {
  setTimeout(() => document.getElementById("line1").classList.add("show"), 300);
  setTimeout(() => document.getElementById("line2").classList.add("show"), 1400);
  setTimeout(() => document.getElementById("line3").classList.add("show"), 2800);

  setTimeout(() => {
    document.getElementById("screen3").classList.add("hidden");
    startHeartArrowSequence();
  }, 5200);
}

// Step 3.5: Heart & Arrow Animation
function startHeartArrowSequence() {
  const screenHeart = document.getElementById("screenHeart");
  const arrow = document.getElementById("cupidArrow");
  const heart = document.getElementById("targetHeart");

  screenHeart.classList.remove("hidden");

  setTimeout(() => {
    arrow.classList.add("shoot");
  }, 300);

  setTimeout(() => {
    heart.classList.add("hit");
    triggerMiniBloom(width / 2, height / 2);
  }, 950);

  setTimeout(() => {
    screenHeart.classList.add("hidden");
    startBalloonsSequence();
  }, 2400);
}

// Step 3.8: Interactive Balloons Animation
function startBalloonsSequence() {
  const screenBalloons = document.getElementById("screenBalloons");
  const stage = document.getElementById("balloonsStage");
  const countText = document.getElementById("balloonCountText");

  screenBalloons.classList.remove("hidden");
  stage.innerHTML = "";

  const colors = ["#fb7185", "#f472b6", "#c084fc", "#60a5fa", "#facc15"];
  let poppedCount = 0;

  colors.forEach((color, i) => {
    const b = document.createElement("div");
    b.className = "balloon";
    b.style.background = `radial-gradient(circle at 30% 30%, #ffffff, ${color})`;
    b.style.animationDelay = `${i * 0.3}s`;

    b.onclick = function (e) {
      if (b.classList.contains("popped")) return;
      b.classList.add("popped");
      poppedCount++;

      const rect = b.getBoundingClientRect();
      triggerMiniBloom(rect.left + rect.width / 2, rect.top + rect.height / 2);

      const left = colors.length - poppedCount;
      if (left > 0) {
        countText.textContent = `${left} more to go!`;
      } else {
        countText.textContent = "Yay! Opening your surprise... 🎉";
        setTimeout(() => {
          screenBalloons.classList.add("hidden");
          triggerMiniBloom(width / 2, height / 2);
          setTimeout(() => {
            document.getElementById("screen4").classList.remove("hidden");
          }, 400);
        }, 700);
      }
    };

    stage.appendChild(b);
  });
}