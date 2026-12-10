/* =========================================
   1. MEMORY DATA (MATCHES THE 6 EMOTIONS)
========================================= */
const MEMORIES = [
  {
    word: "Laughter",
    story: "For all the random moments in 2026 where we couldn't stop laughing over things nobody else would ever understand."
  },
  {
    word: "Comfort",
    story: "Being able to just exist quietly without pretending or explaining anything—that peace is rare."
  },
  {
    word: "Chaos",
    story: "Every spontaneous plan, late-night talk, and chaotic detour that somehow turned into the best memories."
  },
  {
    word: "Trust",
    story: "Knowing that no matter how busy or messy life gets, we always have each other's back."
  },
  {
    word: "Growth",
    story: "Watching how far we've come this past year and cheering each other on through every high and low."
  },
  {
    word: "Forever",
    story: "2026 was just one chapter. Here's to stepping into 2027 and every year after—still side by side."
  }
];

/* =========================================
   2. DOM REFERENCES & STATE
========================================= */
const cubeStage = document.getElementById("cube-stage");
const scene3d = document.getElementById("scene-3d");
const cubePivot = document.getElementById("cube-pivot");
const progressDots = document.getElementById("progress-dots");
const nextWindowBtn = document.getElementById("next-window-btn");

const modal = document.getElementById("card-modal");
const modalCardBox = document.getElementById("modal-card-box");
const modalEmotion = document.getElementById("modal-emotion");
const modalStory = document.getElementById("modal-story");

let isCubeReady = false;
let isModalOpen = false;
let activeCardIndex = null;
const visitedSet = new Set();
const faceElements = [];

// 3D Rotation & Inertia State
let rotX = -22;
let rotY = 34;
let velX = 0;
let velY = 0;
let isDragging = false;
let lastX = 0;
let lastY = 0;
let dragDistance = 0;

/* =========================================
   3. CUBE GEOMETRY HELPERS
========================================= */
function getHalfSize() {
  const size = cubePivot.offsetWidth || 220;
  return size / 2;
}

function getCubeFaceTransform(index, half) {
  const transforms = [
    `rotateY(0deg) translateZ(${half}px)`,     // Front
    `rotateY(180deg) translateZ(${half}px)`,   // Back
    `rotateY(90deg) translateZ(${half}px)`,    // Right
    `rotateY(-90deg) translateZ(${half}px)`,   // Left
    `rotateX(90deg) translateZ(${half}px)`,    // Top
    `rotateX(-90deg) translateZ(${half}px)`    // Bottom
  ];
  return transforms[index];
}

/* =========================================
   4. INITIALIZE 3D CUBE (0.45s BLUR-IN)
========================================= */
window.addEventListener("DOMContentLoaded", () => {
  initSparkles();
  buildCubeFaces();

  // Start blurred, then unblur over 0.45s and unlock interaction
  requestAnimationFrame(() => {
    cubeStage.classList.add("entered");
  });

  setTimeout(() => {
    isCubeReady = true;
  }, 450);

  startRotationLoop();
});

function buildCubeFaces() {
  const half = getHalfSize();

  MEMORIES.forEach((item, index) => {
    const face = document.createElement("div");
    face.className = "cube-face";
    face.style.transform = getCubeFaceTransform(index, half);
    face.dataset.index = index;

    face.innerHTML = `
      <span class="face-word">${item.word}</span>
      <span class="face-sub">Tap to open</span>
    `;

    face.addEventListener("pointerup", (e) => {
      if (!isCubeReady || isModalOpen) return;
      if (dragDistance < 8) {
        e.stopPropagation();
        openCardModal(index);
      }
    });

    cubePivot.appendChild(face);
    faceElements.push(face);

    const dot = document.createElement("span");
    dot.className = "dot";
    progressDots.appendChild(dot);
  });
}

// Keep cube geometry synced on viewport resize or phone rotation
window.addEventListener("resize", () => {
  const half = getHalfSize();
  faceElements.forEach((face, i) => {
    face.style.transform = getCubeFaceTransform(i, half);
  });
});

/* =========================================
   5. MODAL OPEN / CLOSE & VISITED COLOR SHIFT
========================================= */
function openCardModal(index) {
  activeCardIndex = index;
  isModalOpen = true;
  velX = 0;
  velY = 0;

  const data = MEMORIES[index];
  modalEmotion.textContent = data.word;
  modalStory.textContent = data.story;

  cubeStage.classList.add("blurred");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeCardModal() {
  if (!isModalOpen) return;

  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  cubeStage.classList.remove("blurred");

  // Shift color of the visited face when it returns to the cube
  if (activeCardIndex !== null && !visitedSet.has(activeCardIndex)) {
    visitedSet.add(activeCardIndex);
    faceElements[activeCardIndex].classList.add("visited");

    const dots = progressDots.querySelectorAll(".dot");
    if (dots[activeCardIndex]) {
      dots[activeCardIndex].classList.add("active");
    }

    // Reveal the next-window button below the dots once all 6 faces are visited
    if (visitedSet.size === MEMORIES.length) {
      setTimeout(() => {
        nextWindowBtn.classList.remove("hidden");
      }, 350);
    }
  }

  activeCardIndex = null;
  setTimeout(() => {
    isModalOpen = false;
  }, 150);
}

// Tap/click anywhere outside the card closes the modal
modal.addEventListener("pointerdown", (e) => {
  if (!modalCardBox.contains(e.target)) {
    closeCardModal();
  }
});

modalCardBox.addEventListener("pointerdown", (e) => {
  e.stopPropagation();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isModalOpen) {
    closeCardModal();
  }
});

/* =========================================
   6. NEXT WINDOW NAVIGATION
========================================= */
nextWindowBtn.addEventListener("click", () => {
  nextWindowBtn.disabled = true;
  cubeStage.classList.add("fade-out");

  setTimeout(() => {
    window.location.href = "ending.html";
  }, 850);
});

/* =========================================
   7. 360-DEGREE TOUCH & MOUSE ROTATION
========================================= */
scene3d.addEventListener("pointerdown", (e) => {
  if (!isCubeReady || isModalOpen) return;
  isDragging = true;
  dragDistance = 0;
  lastX = e.clientX;
  lastY = e.clientY;
  velX = 0;
  velY = 0;
});

window.addEventListener("pointermove", (e) => {
  if (!isDragging || !isCubeReady || isModalOpen) return;

  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  dragDistance += Math.hypot(dx, dy);

  const sensitivity = 0.45;
  velY = dx * sensitivity;
  velX = -dy * sensitivity;

  rotY += velY;
  rotX += velX;

  lastX = e.clientX;
  lastY = e.clientY;
});

window.addEventListener("pointerup", () => {
  isDragging = false;
});

window.addEventListener("pointercancel", () => {
  isDragging = false;
});

function startRotationLoop() {
  function animate() {
    if (!isModalOpen) {
      if (!isDragging) {
        rotY += velY;
        rotX += velX;
        velY *= 0.94;
        velX *= 0.94;

        // Subtle idle rotation when untouched
        if (Math.abs(velY) < 0.02 && Math.abs(velX) < 0.02) {
          rotY += 0.14;
        }
      }
      cubePivot.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

/* =========================================
   8. WHITE & SOFT BLUISH BACKGROUND SPARKLES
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