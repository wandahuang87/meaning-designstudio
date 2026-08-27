/* Meaning by W - Design Studio
   English layer for US customers (meaning.cali).
   Activates ONLY when loaded with ?lang=en so the
   bilingual Taiwan version stays untouched. */
(function () {
  'use strict';
  try {
    if (new URLSearchParams(location.search).get('lang') !== 'en') return;
  } catch (e) { return; }

  var US_EMAIL = 'meaningcali@gmail.com';

  var MAP = {
    '\u4E2D\u6587\u96C5\u7DFB': 'Chinese Serif',
    '\u4E2D\u6587\u7C21\u7D04': 'Chinese Sans',
    '\u60F3\u8981\u5176\u4ED6\u984F\u8272\uFF1F\u9EDE\u5F69\u8272\u5713\u5708\u81EA\u8A02': ''
  };

  var CJK = /[\u3000-\u303F\u3400-\u4DBF\u4E00-\u9FFF\uFF00-\uFFEF]/;
  var CJK_G = /[\u3000-\u303F\u3400-\u4DBF\u4E00-\u9FFF\uFF00-\uFFEF]/g;
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, CANVAS: 1, TEXTAREA: 1 };

  function englishify(raw) {
    var t = raw.trim();
    if (!t) return null;
    if (Object.prototype.hasOwnProperty.call(MAP, t)) return MAP[t];
    if (!CJK.test(t)) return null;
    var i = t.search(CJK), out;
    if (i === 0) {
      out = t.replace(CJK_G, '').replace(/\s{2,}/g, ' ').trim();
      if (!out) return t.length <= 2 ? null : '';
    } else {
      out = t.slice(0, i).trim();
    }
    return out.replace(/[\u00B7\u2013\u2014\-\/|,]+$/, '').trim();
  }

  var busy = false;

  function walk(node) {
    if (!node) return;
    for (var c = node.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) {
        if (c.nodeValue && CJK.test(c.nodeValue)) {
          var out = englishify(c.nodeValue);
          if (out !== null) c.nodeValue = out;
        }
      } else if (c.nodeType === 1 && !SKIP_TAGS[c.nodeName]) {
        walk(c);
      }
    }
  }

  function attrs(root) {
    if (!root || !root.querySelectorAll) return;
    ['placeholder', 'title', 'aria-label'].forEach(function (a) {
      Array.prototype.forEach.call(root.querySelectorAll('[' + a + ']'), function (el) {
        var val = el.getAttribute(a);
        if (!val || !CJK.test(val)) return;
        var out = englishify(val);
        if (out !== null) el.setAttribute(a, out);
      });
    });
  }

  function contacts(root) {
    if (!root || !root.querySelectorAll) return;
    Array.prototype.forEach.call(root.querySelectorAll('a[href]'), function (a) {
      var h = a.getAttribute('href') || '';
      if (h.indexOf('lin.ee') > -1) {
        a.setAttribute('href', 'mailto:' + US_EMAIL);
        a.removeAttribute('target');
        a.textContent = 'Email us \u00B7 ' + US_EMAIL;
      } else if (h.indexOf('meaningtaiwan@gmail.com') > -1) {
        a.setAttribute('href', 'mailto:' + US_EMAIL);
        a.textContent = 'Email us directly \u00B7 ' + US_EMAIL;
      } else if (h.indexOf('meaningtaiwan.info') > -1) {
        a.setAttribute('href', 'https://meaning-cali.pages.dev');
      }
    });
  }

  function run() {
    if (busy) return;
    busy = true;
    try { walk(document.body); attrs(document.body); contacts(document.body); }
    catch (e) {}
    busy = false;
  }

  function start() {
    run();
    document.documentElement.setAttribute('lang', 'en');
    try {
      var mo = new MutationObserver(function () { if (!busy) run(); });
      mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
