const test = require('node:test');
const assert = require('node:assert');

// Mock browser globals
global.window = {
  addEventListener: () => {},
  scrollTo: () => {},
  location: { pathname: '/' }
};
global.document = {
  addEventListener: () => {},
  querySelectorAll: () => [],
  getElementById: () => null,
  body: { style: {} }
};

// We need to provide a more functional mock for querySelectorAll to simulate kinetic items
let modalImg = { src: '' };
let modalTitle = { textContent: '' };
let modalDesc = { textContent: '' };
let modalClose = { addEventListener: () => {} };
let modalOverlay = { addEventListener: () => {} };

const { initPortfolioLightbox } = require('../main.js');

test('Portfolio Lightbox Initialization (Unit)', async (t) => {
  await t.test('should attach click listeners to kinetic items and populate modal', () => {
    let clickHandler = null;
    let keydownHandler = null;
    const titleNode = { textContent: 'Test Title' };
    const descNode = { textContent: 'Test Description' };
    const item = {
      style: {},
      getAttribute: (attr) => {
        if (attr === 'data-image') return 'test-image.jpg';
        return null;
      },
      querySelector: (selector) => {
        if (selector === '.kinetic-title') return titleNode;
        if (selector === '.kinetic-desc') return descNode;
        return null;
      },
      addEventListener: (event, handler) => {
        if (event === 'click') clickHandler = handler;
        if (event === 'keydown') keydownHandler = handler;
      }
    };

    global.document.querySelectorAll = (selector) => {
      if (selector === '.kinetic-item') return [item];
      return [];
    };

    const modal = {
      classList: {
        add: (cls) => modal.classes.push(cls),
        remove: (cls) => {
          const index = modal.classes.indexOf(cls);
          if (index > -1) modal.classes.splice(index, 1);
        },
        contains: (cls) => modal.classes.includes(cls)
      },
      classes: [],
      setAttribute: (name, val) => { modal.attrs[name] = val; },
      attrs: {}
    };

    global.document.getElementById = (id) => {
      if (id === 'portfolio-modal') return modal;
      if (id === 'modal-img') return modalImg;
      if (id === 'modal-title') return modalTitle;
      if (id === 'modal-desc') return modalDesc;
      if (id === 'modal-close') return modalClose;
      if (id === 'modal-overlay') return modalOverlay;
      return null;
    };

    initPortfolioLightbox();

    assert.strictEqual(item.style.cursor, 'pointer');
    assert.ok(clickHandler, 'Click handler should be attached');
    assert.ok(keydownHandler, 'Keydown handler should be attached');

    // Trigger click
    clickHandler();

    assert.strictEqual(modalImg.src, 'test-image.jpg');
    assert.strictEqual(modalTitle.textContent, 'Test Title');
    assert.strictEqual(modalDesc.textContent, 'Test Description');
    assert.ok(modal.classes.includes('is-open'));
    assert.strictEqual(modal.attrs['aria-hidden'], 'false');
    assert.strictEqual(global.document.body.style.overflow, 'hidden');

    // Simulate language switch updating DOM textContent, then reopen via keyboard
    titleNode.textContent = 'Titre Test';
    descNode.textContent = 'Description Test';
    let prevented = false;
    keydownHandler({ key: 'Enter', preventDefault: () => { prevented = true; } });
    assert.strictEqual(prevented, true);
    assert.strictEqual(modalTitle.textContent, 'Titre Test');
    assert.strictEqual(modalDesc.textContent, 'Description Test');
  });
});
