'use strict';

// REQUIRED FOR LIVE INQUIRIES: set this to Trimonia Builders' real inbox.
// Example: const CONTACT_EMAIL = 'inquiries@your-company-domain.com';
// FormSubmit then emails the address. The inbox owner must activate it once.
// Never put SMTP passwords or private API keys in this public JavaScript file.
const CONTACT_EMAIL = '';

const siteHeader = document.getElementById('site-header');
const menuToggle = document.getElementById('menu-toggle');
const primaryNav = document.getElementById('primary-nav');
const model = document.getElementById('architecture-model');
const stage = document.querySelector('.hero-stage');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function syncHeader() {
  siteHeader.classList.toggle('scrolled', window.scrollY > 38);
}
syncHeader();
window.addEventListener('scroll', syncHeader, { passive: true });

function closeMenu() {
  menuToggle.classList.remove('is-open');
  primaryNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
  document.body.classList.remove('no-scroll');
}
menuToggle.addEventListener('click', () => {
  const open = !primaryNav.classList.contains('is-open');
  if (open) {
    menuToggle.classList.add('is-open');
    primaryNav.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('no-scroll');
  } else {
    closeMenu();
  }
});
primaryNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
window.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
window.matchMedia('(min-width: 651px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

document.getElementById('current-year').textContent = String(new Date().getFullYear());

// Mouse-responsive 3D perspective. There is no WebGL, canvas, or library dependency.
if (stage && model && !prefersReducedMotion.matches && window.matchMedia('(pointer:fine)').matches) {
  stage.addEventListener('pointermove', event => {
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    model.style.transform = `translate(-50%, -50%) rotateX(${-y * 7}deg) rotateY(${x * 10}deg)`;
  });
  stage.addEventListener('pointerleave', () => {
    model.style.transform = 'translate(-50%, -50%) rotateX(0deg) rotateY(0deg)';
  });
}

if ('IntersectionObserver' in window && !prefersReducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: .09, rootMargin: '0px 0px -28px 0px' });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in-view'));
}

// FormSubmit is a hosted submission processor: no company-side server needed.
// A public website must be hosted at an HTTP(S) URL for reliable delivery.
const inquiryForm = document.getElementById('inquiry-form');
const formResult = document.getElementById('form-result');
const submitButton = inquiryForm.querySelector('button[type="submit"]');
const originalButtonHTML = submitButton.innerHTML;
const formFields = [...inquiryForm.querySelectorAll('[required]')];
const validContactEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_EMAIL);

formFields.forEach(field => {
  field.addEventListener('input', () => field.removeAttribute('aria-invalid'));
  field.addEventListener('change', () => field.removeAttribute('aria-invalid'));
});

function showInquiryResult(kind, heading, detail, emailFallback) {
  formResult.replaceChildren();
  formResult.className = kind === 'error' ? 'form-result error' : 'form-result';
  const title = document.createElement('strong');
  title.textContent = heading;
  const description = document.createElement('span');
  description.textContent = detail;
  formResult.append(title, description);
  if (emailFallback && validContactEmail) {
    const actions = document.createElement('div');
    actions.className = 'result-actions';
    const link = document.createElement('a');
    link.href = emailFallback;
    link.textContent = 'Open email app instead ↗';
    link.setAttribute('aria-label', 'Open your email application; you must press Send there');
    actions.append(link);
    formResult.append(actions);
  }
  formResult.hidden = false;
}

inquiryForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitButton.disabled) return;

  formFields.forEach(field => field.removeAttribute('aria-invalid'));
  const invalid = formFields.find(field => !field.checkValidity());
  if (invalid) {
    invalid.setAttribute('aria-invalid', 'true');
    invalid.focus();
    showInquiryResult('error', 'Please check your details.',
      'Complete the required fields and provide a valid email address.');
    return;
  }

  if (!validContactEmail) {
    showInquiryResult('error', 'Online inquiries are not configured yet.',
      'The company has not connected its inquiry email inbox. No message has been sent.');
    return;
  }

  const formData = new FormData(inquiryForm);
  // Silently reject automated spam that fills the invisible honeypot.
  if (String(formData.get('_honey') || '').trim()) return;

  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const type = String(formData.get('type') || '').trim();
  const message = String(formData.get('message') || '').trim();
  const subject = `New Trimonia Builders inquiry — ${type}`;
  const emailBody = `Hello Trimonia Builders,\n\nName: ${name}\nEmail: ${email}\nService: ${type}\n\nProject details:\n${message}`;
  const fallback = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;

  if (window.location.protocol === 'file:') {
    showInquiryResult('error', 'Open the website through a web server.',
      'Email submissions may fail when opening index.html directly. Publish the site or run a local HTTP server to test it. Nothing was sent.', fallback);
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Sending your inquiry…';
  inquiryForm.setAttribute('aria-busy', 'true');
  formResult.hidden = true;

  try {
    const payload = {
      name,
      email,
      service: type,
      message,
      _subject: subject,
      _template: 'table',
      _honey: '',
      _url: window.location.href.split('#')[0]
    };
    const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    // FormSubmit may return the success flag as a boolean or as a string.
    // A string 'false' MUST NOT be interpreted as truthy.
    const accepted = data.success === true || data.success === 'true';
    if (!response.ok || !accepted) {
      const reason = typeof data.message === 'string' ? data.message : '';
      throw new Error(reason || 'The form service did not accept this inquiry.');
    }

    showInquiryResult('success', 'Inquiry submitted.',
      'Your request has been accepted. If this is our first inquiry, the company must activate the receiving address before the email can be delivered.');
    inquiryForm.reset();
  } catch (error) {
    showInquiryResult('error', 'Your inquiry could not be sent.',
      `${error instanceof Error ? error.message : 'A connection error occurred.'} No delivery is confirmed. Please retry or use your email app instead.`,
      fallback);
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonHTML;
    inquiryForm.removeAttribute('aria-busy');
  }
});


