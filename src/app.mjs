import { assessDocument, processEvents, assessCanary } from './logic.mjs';
import { animateIn } from './motion.mjs';
import { initializeRouter } from './router.mjs';
import { initializePortrait } from './portrait.mjs';

const root = document.documentElement;
initializeRouter();
const themeButton = document.querySelector('.theme-toggle');
try {
  if (localStorage.getItem('kevin-portfolio-theme') === 'light') root.dataset.theme = 'light';
} catch {}
function updateThemeLabel() {
  themeButton?.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'light' ? 'dark' : 'light'} theme`);
}
updateThemeLabel();
themeButton?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  updateThemeLabel();
  try { localStorage.setItem('kevin-portfolio-theme', root.dataset.theme); } catch {}
  window.dispatchEvent(new Event('portfolio:theme'));
});

const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
function closeMenu() {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  mobileNav.hidden = true;
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileNav.hidden = !open;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
window.matchMedia('(min-width: 841px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

const progress = document.querySelector('.reading-progress');
let scrollQueued = false;
function updateProgress() {
  const height = root.scrollHeight - window.innerHeight;
  if (progress) progress.style.width = `${height > 0 ? Math.min(100, window.scrollY / height * 100) : 0}%`;
  scrollQueued = false;
}
window.addEventListener('scroll', () => {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateProgress); }
}, { passive: true });
window.addEventListener('resize', updateProgress);
window.addEventListener('portfolio:navigate', () => { closeMenu(); updateProgress(); });
updateProgress();

document.querySelectorAll('[role="tablist"]').forEach(tablist => {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  function selectTab(tab, focus = false) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) {
        const wasHidden = panel.hidden;
        panel.hidden = !selected;
        if (selected && wasHidden) animateIn(panel, [
          { opacity: 0, transform: 'translateY(16px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 500 });
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); selectTab(tabs[next], true); }
    });
  });
});

const filterButtons = [...document.querySelectorAll('[data-project-filter]')];
const projectCards = [...document.querySelectorAll('.work-gallery [data-category]')];
filterButtons.forEach(button => button.addEventListener('click', () => {
  const selection = button.dataset.projectFilter;
  document.querySelector('.work-gallery .project-grid')?.classList.toggle('is-filtered', selection !== 'all');
  filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  let visible = 0;
  projectCards.forEach(card => {
    card.hidden = selection !== 'all' && card.dataset.category !== selection;
    if (!card.hidden) {
      visible += 1;
      card.classList.add('is-visible');
      animateIn(card, [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 550, delay: (visible - 1) * 65 });
    }
  });
  const count = document.querySelector('#project-count');
  if (count) count.textContent = `${visible} case ${visible === 1 ? 'study' : 'studies'}`;
}));

function renderResult(container, result) {
  if (container.dataset.state !== result.state) animateIn(container, [
    { opacity: 0.65, transform: 'translateY(5px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ], { duration: 350 });
  container.dataset.state = result.state;
  container.querySelector('strong').textContent = result.label;
  container.querySelector('p').textContent = result.detail;
}
const confidence = document.querySelector('#document-confidence');
const completeness = document.querySelector('#document-completeness');
const documentResult = document.querySelector('#document-result');
if (confidence && completeness && documentResult) {
  const update = () => {
    document.querySelector('#confidence-value').value = `${confidence.value}%`;
    document.querySelector('#completeness-value').value = `${completeness.value}%`;
    renderResult(documentResult, assessDocument(confidence.value, completeness.value));
  };
  confidence.addEventListener('input', update);
  completeness.addEventListener('input', update);
  update();
}

initializePortrait();

const processButton = document.querySelector('#process-events');
if (processButton) {
  const batch = [{ id: 'order-104', amount: 42 }, { id: 'order-105', amount: 19 }, { id: 'order-104', amount: 42 }, { id: 'order-106', amount: -1 }];
  let seen = new Set();
  let run = 0;
  const resultsContainer = document.querySelector('#event-results');
  const counter = document.querySelector('#event-counter');
  processButton.addEventListener('click', () => {
    const result = processEvents(batch, seen);
    seen = result.seen;
    run += 1;
    resultsContainer.replaceChildren();
    result.results.forEach(item => {
      const row = document.createElement('div');
      row.className = 'event-result';
      row.dataset.state = item.state;
      const id = document.createElement('code');
      id.textContent = item.id;
      const state = document.createElement('span');
      state.textContent = item.label;
      row.append(id, state);
      resultsContainer.append(row);
    });
    counter.textContent = `Run ${run} · ${seen.size} unique orders applied`;
  });
  document.querySelector('#reset-events').addEventListener('click', () => {
    seen = new Set(); run = 0;
    resultsContainer.textContent = 'Run the batch to inspect validation and duplicate handling.';
    counter.textContent = 'Ready for the first run';
  });
}

const traffic = document.querySelector('#canary-traffic');
const errors = document.querySelector('#canary-errors');
const canaryResult = document.querySelector('#canary-result');
if (traffic && errors && canaryResult) {
  const update = () => {
    document.querySelector('#traffic-value').value = `${traffic.value}%`;
    document.querySelector('#errors-value').value = `${Number(errors.value).toFixed(1)}%`;
    const result = assessCanary(traffic.value, errors.value);
    renderResult(canaryResult, result);
    const counts = canaryResult.querySelector('.canary-counts');
    counts.replaceChildren();
    [[result.exposed, 'sample requests exposed'], [result.affected, 'estimated sample errors']].forEach(([value, label]) => {
      const item = document.createElement('div');
      const number = document.createElement('strong');
      number.textContent = value.toLocaleString();
      const caption = document.createElement('span');
      caption.textContent = label;
      item.append(number, caption);
      counts.append(item);
    });
  };
  traffic.addEventListener('input', update);
  errors.addEventListener('input', update);
  update();
}
