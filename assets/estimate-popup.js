// 예상 견적 안내 카드: 3초 뒤 오른쪽 아래에 표시. '오늘 하루 보지 않기'를 체크하고 닫으면 자정까지 숨김.
// 휴대폰에서는 화면의 버튼을 가려서 띄우지 않음.
(function () {
  var KEY = 'cb_estimate_hide_until';
  var base = document.currentScript.src.replace(/estimate-popup\.js.*$/, '');
  if (window.matchMedia && matchMedia('(max-width: 600px), (max-height: 500px)').matches) return;
  try { if (Date.now() < Number(localStorage.getItem(KEY) || 0)) return; } catch (e) {}

  var st = document.createElement('style');
  st.textContent =
    '.est-pop { position: fixed; right: 20px; bottom: 20px; z-index: 999; width: 330px; background: #fff; box-shadow: 0 18px 50px rgba(10, 37, 64, .28); animation: estPop .4s ease-out; }' +
    '@keyframes estPop { from { opacity: 0; transform: translateY(20px); } }' +
    '.est-pop-top { display: flex; align-items: flex-end; gap: 14px; background: #faf9f9; }' +
    '.est-pop-top img { display: block; flex: none; width: 165px; height: 112px; object-fit: cover; }' +
    '.est-pop-top strong { font-size: 16px; line-height: 1.45; letter-spacing: -0.03em; color: var(--navy); padding-bottom: 18px; white-space: nowrap; }' +
    '.est-pop-in { padding: 16px 20px 14px; }' +
    '.est-pop-in p { font-size: 15px; line-height: 1.6; margin-bottom: 14px; word-break: keep-all; }' +
    '.est-pop-in .btn { width: 100%; justify-content: center; }' +
    '.est-pop-in label { display: inline-flex; align-items: center; gap: 7px; margin-top: 12px; font-size: 13.5px; color: var(--text); cursor: pointer; }' +
    '.est-pop-x { position: absolute; top: 0; right: 0; width: 40px; height: 40px; border: 0; background: none; font-size: 24px; line-height: 40px; color: var(--navy); cursor: pointer; }' +
    '@media (prefers-reduced-motion: reduce) { .est-pop { animation: none; } }';
  document.head.appendChild(st);

  var box = document.createElement('aside');
  box.className = 'est-pop';
  box.setAttribute('aria-label', '예상 견적 안내');
  box.innerHTML =
    '<button type="button" class="est-pop-x" aria-label="닫기">×</button>' +
    '<div class="est-pop-top"><img src="' + base + 'consultant.webp?v=1" width="165" height="112" alt="" /><strong>만들고 싶은 제품,<br />얼마나 들까요?</strong></div>' +
    '<div class="est-pop-in"><p>세 가지를 고르고 이메일을 적으시면 예상 금액대가 바로 나옵니다.</p>' +
    '<a class="btn btn-primary" href="' + base + '../services/cost.html#estimate">예상 개발 견적 알아보기</a>' +
    '<label><input type="checkbox" />오늘 하루 보지 않기</label></div>';
  box.querySelector('.est-pop-x').onclick = function () {
    if (box.querySelector('input').checked) {
      var t = new Date(); t.setHours(24, 0, 0, 0);
      try { localStorage.setItem(KEY, String(t.getTime())); } catch (e) {}
    }
    box.remove();
  };
  box.querySelector('a').addEventListener('click', function () {
    if (window.dataLayer) (function () { window.dataLayer.push(arguments); })('event', 'estimate_popup_click', { link_page: location.pathname });
  });
  setTimeout(function () { document.body.appendChild(box); }, 3000);
})();
