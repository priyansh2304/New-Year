/* =========================================
   1. 3-BEAT 2026 REFLECTION CONTENT
   (Edit these 3 beats anytime to personalize)
========================================= */
const INTRO_BEATS = [
  {
    eyebrow: "2026",
    text: "365 days, a thousand random moments, and somehow the whole year flew by."
  },
  {
    eyebrow: "Looking Back",
    text: "Through all the chaos, late talks, and quiet days, having you around made 2026 worth remembering."
  },
  {
    eyebrow: "Before It Ends",
    text: "Before we step into the new year, I packed a few small things for you..."
  }
];

/* =========================================
   2. DOM REFERENCES & STATE
========================================= */
const introStage = document.getElementById("intro-stage");
const holdScreen = document.getElementById("hold-screen");
const holdBtn = document.getElementById("hold-btn");
const ringFill = document.getElementById("ring-fill");
const holdLabel = document.getElementById("hold-label");

const beatsScreen = document.getElementById("beats-screen");
const beatContainer = document.getElementById("beat-container");
const beatEyebrow = document.getElementById("beat-eyebrow");
const beatText = document.getElementById("beat-text");
const beatDots = document.querySelectorAll(".b-dot");
const nextBeatBtn = document.getElementById("next-beat-btn");
const toGiftBtn = document.getElementById("to-gift-btn");

const CIRCUMFERENCE = 326.7;
const HOLD_DURATION_MS = 1400; // 1.4 seconds hold to unlock
let isHolding = false;
let holdProgress = 0;
let lastFrameTime = null;
let unlocked = false;
let currentBeat = 0;

/* =========================================
   3. HOLD-TO-BEGIN INTERACTION (PC & PHONE)
========================================= */
function startHold(e) {
  if (unlocked) return;
  e.preventDefault();
  isHolding = true;
  lastFrameTime = performance.now();
  holdBtn.classList.add("pressing");
  holdLabel.textContent = "Keep holding...";
  requestAnimationFrame(updateHoldRing);
}

function stopHold() {
  if (unlocked || !isHolding) return;
  isHolding = false;
  holdBtn.classList.remove("pressing");
  holdLabel.textContent = "Press & hold to begin";
  requestAnimationFrame(drainHoldRing);
}

function updateHoldRing(now) {
  if (!isHolding || unlocked) return;

  const dt = now - lastFrameTime;
  lastFrameTime = now;
  holdProgress = Math.min(1, holdProgress + dt / HOLD_DURATION_MS);

  ringFill.style.strokeDashoffset = CIRCUMFERENCE * (1 - holdProgress);

  if (holdProgress >= 1) {
    completeUnlock();
  } else {
    requestAnimationFrame(updateHoldRing);
  }
}

function drainHoldRing() {
  if (isHolding || unlocked || holdProgress <= 0) return;

  holdProgress = Math.max(0, holdProgress - 0.04);
  ringFill.style.strokeDashoffset = CIRCUMFERENCE * (1 - holdProgress);

  if (holdProgress > 0) {
    requestAnimationFrame(drainHoldRing);
  }
}

function completeUnlock() {
  unlocked = true;
  isHolding = false;
  holdBtn.classList.remove("pressing");

  // Trigger the single lofi BGM in parent index.html (if loaded inside wrapper)
  if (window.parent && typeof window.parent.startSiteMusic === "function") {
    window.parent.startSiteMusic();
  }

  // Transition from Hold screen -> 3-Beat Reflection screen
  holdScreen.classList.remove("active");
  holdScreen.classList.add("hidden");

  setTimeout(() => {
    beatsScreen.classList.remove("hidden");
    beatsScreen.classList.add("active");
  }, 550);
}

holdBtn.addEventListener("pointerdown", startHold);
window.addEventListener("pointerup", stopHold);
window.addEventListener("pointercancel", stopHold);

/* =========================================
   4. 3-BEAT TAP PROGRESSION
========================================= */
nextBeatBtn.addEventListener("click", () => {
  if (currentBeat >= INTRO_BEATS.length - 1) return;

  currentBeat++;
  beatContainer.classList.add("switching");

  setTimeout(() => {
    const data = INTRO_BEATS[currentBeat];
    beatEyebrow.textContent = data.eyebrow;
    beatText.textContent = data.text;

    beatDots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentBeat);
    });

    // On the final beat, swap "Tap to continue" for "Open your surprise ->"
    if (currentBeat === INTRO_BEATS.length - 1) {
      nextBeatBtn.style.display = "none";
      toGiftBtn.classList.remove("hidden");
    }

    beatContainer.classList.remove("switching");
  }, 380);
});

/* =========================================
   5. JUMP TO GIFT WINDOW
========================================= */
toGiftBtn.addEventListener("click", () => {
  toGiftBtn.disabled = true;
  introStage.classList.add("fade-out");

  setTimeout(() => {
    window.location.href = "gift.html";
  }, 850);
});