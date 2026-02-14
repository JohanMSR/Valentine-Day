const HEART = '♥';
const HEART_COUNT = () => window.innerWidth < 480 ? 12 : window.innerWidth < 768 ? 16 : 22;
const RISE_HEIGHT = () => -(window.innerHeight + 150);
const CUTE_COLORS = ['#ff9ebb', '#fd79a8', '#e8b4d4'];

function createHearts() {
  const container = document.getElementById('hearts-container');
  const count = HEART_COUNT();
  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    const idx = i;
    heart.className = 'heart';
    heart.textContent = HEART;
    heart.style.left = Math.random() * 100 + '%';
    heart.style.top = '100%';
    heart.style.fontSize = (1.25 + Math.random() * 1) + 'rem';
    heart.style.color = CUTE_COLORS[idx % CUTE_COLORS.length];
    container.appendChild(heart);

    function runCycle() {
      const riseDuration = 12000 + Math.random() * 4000;
      const drift = 30 + Math.random() * 40;
      const top = RISE_HEIGHT();
      const keyframesX = [0, drift, -drift * 0.7, top * -0.02];
      const keyframesY = [0, top * 0.3, top * 0.65, top];

      anime({
        targets: heart,
        opacity: [0, 0.85],
        translateY: keyframesY,
        translateX: keyframesX,
        scaleX: [0.55, 0.9, 1.2, 1.25],
        scaleY: [0.55, 0.9, 1, 1.05],
        duration: riseDuration,
        delay: idx * 500 + Math.random() * 1500,
        easing: 'easeOutQuad',
        complete: function() {
          anime({
            targets: heart,
            opacity: [0.85, 0],
            scaleX: [1.25, 0.5],
            scaleY: [1.05, 0.5],
            duration: 800,
            easing: 'easeInQuad',
            complete: function() {
              heart.style.opacity = '0';
              heart.style.left = Math.random() * 100 + '%';
              heart.style.top = '100%';
              heart.style.transform = 'translate(0,0) scale(0.5,0.5)';
              setTimeout(runCycle, 500 + Math.random() * 1500);
            }
          });
        }
      });
    }
    runCycle();
  }
}

const messages = document.querySelectorAll('.message');
const indicators = document.querySelectorAll('.indicator');
let currentIndex = 0;
let isAnimating = false;

function resetMessage(el) {
  el.classList.remove('active');
  el.style.opacity = '';
  el.style.transform = '';
  const text = el.querySelector('.message-text');
  if (text) text.style.opacity = '';
}

function showMessage(index) {
  if (isAnimating) return;
  const next = (index + messages.length) % messages.length;
  if (next === currentIndex) return;

  if (currentIndex === messages.length - 1) setFinaleMode(false);
  isAnimating = true;
  const prevEl = messages[currentIndex];
  const nextEl = messages[next];

  messages.forEach(m => {
    m.classList.remove('active');
    if (m !== prevEl && m !== nextEl) {
      m.style.opacity = '0';
      m.style.visibility = 'hidden';
    }
  });

  const prevText = prevEl.querySelector('.message-text');
  if (prevText) {
    anime({
      targets: prevText,
      opacity: [1, 0],
      translateY: ['0px', '-12px'],
      duration: 220,
      easing: 'easeInQuad'
    });
  }
  anime({
    targets: prevEl,
    opacity: [1, 0],
    scale: [1, 0.97],
    duration: 280,
    easing: 'easeInQuad',
    complete: function() {
      resetMessage(prevEl);
      prevEl.style.visibility = 'hidden';
      prevEl.style.opacity = '0';
    }
  });

  currentIndex = next;
  nextEl.style.visibility = 'visible';
  nextEl.style.opacity = '0';
  nextEl.style.transform = 'translateY(28px) scale(0.92)';
  const textEl = nextEl.querySelector('.message-text');
  if (textEl) textEl.style.opacity = '0';
  nextEl.classList.add('active');

  anime({
    targets: nextEl,
    opacity: [0, 1],
    translateY: ['28px', '0px'],
    scale: [0.92, 1],
    duration: 420,
    delay: 80,
    easing: 'easeOutCubic',
    complete: function() {
      nextEl.style.opacity = '';
      nextEl.style.transform = '';
      if (textEl) textEl.style.opacity = '';
      isAnimating = false;
      if (currentIndex === messages.length - 1) setFinaleMode(true);
    }
  });
  anime({
    targets: textEl,
    opacity: [0, 1],
    duration: 380,
    delay: 180,
    easing: 'easeOutQuad'
  });

  indicators.forEach((ind, i) => ind.classList.toggle('active', i === currentIndex));
  if (next !== messages.length - 1) setFinaleMode(false);
}

function setFinaleMode(active) {
  const isFinale = active;
  document.body.classList.toggle('finale', isFinale);
  document.getElementById('hearts-container').classList.toggle('finale', isFinale);
  document.getElementById('finale-cta').setAttribute('aria-hidden', !isFinale);
}

function goNext() {
  showMessage(currentIndex + 1);
}

function goPrev() {
  showMessage(currentIndex - 1);
}

document.getElementById('next').addEventListener('click', goNext);
document.getElementById('prev').addEventListener('click', goPrev);
indicators.forEach((ind, i) => {
  ind.addEventListener('click', () => showMessage(i));
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') goNext();
  if (e.key === 'ArrowLeft') goPrev();
});

document.getElementById('screenshot-btn').addEventListener('click', async function() {
  const cta = document.getElementById('finale-cta');
  cta.style.visibility = 'hidden';
  try {
    const canvas = await html2canvas(document.body, {
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      scale: window.devicePixelRatio || 2,
      logging: false
    });
    const link = document.createElement('a');
    link.download = 'valentine-zaya-' + Date.now() + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  } finally {
    cta.style.visibility = '';
  }
});

createHearts();
showMessage(0);
