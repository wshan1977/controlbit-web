// 견적 문의 양식: 메일 제목에 분야·예산 표시, 전송 완료 안내
(function () {
  var form = document.getElementById('inquiryForm');
  if (form) form.addEventListener('submit', function () {
    var pick = function (g) { var e = form.querySelector('[data-g="' + g + '"]:checked'); return e ? e.value : '-'; };
    form.elements._subject.value = form.dataset.subject + ' ' + pick('category') + ' / ' + pick('budget');
  });
  // 홈에서 고른 분야(?c=)와 단계(?s=idea)를 미리 선택하고 다음 질문으로 이동
  var q = new URLSearchParams(location.search);
  var radio = form && Array.prototype.find.call(form.querySelectorAll('[data-k]'), function (e) { return e.dataset.k === q.get('c'); });
  if (radio) {
    radio.checked = true;
    if (q.get('s') === 'idea') form.querySelector('[data-g="stage"]').checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));   // 단계 양식이 관련 실적을 표시하도록 알림
    (form.querySelector('.step-bar') || radio.closest('fieldset')).scrollIntoView({ block: 'start', behavior: 'auto' });
    form.querySelector('textarea').focus({ preventScroll: true });
  }
  if (q.get('sent') === '1') {
    var msg = document.getElementById('sentMsg');
    msg.hidden = false;
    msg.scrollIntoView({ block: 'center' });
    history.replaceState(null, '', location.pathname);
  }
})();
