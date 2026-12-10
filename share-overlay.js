/*
  Smart Paramedics - "Share this app" overlay
  Version: 3.1
  Integrity Checksum: 96357d1707605ac747c60000578b0cd44ab99edf19c21ceebca5459cd9e23098
  Generated: 2026-12-10

  Any element with a data-share-open attribute opens a full-screen overlay
  showing a large QR code for the app's address, with a "Back to site" button.
  The header is loaded after the page, so clicks are caught on the document.

  The QR code is a static image (qr-tools.svg), so it works offline and
  needs no external library. To point it at a different address, replace
  that file with a new QR code and update SHARE_URL_TEXT below.
*/
(function () {
  'use strict';

  var SHARE_URL_TEXT = 'tools.smartparamedics.au';

  var overlay = null;
  var backBtn = null;
  var opener = null;

  function build() {
    if (overlay) return;

    overlay = document.createElement('div');
    overlay.id = 'share-overlay';
    overlay.className = 'share-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'share-title');
    overlay.setAttribute('aria-hidden', 'true');

    // Static strings only, no user input
    overlay.innerHTML =
      '<div class="share-card">' +
        '<img class="share-logo" src="logo-full-teal.svg" alt="Smart Paramedics">' +
        '<h2 id="share-title" class="share-title"><i class="fas fa-arrow-up-from-bracket" aria-hidden="true"></i> Share this app</h2>' +
        '<p class="share-sub">Scan with a phone or tablet camera to open <strong>' + SHARE_URL_TEXT + '</strong></p>' +
        '<div class="share-qr-wrap"><img class="share-qr" src="qr-tools.svg" alt="QR code linking to https://' + SHARE_URL_TEXT + '"></div>' +
        '<button type="button" class="share-back"><i class="fas fa-arrow-left" aria-hidden="true"></i> Back to app</button>' +
      '</div>';

    document.body.appendChild(overlay);
    backBtn = overlay.querySelector('.share-back');

    backBtn.addEventListener('click', close);

    // Tapping the coloured background (outside the white card) also closes it
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
  }

  function isOpen() {
    return !!overlay && overlay.classList.contains('is-open');
  }

  function open(trigger) {
    build();
    opener = trigger || null;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    document.documentElement.classList.add('share-open');
    overlay.scrollTop = 0;
    backBtn.focus({ preventScroll: true });
  }

  function close() {
    if (!isOpen()) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('share-open');
    if (opener && typeof opener.focus === 'function') {
      opener.focus({ preventScroll: true });
    }
    opener = null;
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== document) {
      if (t.hasAttribute && t.hasAttribute('data-share-open')) {
        e.preventDefault();
        open(t);
        return;
      }
      t = t.parentNode;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      close();
    } else if (e.key === 'Tab') {
      // The "Back to site" button is the only control, so keep focus on it
      e.preventDefault();
      backBtn.focus({ preventScroll: true });
    }
  });

  // Build early so the QR image is already loaded when the button is tapped
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
