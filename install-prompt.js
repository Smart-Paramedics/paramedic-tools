/*
  Smart Paramedics - "Add to Home Screen" prompt
  Version: 3.1
  Integrity Checksum: e5431cffa17bf78aea08947a8fcc16639b7d0418f54decf517c6fbc0590e678b
  Generated: 2026-12-10

  Shows a floating flag with an arrow pointing at the browser button the
  user needs to tap, ONLY when:
    - the page is open in a normal browser (not launched from the home screen), and
    - the device is an iPhone, iPad or Android phone/tablet.
  Desktop browsers never see it.

  Testing on a desktop: add ?installprompt=ipad (or iphone, iphone-other,
  ipad-other, android, samsung) to any page URL. Forced previews ignore
  the "dismissed" setting.

  Dismissal is remembered on the device for SNOOZE_DAYS (stored as a single
  timestamp in localStorage; no patient or clinical data is involved).
*/
(function () {
  'use strict';

  var SNOOZE_DAYS = 30;
  var STORAGE_KEY = 'sp-install-dismissed';

  // Little "button" chips used inside the steps
  var SHARE = '<span class="ib-key"><i class="fa-solid fa-arrow-up-from-bracket" aria-hidden="true"></i></span>';
  var DOTS  = '<span class="ib-key">&bull;&bull;&bull;</span>';
  var KEBAB = '<span class="ib-key">&#8942;</span>';
  var BURGER = '<span class="ib-key">&#9776;</span>';

  /*
    Per-device settings (edit wording and arrow position here)
      edge:  'top' | 'bottom'  - which screen edge the flag sits on
      align: 'right' | 'center'
      arrow: 'center' | number (px from the flag's right edge) | null (no arrow)
             The arrow points up when edge is 'top', down when 'bottom'.
  */
  var MESSAGES = {
    'ipad': {
      title: 'Install on your iPad',
      edge: 'top', align: 'right', arrow: 98,
      steps: [
        'Tap <strong>Share</strong> ' + SHARE + ' in the toolbar up here (or under ' + DOTS + ')',
        'Tap <strong>Add to Home Screen</strong>',
        'Tap <strong>Add</strong>'
      ]
    },
    'iphone': {
      title: 'Install on your iPhone',
      edge: 'bottom', align: 'center', arrow: 'center',
      steps: [
        'Tap <strong>Share</strong> ' + SHARE + ' down here (or under ' + DOTS + ')',
        'Scroll, then tap <strong>Add to Home Screen</strong>',
        'Tap <strong>Add</strong>'
      ]
    },
    // iPhone/iPad using Chrome, Firefox, Edge or an in-app browser
    'ios-other': {
      title: 'Install on your Home Screen',
      edge: 'bottom', align: 'center', arrow: null,
      steps: [
        'Open this page in <strong>Safari</strong>',
        'Tap <strong>Share</strong> ' + SHARE + ' (or ' + DOTS + ' then Share)',
        'Tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>'
      ]
    },
    'android': {
      title: 'Install on your Home Screen',
      edge: 'top', align: 'right', arrow: 14,
      steps: [
        'Tap the ' + KEBAB + ' menu up here',
        'Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>',
        'Tap <strong>Add</strong> / <strong>Install</strong>'
      ]
    },
    'samsung': {
      title: 'Install on your Home Screen',
      edge: 'bottom', align: 'right', arrow: 14,
      steps: [
        'Tap the ' + BURGER + ' menu down here',
        'Tap <strong>Add page to</strong>, then <strong>Home screen</strong>',
        'Confirm'
      ]
    }
  };

  // ---- Detection -------------------------------------------------------------
  // Returns a key of MESSAGES, or null if no prompt should be shown.
  function detect(env) {
    if (env.standalone) return null; // already running as a saved web app

    var ua = env.ua || '';
    var isIPhone = /iPhone|iPod/.test(ua);
    // iPadOS 13+ reports itself as a Mac, so look for a touch screen on "MacIntel"
    var isIPad = /iPad/.test(ua) || (env.platform === 'MacIntel' && env.touchPoints > 1);
    var isAndroid = /Android/.test(ua);

    if (isIPhone || isIPad) {
      var isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua) || !/Safari\//.test(ua);
      if (isOtherBrowser) return 'ios-other';
      return isIPad ? 'ipad' : 'iphone';
    }
    if (isAndroid) return /SamsungBrowser/.test(ua) ? 'samsung' : 'android';
    return null; // desktop
  }

  function isStandalone() {
    if (window.navigator.standalone === true) return true; // iOS home-screen app
    if (window.matchMedia) {
      return window.matchMedia('(display-mode: standalone)').matches ||
             window.matchMedia('(display-mode: fullscreen)').matches ||
             window.matchMedia('(display-mode: minimal-ui)').matches;
    }
    return false;
  }

  // ---- Snooze storage (never throws: storage can be blocked) -----------------
  function isSnoozed() {
    try {
      var t = parseInt(localStorage.getItem(STORAGE_KEY), 10);
      return !isNaN(t) && (Date.now() - t) < SNOOZE_DAYS * 24 * 60 * 60 * 1000;
    } catch (e) { return false; }
  }
  function snooze() {
    try { localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch (e) { /* ignore */ }
  }

  // ---- Flag ------------------------------------------------------------------
  function show(key) {
    var msg = MESSAGES[key];
    if (!msg || document.getElementById('install-flag')) return;

    var flag = document.createElement('div');
    flag.id = 'install-flag';
    flag.className = 'install-flag';
    flag.setAttribute('role', 'dialog');
    flag.setAttribute('aria-label', 'How to add this to your Home Screen');
    flag.setAttribute('data-edge', msg.edge);
    flag.setAttribute('data-align', msg.align);

    var html = '';
    if (msg.arrow !== null) {
      html += '<span class="ib-arrow" aria-hidden="true"></span>';
      if (typeof msg.arrow === 'number') {
        flag.style.setProperty('--ib-arrow-right', msg.arrow + 'px');
      } else {
        flag.setAttribute('data-arrow-center', '');
      }
    }
    html += '<button type="button" class="ib-close" aria-label="Dismiss">&#10005;</button>' +
            '<div class="ib-head"><i class="fa-solid fa-mobile-screen-button" aria-hidden="true"></i> ' + msg.title + '</div>' +
            '<ol class="ib-steps">';
    msg.steps.forEach(function (s, i) {
      html += '<li><span class="ib-num">' + (i + 1) + '</span><span class="ib-text">' + s + '</span></li>';
    });
    html += '</ol>';
    flag.innerHTML = html; // static strings defined above, no user input

    flag.querySelector('.ib-close').addEventListener('click', function () {
      snooze();
      if (flag.parentNode) flag.parentNode.removeChild(flag);
    });

    document.body.appendChild(flag);
  }

  function init() {
    var forced = null;
    try { forced = new URLSearchParams(window.location.search).get('installprompt'); } catch (e) { /* ignore */ }

    if (forced) {
      if (forced === 'iphone-other' || forced === 'ipad-other') forced = 'ios-other';
      show(forced);
      return;
    }

    if (isSnoozed()) return;

    var key = detect({
      ua: navigator.userAgent,
      platform: navigator.platform,
      touchPoints: navigator.maxTouchPoints || 0,
      standalone: isStandalone()
    });
    if (key) show(key);
  }

  // Exposed only so detection can be tested from the console
  window.SPInstallPrompt = { detect: detect };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
