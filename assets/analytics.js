// 방문 통계 (Google Analytics 4). 실제 사이트에서만 동작하고 광고용 기능은 끔.
(function () {
  if (!/(^|\.)control-bit\.com$/.test(location.hostname)) return;
  var ID = 'G-VP3Y2LNFBR';
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);

  // 양식 전송을 마치고 돌아온 경우 = 문의 완료
  if (/[?&]sent=1(&|$)/.test(location.search)) gtag('event', 'generate_lead');

  document.addEventListener('inquiry:sent', function () { gtag('event', 'generate_lead'); });

  // 양식 보내기: 고른 분야와 예산만 기록 (이름·이메일·내용은 보내지 않음)
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'inquiryForm') return;
    var pick = function (g) { var i = e.target.querySelector('[data-g="' + g + '"]:checked'); return i ? i.value : '-'; };
    gtag('event', 'inquiry_submit', { inquiry_category: pick('category'), inquiry_budget: pick('budget') });
  });

  // 양식의 몇 단계까지 갔는지
  document.addEventListener('inquiry:step', function (e) { gtag('event', 'inquiry_step', { step: e.detail }); });

  // 홈 화면에서 재생한 영상 (개인정보 보호정책 시행일 2027-01-08부터 기록)
  document.addEventListener('video:play', function (e) { if (Date.now() >= Date.parse('2027-01-08T00:00:00+09:00')) gtag('event', 'video_play', { video_id: e.detail }); });

  // 문의로 이어지는 클릭
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href'), c = h.match(/[?&]c=(\w+)/);
    if (/tindie\.com/.test(h)) gtag('event', 'tindie_click', { link_page: location.pathname });
    else if (/^mailto:/.test(h)) gtag('event', 'email_click', { link_page: location.pathname });
    else if (/cost\.html#estimate$/.test(h) && !a.closest('.est-pop')) gtag('event', 'estimate_button_click', { link_page: location.pathname });
    else if (c) gtag('event', 'inquiry_open', { inquiry_category: c[1], link_page: location.pathname });
  });
})();
