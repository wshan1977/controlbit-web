// 견적 문의 양식: 메일 제목에 분야·예산 표시, 전송 완료 안내
(function () {
  var form = document.getElementById('inquiryForm');
  if (form) form.addEventListener('submit', function (e) {
    var pick = function (g) { var e = form.querySelector('[data-g="' + g + '"]:checked'); return e ? e.value : '-'; };
    form.elements.subject.value = form.dataset.subject + ' ' + pick('category') + ' / ' + pick('budget');
    if (!window.fetch || !window.FormData) return;   // 아주 오래된 브라우저는 예전 방식으로 전송
    e.preventDefault();
    send();
  });

  // 페이지를 떠나지 않고 전송. 실패하면 적은 내용을 그대로 두고 다시 보내거나 메일로 연락하게 안내
  var en = document.documentElement.lang === 'en', busy = false;
  function send() {
    if (busy) return;
    busy = true;
    var b = form.querySelector('button[type=submit]'), label = b.textContent, err = document.getElementById('sendErr');
    if (!err) {
      err = document.createElement('p'); err.id = 'sendErr'; err.className = 'send-err'; err.setAttribute('role', 'alert');
      b.parentNode.insertBefore(err, b.nextSibling);
    }
    err.hidden = true;
    b.disabled = true; b.textContent = en ? 'Sending…' : '보내는 중…';
    var data = new FormData(form);
    data.delete('redirect');
    // 한글 항목 이름이 깨지지 않게 JSON으로 보냄. 비어 있는 항목은 뺌
    var json = {};
    data.forEach(function (v, k) { if (v) json[k] = v; });
    var stop = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (stop) stop.abort(); }, 25000);
    fetch(form.action, {
      method: 'POST', body: JSON.stringify(json), headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: stop ? stop.signal : undefined
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (String(d.success) !== 'true') throw new Error(d.message || 'failed');
      var msg = document.getElementById('sentMsg');
      form.hidden = true; form.reset();
      msg.hidden = false; msg.tabIndex = -1;
      msg.scrollIntoView({ block: 'center' }); msg.focus({ preventScroll: true });
      document.dispatchEvent(new CustomEvent('inquiry:sent'));
    }).catch(function () {
      err.innerHTML = (en
        ? 'We could not confirm that your inquiry was sent. What you wrote is still here. You can send the same details from your own email.<br /><a class="mail-btn">Send by email</a>'
        : '문의가 전송되었는지 확인하지 못했습니다. 적으신 내용은 그대로 있습니다. 아래 버튼을 누르면 같은 내용이 담긴 메일이 열립니다.<br /><a class="mail-btn">메일로 보내기</a>') +
        '<span>' + (en ? 'Or write to info@control-bit.com, +82-32-343-4658' : '메일이 열리지 않으면 info@control-bit.com 또는 032-343-4658로 연락해 주세요.') + '</span>';
      var lines = [];
      data.forEach(function (v, k) { if (v && !/^(access_key|subject|from_name|botcheck)$/.test(k)) lines.push(k + ': ' + v); });
      err.querySelector('.mail-btn').href = 'mailto:info@control-bit.com?subject=' + encodeURIComponent(form.elements.subject.value) +
        '&body=' + encodeURIComponent(lines.join('\r\n').slice(0, 1200));
      err.hidden = false;
    }).then(function () { clearTimeout(timer); busy = false; b.disabled = false; b.textContent = label; });
  }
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
