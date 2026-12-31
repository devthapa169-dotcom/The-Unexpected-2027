const SUPABASE_URL = 'https://ukwvztohcgknwuyjdbqo.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_tIzoQOFQ2MN6833GvvkOeg_Zpb9dzk2';
const VERIFY_ENDPOINT = `${SUPABASE_URL}/functions/v1/verify-newyear-access`;

const $ = (selector) => document.querySelector(selector);
const loginScreen = $('#login-screen');
const loginForm = $('#login-form');
const loginError = $('#login-error');
const enterButton = $('#enter-button');
const puzzleHint = $('#puzzle-hint');
const puzzleHints = {
  adi: "Puzzle: What was the password of Pankaj's previous phone?",
  pankaj: "Puzzle: What is Kashish's date of birth? (DDMMYYYY)",
  sneha: "Puzzle: Pankaj's back camera is from which year?",
  kashish: "Puzzle: Enter the 12-character answer I sent you separately.",
  megha: "Hint: Name of the girl that Dev likes. 😉"
};
const nameAliases = { adi: 'adi', aditya: 'adi', pankaj: 'pankaj', sneha: 'sneha', kashish: 'kashish', megha: 'megha' };

function updatePuzzleHint() {
  const key = $('#friend-name').value.trim().toLocaleLowerCase('en-US');
  const recipient = nameAliases[key];
  puzzleHint.textContent = recipient
    ? puzzleHints[recipient]
    : 'Enter your invited name to reveal your personal puzzle.';
}
$('#friend-name').addEventListener('input', updatePuzzleHint);
$('#friend-name').addEventListener('change', updatePuzzleHint);
$('#friend-name').addEventListener('keyup', updatePuzzleHint);
const introWhite = $('#intro-white');
const introDark = $('#intro-dark');
const launchScreen = $('#launch-screen');
const rocket = $('#rocket');
const launchPrompt = $('#launch-prompt');
const finaleScreen = $('#finale-screen');
const afterglowScreen = $('#afterglow-screen');
const burstCanvas = $('#burst-canvas');
const ctx = burstCanvas.getContext('2d');
let launchStarted = false;
let animationFrame = 0;
let particles = [];
let burstStartedAt = 0;
let activeTouchY = null;

function showScreen(screen) {
  [introWhite, introDark, launchScreen, finaleScreen, afterglowScreen].forEach((item) => {
    item.classList.add('hidden');
    item.setAttribute('aria-hidden', 'true');
  });
  screen.classList.remove('hidden');
  screen.setAttribute('aria-hidden', 'false');
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginError.textContent = '';
  const name = $('#friend-name').value.trim();
  const answer = $('#access-code').value.trim();
  const normalizedName = name.toLocaleLowerCase('en-US');
  if (!name || !answer) {
    loginError.textContent = 'Enter your name and puzzle answer.';
    return;
  }
  const recipientKey = nameAliases[normalizedName];
  if (!recipientKey) {
    loginError.textContent = 'Please enter the invited name exactly as shared.';
    return;
  }

  enterButton.disabled = true;
  enterButton.textContent = 'CHECKING YOUR INVITATION…';
  try {
    const response = await fetch(VERIFY_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_PUBLISHABLE_KEY
      },
      body: JSON.stringify({ name: recipientKey, answer })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not verify those details.');

    $('#final-name').textContent = result.name;
    $('#personal-message').textContent = result.message;
    startLoginTransition();
  } catch (error) {
    loginError.textContent = error.message === 'Failed to fetch'
      ? 'Connection issue. Check your internet and try again.'
      : error.message;
  } finally {
    enterButton.disabled = false;
    enterButton.innerHTML = 'UNLOCK YOUR SURPRISE <span aria-hidden="true">↗</span>';
  }
});

function startLoginTransition() {
  loginScreen.classList.add('leaving');
  window.setTimeout(() => {
    loginScreen.classList.add('hidden');
    loginScreen.setAttribute('aria-hidden', 'true');
    loginScreen.classList.remove('leaving');
    beginIntro();
  }, 1450);
}