// Eight-step renovation narrative: EXISTING HOME → COMPLETE TRANSFORMATION.
// Independent SVG layer transitions and controls; no rendering libraries.
const constructionStage = document.getElementById('construction-stage');
const phaseCount = document.getElementById('construction-phase-count');
const phaseTitle = document.getElementById('construction-phase-title');
const phaseDescription = document.getElementById('construction-phase-description');
const buildStepButtons = [...document.querySelectorAll('.build-step')];
const renovationLayers = [...constructionStage.querySelectorAll('.reno-layer')];
const playToggle = document.getElementById('construction-play-toggle');
const replayButton = document.getElementById('construction-replay');
const PHASES = [
  { title: 'The existing home', detail: 'A dated home with untapped potential.', ms: 2600 },
  { title: 'Assess & envision', detail: 'Study the layout, roof and possibilities.', ms: 2100 },
  { title: 'Strip out & prepare', detail: 'Remove worn finishes and prepare for upgrades.', ms: 2100 },
  { title: 'Roof transformation', detail: 'Replace the tired roof with durable protection.', ms: 2300 },
  { title: 'A fresh new facade', detail: 'New surfaces, finishes and architectural lines.', ms: 2200 },
  { title: 'Windows & doors', detail: 'Brighter spaces with modern glazing and entries.', ms: 2200 },
  { title: 'Exterior & landscaping', detail: 'Renew pathways, planting and outdoor details.', ms: 2100 },
  { title: 'Renovation complete', detail: 'The same home, completely reimagined.', ms: 4100 }
];
let currentBuildPhase = 0;
let buildRunning = !prefersReducedMotion.matches;
let buildInView = true;
let buildTimeout = null;

function showBuildPhase(phase) {
  currentBuildPhase = Math.max(0, Math.min(PHASES.length - 1, phase));
  constructionStage.dataset.buildPhase = String(currentBuildPhase);
  phaseCount.innerHTML = `${String(currentBuildPhase + 1).padStart(2, '0')} <span>/ 08</span>`;
  phaseTitle.textContent = PHASES[currentBuildPhase].title;
  phaseDescription.textContent = PHASES[currentBuildPhase].detail;

  renovationLayers.forEach(layer => layer.classList.toggle('is-built', currentBuildPhase >= Number(layer.dataset.unlock)));
  buildStepButtons.forEach((button, index) => {
    button.classList.toggle('is-current', index === currentBuildPhase);
    button.classList.toggle('is-complete', index < currentBuildPhase);
    if (index === currentBuildPhase) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}

function syncPlayToggle() {
  const running = buildRunning && !prefersReducedMotion.matches;
  playToggle.setAttribute('aria-label', running ? 'Pause renovation animation' : 'Play renovation animation');
  playToggle.title = running ? 'Pause animation' : 'Play animation';
  playToggle.innerHTML = running
    ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4v12m8-12v12"/></svg>'
    : '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4 16 10 6 16Z"/></svg>';
}

function stopBuildTimer() {
  if (buildTimeout !== null) {
    window.clearTimeout(buildTimeout);
    buildTimeout = null;
  }
}
function scheduleNextBuild() {
  stopBuildTimer();
  if (!buildRunning || !buildInView || document.hidden || prefersReducedMotion.matches) return;
  buildTimeout = window.setTimeout(() => {
    showBuildPhase((currentBuildPhase + 1) % PHASES.length);
    scheduleNextBuild();
  }, PHASES[currentBuildPhase].ms);
}

buildStepButtons.forEach(button => button.addEventListener('click', () => {
  buildRunning = false;
  showBuildPhase(Number(button.dataset.phase));
  stopBuildTimer();
  syncPlayToggle();
}));
playToggle.addEventListener('click', () => {
  if (prefersReducedMotion.matches) return;
  buildRunning = !buildRunning;
  syncPlayToggle();
  scheduleNextBuild();
});
replayButton.addEventListener('click', () => {
  showBuildPhase(0);
  buildRunning = !prefersReducedMotion.matches;
  syncPlayToggle();
  scheduleNextBuild();
});
if ('IntersectionObserver' in window) {
  const buildObserver = new IntersectionObserver(entries => {
    buildInView = entries[0]?.isIntersecting ?? true;
    scheduleNextBuild();
  }, { threshold: .08 });
  buildObserver.observe(constructionStage);
}
document.addEventListener('visibilitychange', scheduleNextBuild);
if (prefersReducedMotion.matches) {
  showBuildPhase(PHASES.length - 1);
  playToggle.disabled = true;
  playToggle.title = 'Autoplay is disabled by your reduced-motion preference';
  playToggle.setAttribute('aria-label', 'Animation disabled by reduced-motion preference');
} else showBuildPhase(0);
syncPlayToggle();
scheduleNextBuild();
