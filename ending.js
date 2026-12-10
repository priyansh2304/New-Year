const endingStage = document.getElementById("ending-stage");
const replayBtn = document.getElementById("replay-btn");

/* =========================================
   1. INITIALIZE FINALE & STAGGERED REVEAL
========================================= */
window.addEventListener("DOMContentLoaded", () => {
  initRisingBokeh();

  requestAnimationFrame(() => {
    endingStage.classList.add("entered");
  });
});

/* =========================================
   2. REPLAY FROM INTRO (KEEPS MUSIC PLAYING)
========================================= */
replayBtn.addEventListener("click", () => {
  replayBtn.disabled = true;
  endingStage.classList.add("fade-out");

  setTimeout(() => {
    window.location.href = "intro.html";
  }, 850);
});

/* =========================================
   3. RISING WARM BOKEH & GOLDEN EMBERS
========================================= */
function initRisingBokeh() {
  const canvas = document.getElementById("bg-bokeh");
  const ctx = canvas.getContext("2d");
  let orbs = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const palette = [
    "246, 213, 158", // Warm champagne gold
    "242, 156, 168", // Soft rose
    "255, 240, 214"  // Soft ivory light
  ];

  const count = window.innerWidth < 600 ? 34 : 58;
  for (let i = 0; i < count; i++) {
    const isLargeBokeh = Math.random() > 0.72;
    orbs.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: isLargeBokeh ? Math.random() * 14 + 6 : Math.random() * 2.4 + 0.8,
      vy: -(Math.random() * 0.35 + 0.12), // Gentle upward drift
      vx: (Math.random() - 0.5) * 0.22,
      swaySpeed: Math.random() * 0.015 + 0.005,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: isLargeBokeh ? Math.random() * 0.11 + 0.03 : Math.random() * 0.55 + 0.2,
      color: palette[Math.floor(Math.random() * palette.length)],
      isBokeh: isLargeBokeh
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const o of orbs) {
      o.swayPhase += o.swaySpeed;
      o.x += o.vx + Math.sin(o.swayPhase) * 0.18;
      o.y += o.vy;

      // Wrap smoothly from top back to bottom
      if (o.y + o.r < 0) {
        o.y = canvas.height + o.r;
        o.x = Math.random() * canvas.width;
      }
      if (o.x < -o.r) o.x = canvas.width + o.r;
      if (o.x > canvas.width + o.r) o.x = -o.r;

      if (o.isBokeh) {
        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        grad.addColorStop(0, `rgba(${o.color}, ${o.alpha})`);
        grad.addColorStop(1, `rgba(${o.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const pulse = o.alpha * (0.7 + 0.3 * Math.sin(o.swayPhase * 2));
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${o.color}, ${pulse.toFixed(3)})`;
        ctx.fill();
      }
    }

    requestAnimationFrame(animate);
  }
  animate();
}