function crossfadeScreens(from, to, duration = 1500) {
  to.classList.remove('hidden');
  to.setAttribute('aria-hidden', 'false');
  to.classList.add('crossfade-in');
  from.classList.add('crossfade-out');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      to.classList.remove('crossfade-in');
    });
  });
  window.setTimeout(() => {
    from.classList.add('hidden');
    from.setAttribute('aria-hidden', 'true');
    from.classList.remove('crossfade-out');
  }, duration);
}

function beginIntro() {
  showScreen(introWhite);
  window.setTimeout(() => {
    if (introWhite.classList.contains('hidden')) return;
    crossfadeScreens(introWhite, introDark, 1500);
  }, 2600);
  window.setTimeout(() => {
    if (introDark.classList.contains('hidden')) return;
    crossfadeScreens(introDark, launchScreen, 1500);
    launchPrompt.style.animation = 'none';
    requestAnimationFrame(() => { launchPrompt.style.animation = ''; });
  }, 5600);
}

function beginLaunch() {
  if (launchStarted || launchScreen.classList.contains('hidden')) return;
  launchStarted = true;

  // Remove the instruction before any camera/rocket movement, so it never gets zoomed.
  launchPrompt.classList.add('dismissed');
  $('.launch-caption').style.opacity = '0';
  rocket.style.top = '68%';

  // No zoom: the sky pans with the rocket to simulate a camera tracking its ascent.
  document.querySelectorAll('.sky-stars').forEach((stars, index) => {
    stars.style.transition = 'transform 8.2s cubic-bezier(.35,.05,.2,1), opacity 8.2s';
    stars.style.transform = `translateY(${index ? 155 : 125}vh)`;
    stars.style.opacity = '1';
  });

  // Build separate streaks so every visible trail belongs to an individual star.
  const streakLayer = document.createElement('div');
  streakLayer.className = 'star-streak-layer';
  for (let i = 0; i < 42; i += 1) {
    const streak = document.createElement('span');
    streak.className = 'star-streak';
    streak.style.setProperty('--x', `${Math.random() * 100}%`);
    streak.style.setProperty('--start-y', `${Math.random() * 100}%`);
    streak.style.setProperty('--length', `${12 + Math.random() * 46}px`);
    streak.style.setProperty('--width', `${Math.random() > 0.82 ? 2 : 1}px`);
    streak.style.setProperty('--duration', `${0.42 + Math.random() * 0.42}s`);
    streak.style.setProperty('--delay', `${-Math.random() * 1.2}s`);
    streak.style.setProperty('--glow', `${0.45 + Math.random() * 0.5}`);
    streakLayer.appendChild(streak);
  }
  launchScreen.appendChild(streakLayer);

  window.setTimeout(() => rocket.classList.add('fly'), 120);
  // The camera-follow phase gives way to a rapid ascent with increasingly long star trails.
  window.setTimeout(() => launchScreen.classList.add('speeding'), 4400);
  // The rocket clears the top edge before the large burst begins.
  window.setTimeout(startBurst, 9000);
}

launchScreen.addEventListener('click', beginLaunch);
launchScreen.addEventListener('touchstart', (event) => {
  activeTouchY = event.changedTouches[0].clientY;
}, { passive: true });
launchScreen.addEventListener('touchend', (event) => {
  if (activeTouchY === null) return;
  const endY = event.changedTouches[0].clientY;
  if (activeTouchY - endY > 20 || Math.abs(activeTouchY - endY) <= 20) beginLaunch();
  activeTouchY = null;
}, { passive: true });
window.addEventListener('keydown', (event) => {
  if (['ArrowUp', ' ', 'Enter'].includes(event.key) && !launchScreen.classList.contains('hidden')) {
    event.preventDefault();
    beginLaunch();
  }
});

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  burstCanvas.width = Math.floor(window.innerWidth * dpr);
  burstCanvas.height = Math.floor(window.innerHeight * dpr);
  burstCanvas.style.width = `${window.innerWidth}px`;
  burstCanvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function startBurst() {
  burstCanvas.classList.remove('hidden');
  resizeCanvas();
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight * .10;
  particles = [];
  const colors = ['#fff3d3', '#e7c88e', '#e7a0aa', '#c7d5f4', '#f7e8c2'];
  const count = Math.min(520, Math.floor(window.innerWidth * .62));
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * (Math.max(window.innerWidth, window.innerHeight) * .021);
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 1.5 + Math.random() * 3.5,
      life: 1,
      decay: .006 + Math.random() * .012,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
  burstStartedAt = performance.now();
  cancelAnimationFrame(animationFrame);
  animateBurst();
  window.setTimeout(showFinale, 1900);
}

