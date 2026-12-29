// 예상 비용 확인. 금액은 아래 BASE, ADD만 고치면 됨 (단위: 만 원). 고객이 받은 금액과 달라지므로 신중히 고칠 것
(function () {
  var BASE = { f: ['펌웨어만 개발', 300, 500], p: ['회로·기판·펌웨어, 시제품까지', 500, 1000] };
  var ADD = { a: ['스마트폰 앱', 500, 1000], c: ['케이스 (3D 프린팅 시제품)', 500, 1000] };

  function won(n) { return n % 1000 ? n.toLocaleString('ko-KR') + '만' : n / 1000 + '천만'; }
  // 'pa' = 시제품까지 + 앱
  function calc(code) {
    if (!/^[fp]a?c?$/.test(code || '')) return null;
    var rows = code.split('').map(function (k) { return BASE[k] || ADD[k]; });
    var sum = function (i) { return rows.reduce(function (s, r) { return s + r[i]; }, 0); };
    return { rows: rows, what: rows.map(function (r) { return r[0]; }).join(' + '), range: won(sum(1)) + '~' + won(sum(2)) + ' 원' };
  }
  function track(name, data) {
    if (window.dataLayer) (function () { window.dataLayer.push(arguments); })('event', name, data);
  }

  // 비용 페이지: 고른 항목으로 금액대 표시
  var form = document.getElementById('estForm');
  if (form) {
    var out = document.getElementById('estOut'), link = document.getElementById('estLink'), code = '';
    var show = function () {
      code = ['base', 'app', 'case'].map(function (n) { var e = form.querySelector('[name="' + n + '"]:checked'); return e ? e.value : ''; }).join('');
      var r = calc(code);
      document.getElementById('estSum').textContent = r.range;
      document.getElementById('estRows').innerHTML = r.rows.map(function (x) {
        return '<li><span>' + x[0] + '</span><span>' + won(x[1]) + '~' + won(x[2]) + ' 원</span></li>';
      }).join('');
      link.href = '../contact.html?e=' + code;
      out.hidden = false;
    };
    // 이메일과 고른 내용을 회사 메일로 전달. 같은 주소는 한 번만 보내고, 전송에 실패해도 금액은 보여 줌
    var sent = '';
    var send = function () {
      var f = form.elements, mail = f.email.value.trim(), key = mail + f.ad.checked, r = calc(code);
      try { sessionStorage.setItem('estMail', mail); } catch (x) {}
      if (key === sent || !window.fetch) return;
      sent = key;
      var d = {
        access_key: '439b7303-9d7b-403a-9386-75a9016dff6d', from_name: 'control-bit.com',
        subject: '[예상 비용 확인] ' + r.range, '고른 내용': r.what, '보여준 금액': r.range + ' (부가세 별도)', email: mail,
        '개인정보 동의': '동의', '광고성 이메일 수신': f.ad.checked ? '동의' : '동의 안 함 (광고 메일 발송 금지)'
      };
      if (f.botcheck.checked) d.botcheck = 'true';
      fetch('https://api.web3forms.com/submit', {
        method: 'POST', body: JSON.stringify(d), keepalive: true, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }
      }).then(function (x) { return x.json(); }).then(function (x) { if (String(x.success) !== 'true') sent = ''; }).catch(function () { sent = ''; });
    };
    form.hidden = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      show();
      send();
      out.scrollIntoView({ block: 'nearest' });
      track('estimate_view', { estimate_type: code });
    });
    form.addEventListener('change', function () { if (!out.hidden) show(); });
    link.addEventListener('click', function () { track('estimate_to_inquiry', { estimate_type: code }); });
  }

  // 문의 양식: 확인한 금액대를 보여 주고 메일에도 포함
  var inq = document.getElementById('inquiryForm'), got = inq && calc(new URLSearchParams(location.search).get('e'));
  if (got) {
    var i = document.createElement('input');
    i.type = 'hidden'; i.name = '확인한 예상 비용'; i.value = got.range + ', 부가세 별도 (' + got.what + ')';
    inq.appendChild(i);
    var p = document.createElement('p');
    p.className = 'est-note';
    p.innerHTML = '확인하신 예상 비용 <b>' + got.range + '</b> (부가세 별도)<span>' + got.what + '. 이 내용은 문의에 함께 전달됩니다.</span>';
    inq.insertBefore(p, inq.firstChild);
    try { document.getElementById('f-email').value = sessionStorage.getItem('estMail') || ''; } catch (x) {}
    document.addEventListener('inquiry:sent', function () { i.remove(); });
    p.scrollIntoView({ block: 'center', behavior: 'auto' });
  }
})();
