// 문의 양식 파일 첨부: 고른 파일을 회사 구글 계정(tools/inquiry-files.gs)으로 보내 메일에 첨부함
(function () {
  // 구글 Apps Script 웹 앱 주소. 비워 두면 첨부 칸이 보이지 않음
  var URL_ = 'https://script.google.com/macros/s/AKfycbzVYvCLsTpzEBZ7tzOm5qAaNj0NNsPWpw931jcfed50EH-_IS4rjrBraIyjBFK7MsGyLw/exec';
  var MAX = 10 * 1024 * 1024, COUNT = 5;
  var OK = /\.(pdf|docx?|xlsx?|pptx?|hwpx?|txt|csv|jpe?g|png|gif|webp|heic|zip|dwg|dxf|step|stp|stl)$/i;
  var box = document.getElementById('fileField');
  if (!box || !URL_ || !window.FileReader || !window.fetch || !window.Promise) return;
  var en = document.documentElement.lang === 'en';
  var input = box.querySelector('input'), list = box.querySelector('ul'), warn = box.querySelector('.file-err');
  var picked = [], done = false;
  box.hidden = false;

  function mb(n) { return n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + 'KB' : (n / 1024 / 1024).toFixed(1) + 'MB'; }
  function total() { return picked.reduce(function (s, f) { return s + f.size; }, 0); }
  function draw() {
    list.textContent = '';
    picked.forEach(function (f, i) {
      var li = document.createElement('li'), name = document.createElement('span'), b = document.createElement('button');
      name.textContent = f.name + ' (' + mb(f.size) + ')';
      b.type = 'button'; b.textContent = en ? 'Remove' : '빼기';
      b.setAttribute('aria-label', f.name + ' ' + b.textContent);
      b.onclick = function () { picked.splice(i, 1); done = false; say(''); draw(); input.focus(); };
      li.appendChild(name); li.appendChild(b); list.appendChild(li);
    });
  }
  function say(t) { warn.textContent = t; warn.hidden = !t; }
  input.addEventListener('change', function () {
    var bad = [];
    Array.prototype.forEach.call(input.files, function (f) {
      if (picked.some(function (p) { return p.name === f.name && p.size === f.size; })) return;
      if (!OK.test(f.name)) bad.push(f.name + (en ? ': this file type cannot be attached. Please zip it.' : ': 첨부할 수 없는 형식입니다. ZIP으로 묶어 주세요.'));
      else if (!f.size) bad.push(f.name + (en ? ': the file is empty.' : ': 빈 파일입니다.'));
      else if (picked.length >= COUNT) bad.push(f.name + (en ? ': up to 5 files.' : ': 5개까지 첨부할 수 있습니다.'));
      else if (total() + f.size > MAX) bad.push(f.name + (en ? ': over 10 MB in total. Please email it to info@control-bit.com.' : ': 합계 10MB를 넘습니다. info@control-bit.com으로 보내 주세요.'));
      else { picked.push(f); done = false; }
    });
    input.value = '';
    say(bad.join('\n')); draw();
  });

  function read(f) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok({ name: f.name, data: String(r.result).split(',')[1] }); };
      r.onerror = no;
      r.readAsDataURL(f);
    });
  }
  window.inquiryFiles = {
    count: function () { return picked.length; },
    names: function () { return picked.map(function (f) { return f.name + ' (' + mb(f.size) + ')'; }).join(', '); },
    clear: function () { picked = []; done = false; say(''); draw(); },
    // 성공하면 true, 실패하면 false. 이미 보낸 파일은 다시 보내지 않음
    send: function (info) {
      if (done) return Promise.resolve(true);
      var stop = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (stop) stop.abort(); }, 120000);
      return Promise.all(picked.map(read)).then(function (files) {
        info.files = files;
        // text/plain이어야 브라우저가 사전 확인 요청 없이 구글로 보냄
        return fetch(URL_, { method: 'POST', body: JSON.stringify(info), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: stop ? stop.signal : undefined });
      }).then(function (r) { return r.json(); }).then(function (d) { done = d.ok === true; return done; })
        .catch(function () { return false; })
        .then(function (v) { clearTimeout(timer); return v; });
    }
  };
})();