function animateBurst() {
  const elapsed = performance.now() - burstStartedAt;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const flash = Math.max(0, 1 - elapsed / 1050);
  if (flash > 0) {
    // A soft radial core plus a translucent full-screen wash, so the whole frame blooms.
    const wash = Math.min(.97, flash * .9);
    ctx.fillStyle = `rgba(255,239,211,${wash})`;
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    const gradient = ctx.createRadialGradient(window.innerWidth / 2, window.innerHeight * .10, 0, window.innerWidth / 2, window.innerHeight * .10, Math.max(window.innerWidth, window.innerHeight) * 1.12);
    gradient.addColorStop(0, `rgba(255,250,235,${flash * .58})`);
    gradient.addColorStop(.55, `rgba(239,204,158,${flash * .28})`);
    gradient.addColorStop(1, 'rgba(239,204,158,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  }
  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= .986;
    p.vy = p.vy * .986 + .018;
    p.life -= p.decay;
    if (p.life <= 0) return;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  if (elapsed < 1450) animationFrame = requestAnimationFrame(animateBurst);
}

function showFinale() {
  cancelAnimationFrame(animationFrame);
  showScreen(finaleScreen);
  burstCanvas.classList.add('fade-out');
  window.setTimeout(() => {
    burstCanvas.classList.add('hidden');
    burstCanvas.classList.remove('fade-out');
  }, 1850);
  createFireworks();
}

const finalNotes = {
  adi: "Let's make this year full of bakchodi and fun together 😂❤️",
  pankaj: "I hope tera 1947 ka camera, 2027 mein convert ho jaye ❤️😂",
  sneha: 'May your racism never fade, and may your legendary words like "guu kha", "bhadve" and "pakode" never get old. 😂 Never change your chaotic self. I hope you have a bright future filled with happiness, success and everything you\'ve been working towards! ❤️',
  kashish: "I wish your phone never stays on silent mode this year 😂 And genuinely, I hope you score really well in your 1st semester end-term exams. All the best! ❤️",
  megha: "Your presence has a way of making me happy and taking my mind off all the stress and tension. I hope 2027 brings you lots of happiness, beautiful moments, and success. And yes, I hope Priyanshu unblocks you too 😂❤️ Also, best of luck for your 1st semester end-term exams!"
};

$('#surprise-button').addEventListener('click', () => {
  const name = $('#final-name').textContent.trim();
  const key = name.toLowerCase();
  const note = finalNotes[key] || "I hope this year brings you happiness, new opportunities and plenty of reasons to smile. ❤️";

  // Give the final personal note its own full-screen moment.
  $('#afterglow-name').textContent = name;
  $('#afterglow-message').textContent = note;
  showScreen(afterglowScreen);
  afterglowScreen.classList.remove('afterglow-enter');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    afterglowScreen.classList.add('afterglow-enter');
  }));
});

function createFireworks() {
  const container = $('#fireworks');
  container.innerHTML = '';
  const positions = [
    [12, 24], [82, 19], [20, 72], [88, 68], [52, 12], [66, 82], [7, 49], [94, 43], [39, 26], [74, 51]
  ];
  positions.forEach(([x, y], index) => {
    const spark = document.createElement('span');
    spark.className = 'firework';
    spark.style.left = `${x}%`;
    spark.style.top = `${y}%`;
    spark.style.animationDelay = `${(index % 5) * .38}s`;
    container.appendChild(spark);
  });
}