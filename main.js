/**
 * Custom Elastic Ease Out Back function
 * @param {number} t - Progress value from 0 to 1
 * @returns {number} - Eased value
 */
const c1 = 3.0; // High overshoot multiplier for a solid bump
const c3 = c1 + 1;

const easeOutBack = (t) => {
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// Expose globally for the browser
if (typeof window !== 'undefined') {
  window.easeOutBack = easeOutBack;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { easeOutBack };
}


// Anti-Clickjacking: Frame-busting script
// Defense-in-depth alongside X-Frame-Options and HTTP CSP frame-ancestors
if (typeof window !== 'undefined' && window.top !== window.self) {
  if (typeof document !== 'undefined' && document.documentElement && document.documentElement.style) {
    document.documentElement.style.display = 'none';
  }
  try {
    window.top.location = window.self.location;
  } catch (_) {
    // Sandboxed cross-origin frame blocked top navigation; content stays hidden
  }
}

const SAFE_IMAGE_PATH = /^(?:\.?\/)?images\/[a-zA-Z0-9._/-]+$/;

function isSafeImagePath(src) {
  return typeof src === 'string' && SAFE_IMAGE_PATH.test(src) && !src.includes('..');
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * 1. Mobile Navigation Toggle
 */
function initMobileNav() {
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  const navLinkItems = document.querySelectorAll('.nav-link');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close mobile menu when a nav link is clicked
    navLinkItems.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          navLinks.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }
}

/**
 * 2. Hyper-Fast Scroll to Top with Elastic Bump (Logo click)
 */
function initScrollToTop() {
  const navLogos = document.querySelectorAll('.nav-logo');
  let activeFrameId = null;

  navLogos.forEach(logo => {
    logo.addEventListener('click', (e) => {
      // If the link points to index.html and we're NOT on the homepage, let standard navigation happen
      const href = logo.getAttribute('href');
      const isIndexPage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
      if ((href === 'index.html' || href === 'index.html#top') && !isIndexPage) {
        return;
      }

      e.preventDefault();

      const startY = window.scrollY;
      if (startY <= 0) return;

      if (prefersReducedMotion()) {
        window.scrollTo(0, 0);
        return;
      }

      if (activeFrameId !== null) {
        cancelAnimationFrame(activeFrameId);
      }

      const duration = 500;
      let startTime = null;

      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = timestamp - startTime;
        const t = Math.min(progress / duration, 1);

        const easedT = easeOutBack(t);
        const targetY = startY * (1 - easedT);

        if (targetY < 0) {
          window.scrollTo(0, 0);
          document.body.style.transform = `translateY(${Math.min(-targetY, 32)}px)`;
        } else {
          window.scrollTo(0, targetY);
          document.body.style.transform = '';
        }

        if (progress < duration) {
          activeFrameId = requestAnimationFrame(step);
        } else {
          window.scrollTo(0, 0);
          document.body.style.transform = '';
          activeFrameId = null;
        }
      };

      activeFrameId = requestAnimationFrame(step);
    });
  });
}

/**
 * 3. Interactive Typographic List (GPU-Composited Cursor Reveal)
 */
function initCursorReveal() {
  if (typeof window.matchMedia === 'function' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    return;
  }

  const kineticList = document.querySelector('.portfolio-kinetic-list');
  const cursorImg = document.getElementById('cursor-reveal-img');

  if (kineticList && cursorImg) {
    const items = kineticList.querySelectorAll('.kinetic-item');
    let rafId = null;
    let pointerX = 0;
    let pointerY = 0;

    const updatePosition = () => {
      cursorImg.style.setProperty('--cursor-x', `${pointerX}px`);
      cursorImg.style.setProperty('--cursor-y', `${pointerY}px`);
      rafId = null;
    };

    kineticList.addEventListener('mousemove', (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (rafId === null) {
        rafId = requestAnimationFrame(updatePosition);
      }
    }, { passive: true });

    items.forEach(item => {
      item.addEventListener('mouseenter', () => {
        const imgSrc = item.getAttribute('data-image');
        if (isSafeImagePath(imgSrc)) {
          cursorImg.style.backgroundImage = `url("${imgSrc}")`;
          cursorImg.classList.add('is-active');
        }
      });

      item.addEventListener('mouseleave', () => {
        cursorImg.classList.remove('is-active');
      });
    });
  }
}

/**
 * 4. Portfolio Lightbox Modal (Adapted for Kinetic List)
 */
function initPortfolioLightbox() {
  const kineticItems = document.querySelectorAll('.kinetic-item');
  const modal = document.getElementById('portfolio-modal');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalClose = document.getElementById('modal-close');
  const modalOverlay = document.getElementById('modal-overlay');

  if (modal) {
    let lastFocusedItem = null;

    const closeModal = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocusedItem && typeof lastFocusedItem.focus === 'function') {
        lastFocusedItem.focus();
      }
      lastFocusedItem = null;
    };

    kineticItems.forEach(item => {
      // Use cursor pointer to indicate clickability
      item.style.cursor = 'pointer';

      // Cache child element references; read textContent at open time so language switches stay in sync
      const imgSrc = item.getAttribute('data-image');
      const titleEl = item.querySelector('.kinetic-title');
      const descEl = item.querySelector('.kinetic-desc');

      const openModal = () => {
        const titleText = titleEl ? titleEl.textContent : '';
        const descText = descEl ? descEl.textContent : '';

        if (imgSrc) {
          modalImg.src = imgSrc;
          modalImg.alt = titleText;
        }
        modalTitle.textContent = titleText;
        if (modalDesc) {
          modalDesc.textContent = descText;
        }

        lastFocusedItem = item;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (modalClose && typeof modalClose.focus === 'function') {
          modalClose.focus();
        }
      };

      item.addEventListener('click', openModal);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal();
        }
      });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

    // Also close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }
}

/**
 * 5. Copy Email Button (Contact Page)
 */
function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  if (!copyBtn) return;

  let resetTimer = null;

  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.getAttribute('data-email') || 'hello@collarworkdesign.com';
    const labelSpan = copyBtn.querySelector('span');
    const isFrench = document.documentElement.lang.startsWith('fr');
    const copiedText = isFrench ? 'Courriel copié !' : 'Email Copied!';
    const defaultText = isFrench ? 'Copier le courriel' : 'Copy Email';

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = email;
        tempInput.setAttribute('readonly', '');
        tempInput.setAttribute('aria-hidden', 'true');
        tempInput.className = 'sr-only-copy';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }

      if (labelSpan) labelSpan.textContent = copiedText;
      copyBtn.classList.add('is-copied');

      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (labelSpan) labelSpan.textContent = defaultText;
        copyBtn.classList.remove('is-copied');
      }, 2000);
    } catch (_) {
      // Fallback: leave mailto link accessible if clipboard access is denied
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initScrollToTop();
  initCursorReveal();
  initPortfolioLightbox();
  initCopyEmail();
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    easeOutBack,
    initPortfolioLightbox,
    isSafeImagePath
  };
}
