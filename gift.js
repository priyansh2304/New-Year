/* =========================================
   1. EMOTION WORDS (SHOWN BLURRED HERE)
========================================= */
const EMOTION_WORDS = [
  "Laughter",
  "Comfort",
  "Chaos",
  "Trust",
  "Growth",
  "Forever"
];

/* =========================================
   2. DOM REFERENCES
========================================= */
const stage = document.getElementById("stage");
const introTease = document.getElementById("intro-tease");
const cardsGrid = document.getElementById("cards-grid");
const giftWrapper = document.getElementById("gift-wrapper");
const giftBtn = document.getElementById("gift-btn");
const tapHint = document.getElementById("tap-hint");
const nextBtn = document.getElementById("next-btn");

const cardElements = [];
let sequenceStarted = false;

/* =========================================
   3. INITIALIZE CARDS & INTRO SEQUENCE
========================================= */
window.addEventListener("DOMContentLoaded", () => {
  initSparkles();
  buildMysteryCards();

  setTimeout(() => {
    introTease.classList.add("hidden");
    giftWrapper.classList.remove("hidden");
    requestAnimationFrame(() => {
      giftWrapper.classList.add("visible");
    });
  }, 3300);
});

function buildMysteryCards() {
  EMOTION_WORDS.forEach((word) => {
    const card = document.createElement("div");
    card.className = "mystery-card";
    card.innerHTML = `<span class="blurred-word">${word}</span>`;
    cardsGrid.appendChild(card);
    cardElements.push(card);
  });
}

/* =========================================
   4. BUTTON 1: OPEN GIFT BOX CHOREOGRAPHY
========================================= */
giftBtn.addEventListener("click", () => {
  if (sequenceStarted) return;
  sequenceStarted = true;

  giftBtn.disabled = true;
  tapHint.classList.add("hidden");

  // Step A: Lid opens (stays open) & box glides smoothly down to bottom
  giftWrapper.classList.add("box-open");
  setTimeout(() => {
    giftWrapper.classList.add("at-bottom");
  }, 450);

  // Step B: 6 compact blurred cards slowly rise from the open box into 2x3 grid
  setTimeout(() => {
    cardElements.forEach((card, index) => {
      setTimeout(() => {
        card.classList.add("emerged");
      }, index * 180);
    });
  }, 1450);

  // Hold in 2x3 grid for 2 seconds, then glide cards back inside the box
  setTimeout(() => {
    cardElements.forEach((card, index) => {
      setTimeout(() => {
        card.classList.remove("emerged");
        card.classList.add("returning");
      }, index * 110);
    });
  }, 4600);

  // Step C: Close lid & return box to center
  setTimeout(() => {
    giftWrapper.classList.remove("box-open");
    setTimeout(() => {
      giftWrapper.classList.remove("at-bottom");
    }, 350);
  }, 6450);

  // Step D: Show Button 2 ("Tap to see what's on the cards")
  setTimeout(() => {
    nextBtn.classList.remove("hidden");
  }, 7950);
});

/* =========================================
   5. BUTTON 2: JUMP TO CUBE WINDOW
========================================= */
nextBtn.addEventListener("click", () => {
  nextBtn.disabled = true;
  stage.classList.add("fade-out");

  setTimeout(() => {
    window.location.href = "cube.html";
  }, 850);
});

/* =========================================
   6. WHITE & SOFT BLUISH BACKGROUND SPARKLES
========================================= */
function initSparkles() {
  const canvas = document.getElementById("bg-sparkles");
  const ctx = canvas.getContext("2d");
  let sparkles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const count = window.innerWidth < 600 ? 45 : 80;
  for (let i = 0; i < count; i++) {
    const isBluish = Math.random() > 0.45;
    sparkles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      alpha: Math.random() * 0.65 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.008,
      twinklePhase: Math.random() * Math.PI * 2,
      color: isBluish ? "165, 210, 255" : "255, 255, 255"
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const s of sparkles) {
      s.x += s.vx;
      s.y += s.vy;
      s.twinklePhase += s.twinkleSpeed;

      if (s.x < 0) s.x = canvas.width;
      if (s.x > canvas.width) s.x = 0;
      if (s.y < 0) s.y = canvas.height;
      if (s.y > canvas.height) s.y = 0;

      const currentAlpha = s.alpha * (0.65 + 0.35 * Math.sin(s.twinklePhase));

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.color}, ${currentAlpha.toFixed(3)})`;
      ctx.fill();
    }

    requestAnimationFrame(animate);
  }
  animate();
}