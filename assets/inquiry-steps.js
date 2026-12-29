// 문의 양식을 세 단계로 나눠 보여 줌. 스크립트가 없으면 원래 한 장짜리 양식이 그대로 나옴.
(function () {
  var form = document.getElementById('inquiryForm');
  if (!form) return;
  var en = document.documentElement.lang === 'en';
  var t = en ? {
    next: 'Next', back: 'Back', of: 'Step {n} of 3', name: ['What to build', 'Scope', 'Reply address'],
    pre: 'Related work: ',
    end: '<b>What you get back:</b> whether it is feasible, a suggested approach and the development scope. Sending this form is not a contract. Read our reply first, then decide.',
    p: { loc: 'LocationX locator and CB-UWB Anchor, both our own products', wear: 'motion fitness band, activity pattern smart band', imu: 'BLE wearable motion sensor, Moreco3 Serial', app: 'smart door lock with smartphone control, BLE gateway', power: 'wireless-charging motion sensor' }
  } : {
    next: '다음', back: '이전', of: '3단계 중 {n}단계', name: ['만들 제품', '예산과 일정', '회신받을 곳'],
    pre: '관련 개발 실적: ',
    end: '<b>회신에 담아 드리는 내용:</b> 개발 가능 여부, 권하는 구성, 개발 범위. 문의를 보내도 계약되는 것은 아닙니다. 회신을 보고 진행할지 정하시면 됩니다.',
    p: { loc: 'LocationX 로케이터, CB-UWB Anchor (직접 만들어 판매하는 제품)', wear: '모션인식 헬스 밴드, 활동패턴인식 스마트밴드', imu: 'BLE 웨어러블 모션센서, Moreco3 Serial', app: '스마트 도어락, BLE 게이트웨이', power: '방수·방진 무선충전 모션센서' }
  };
  var has = function (el, g) { return el.querySelector('[data-g="' + g + '"]'); };
  var parts = Array.prototype.filter.call(form.children, function (el) { return el.type !== 'hidden'; });
  var steps = [0, 1, 2].map(function () { var d = document.createElement('div'); d.className = 'step-in'; return d; });
  parts.forEach(function (el) {
    var i = has(el, 'category') || el.querySelector('#f-app') ? 0 : (has(el, 'stage') || has(el, 'budget') || has(el, 'when') ? 1 : 2);
    steps[i].appendChild(el);
  });

  var bar = document.createElement('div');
  bar.className = 'step-bar'; bar.tabIndex = -1;
  bar.innerHTML = '<p aria-live="polite"></p><i><b></b></i>';
  form.appendChild(bar);
  steps.forEach(function (d) { form.appendChild(d); });

  var proof = document.createElement('p');
  proof.className = 'step-proof'; proof.hidden = true;
  steps[0].querySelector('fieldset').appendChild(proof);
  var note = document.createElement('p');
  note.className = 'step-note'; note.innerHTML = t.end;
  steps[2].insertBefore(note, steps[2].firstChild);

  var now = 0;
  function btn(cls, text, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = fn; return b; }
  [0, 1].forEach(function (i) {
    var r = document.createElement('div'); r.className = 'step-nav';
    if (i) r.appendChild(btn('btn btn-ghost', t.back, function () { go(i - 1); }));
    r.appendChild(btn('btn btn-primary', t.next, next));
    steps[i].appendChild(r);
  });
  steps[2].appendChild(btn('step-back', '← ' + t.back, function () { go(1); }));

  function show(n) {
    now = n;
    steps.forEach(function (d, i) { d.hidden = i !== n; });
    bar.querySelector('p').textContent = t.of.replace('{n}', n + 1) + ' · ' + t.name[n];
    bar.querySelector('b').style.width = (n + 1) / 3 * 100 + '%';
  }
  function go(n) {
    show(n);
    bar.focus({ preventScroll: true });
    bar.scrollIntoView({ block: 'start', behavior: 'auto' });
    document.dispatchEvent(new CustomEvent('inquiry:step', { detail: n + 1 }));
  }
  function next() {
    var bad = Array.prototype.find.call(steps[now].querySelectorAll('input,textarea,select'), function (e) { return !e.checkValidity(); });
    if (bad) { bad.reportValidity(); return; }
    go(now + 1);
  }
  // 앞 단계에서 Enter를 누르면 전송 대신 다음 단계로
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && now < 2 && e.target.tagName === 'INPUT') { e.preventDefault(); next(); }
  });
  function showProof() {
    var r = form.querySelector('[data-g="category"]:checked'), s = r && t.p[r.dataset.k];
    proof.hidden = !s; proof.textContent = s ? t.pre + s : '';
  }
  form.addEventListener('change', showProof);
  show(0);
  // 홈에서 고른 분야는 inquiry.js가 뒤에 채우므로 그다음에 실적과 위치를 맞춤
  setTimeout(function () {
    showProof();
    if (form.querySelector('[data-g="category"]:checked')) bar.scrollIntoView({ block: 'start', behavior: 'auto' });
  }, 0);
})();
