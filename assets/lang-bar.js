// 브라우저 언어에 한국어가 없는 방문자에게만 맨 위에 영어 안내 줄을 표시. 자동으로 넘기지는 않음.
(function () {
  var KEY = 'cb_english_bar_closed';
  var base = document.currentScript.src.replace(/lang-bar\.js.*$/, '');
  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  for (var i = 0; i < langs.length; i++) if (/^ko\b/i.test(langs[i])) return;
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}

  // 같은 내용의 영어 페이지가 있으면 그 페이지로, 없으면 영어 홈으로
  var alt = document.querySelector('link[rel="alternate"][hreflang="en"]');
  var href = alt ? base + '..' + alt.getAttribute('href').replace(/^https?:\/\/[^\/]+/, '') : base + '../en/';

  function show() {
    var st = document.createElement('style');
    st.textContent =
      '.en-bar { display: flex; align-items: center; background: #0a2540; color: #fff; font-size: 15px; line-height: 1.4; }' +
      '.en-bar a { flex: 1; padding: 12px 8px 12px 48px; text-align: center; color: #fff; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }' +
      '.en-bar button { flex: none; width: 48px; height: 44px; border: 0; background: none; color: #fff; font-size: 22px; line-height: 1; cursor: pointer; }' +
      '.en-bar a:focus-visible, .en-bar button:focus-visible { outline: 2px solid #fff; outline-offset: -4px; }';
    document.head.appendChild(st);
    var bar = document.createElement('div');
    bar.className = 'en-bar';
    bar.lang = 'en';
    bar.innerHTML = '<a>View this site in English</a><button type="button" aria-label="Close">×</button>';
    bar.querySelector('a').href = href;
    bar.querySelector('a').addEventListener('click', function () {
      if (window.dataLayer) (function () { window.dataLayer.push(arguments); })('event', 'english_bar_click', { link_page: location.pathname });
    });
    bar.querySelector('button').onclick = function () {
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      bar.remove();
      document.body.style.paddingTop = document.documentElement.style.scrollPaddingTop = '';
      if (menu) menu.style.marginTop = '';
    };
    // 상단 메뉴가 화면에 고정되어 있어 메뉴 안쪽 맨 위에 넣고, 늘어난 높이만큼 본문을 내림
    var head = document.querySelector('body > header') || document.body;
    head.insertBefore(bar, head.firstChild);
    var h = bar.offsetHeight + 'px';
    document.body.style.paddingTop = h;
    document.documentElement.style.scrollPaddingTop = h;
    // 휴대폰에서 펼치는 메뉴도 같은 높이만큼 내림
    var menu = document.querySelector('.nav-links');
    if (menu) menu.style.marginTop = getComputedStyle(menu).position === 'absolute' ? h : '';
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
