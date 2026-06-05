'use strict';

// ── Smooth nav active state ──────────────────────────────────────────
const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
const sections = document.querySelectorAll('section[id]');

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-30% 0px -60% 0px' });

sections.forEach(s => observer.observe(s));

// ── Animate importance bars on load ─────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.imp-bar, .feat-bar, .tip-bar').forEach(bar => {
    const w = bar.style.width;
    bar.style.width = '0';
    setTimeout(() => { bar.style.transition = 'width .8s cubic-bezier(.4,0,.2,1)'; bar.style.width = w; }, 200);
  });
});

// ── Predict form ─────────────────────────────────────────────────────
const form       = document.getElementById('predictForm');
const predictBtn = document.getElementById('predictBtn');
const resetBtn   = document.getElementById('resetBtn');
const resultCard = document.getElementById('resultCard');
const placeholder = document.getElementById('resultPlaceholder');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Gather form data
  const fd = new FormData(form);
  const data = {};
  fd.forEach((v, k) => { data[k] = v; });

  // Loading state
  predictBtn.classList.add('loading');
  predictBtn.textContent = '';
  predictBtn.insertAdjacentHTML('afterbegin', `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
    Predicting...
  `);

  try {
    const res = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!res.ok) throw new Error('Server error');
    const result = await res.json();

    if (result.error) throw new Error(result.error);

    showResult(result);
  } catch (err) {
    showError(err.message);
  } finally {
    predictBtn.classList.remove('loading');
    predictBtn.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
      Predict Now
    `;
  }
});

function showResult(result) {
  const isYes = result.prediction === 1;

  // Show card, hide placeholder
  placeholder.style.display = 'none';
  resultCard.classList.remove('hidden');

  // Header
  const header = document.getElementById('resultHeader');
  header.className = 'result-header ' + (isYes ? 'yes' : 'no');

  document.getElementById('resultIcon').textContent = isYes ? '✅' : '❌';
  document.getElementById('resultTag').textContent = isYes ? 'Positive Prediction' : 'Negative Prediction';
  document.getElementById('resultTag').style.color = isYes ? '#059669' : '#dc2626';
  document.getElementById('resultLabel').textContent = result.label;
  document.getElementById('resultLabel').style.color = isYes ? '#059669' : '#dc2626';

  // Confidence bar
  document.getElementById('confValue').textContent = result.confidence + '%';
  const bar = document.getElementById('confBar');
  bar.style.width = '0';
  bar.className = 'conf-bar ' + (isYes ? 'yes' : 'no');
  setTimeout(() => { bar.style.width = result.confidence + '%'; }, 50);

  // Probabilities — animate count-up
  countUp('probNo', 0, result.probability_no, 600, '%');
  countUp('probYes', 0, result.probability_yes, 600, '%');

  // Scroll into view smoothly
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function countUp(id, from, to, duration, suffix) {
  const el = document.getElementById(id);
  const start = performance.now();
  const update = (ts) => {
    const progress = Math.min((ts - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = (from + (to - from) * ease).toFixed(1) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

function showError(msg) {
  placeholder.style.display = 'flex';
  resultCard.classList.add('hidden');
  placeholder.innerHTML = `
    <div class="placeholder-icon" style="color:#ef4444">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    </div>
    <p style="color:#ef4444">Prediction error: ${msg}</p>
  `;
}

// ── Reset form ───────────────────────────────────────────────────────
resetBtn.addEventListener('click', () => {
  form.reset();
  placeholder.style.display = 'flex';
  placeholder.innerHTML = `
    <div class="placeholder-icon">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
    </div>
    <p>Fill in the form and click <strong>Predict Now</strong> to see results</p>
  `;
  resultCard.classList.add('hidden');
});

// ── Tooltips on importance bars ──────────────────────────────────────
document.querySelectorAll('.imp-bar').forEach(bar => {
  bar.title = bar.dataset.val + '% importance';
});
