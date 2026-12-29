// LocationX 실시간 데모 안내 — 페이지를 열 때마다 화면 오른쪽 아래에 작은 카드로 띄운다.
// 화면을 가리는 팝업 대신 비차단 카드: 3초 뒤 나타난다. 닫기만 하면 다음 페이지에서 다시 뜨고,
// [오늘 하루 보지 않기]를 체크하고 닫으면 오늘 자정까지 안 뜬다.
(function () {
  var DEMO_URL = 'https://wshan1977.github.io/locationx/live.html';
  var KEY = 'lx_live_teaser_hide_until';   // 값 = 다시 보여 줄 시각(ms) — 예전 7일 키(lx_live_teaser_closed)는 쓰지 않음
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var base = (document.currentScript && document.currentScript.src || '').replace(/live-teaser\.js.*$/, '');

  // 주소에 ?live 또는 #live 를 붙이면 '오늘 하루 보지 않기'를 했어도 보여 준다 (확인·시연용)
  var force = /[?&#]live\b/.test(location.search + location.hash);
  // 휴대폰에서는 문의·예상 비용 버튼을 가려서 띄우지 않음
  if (!force && window.matchMedia && matchMedia('(max-width: 600px), (max-height: 500px)').matches) return;
  try {
    if (!force && Date.now() < Number(localStorage.getItem(KEY) || 0)) return;
  } catch (e) { /* 저장소를 못 쓰면 매번 보여도 무방 */ }

  var css = '' +
    '.lx-teaser{position:fixed;right:20px;bottom:20px;z-index:9999;width:340px;max-width:calc(100vw - 32px);' +
    'background:#fff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 18px 50px rgba(10,37,64,.22);' +
    'overflow:hidden;font-family:inherit;transform:translateY(24px);opacity:0;transition:all .45s cubic-bezier(.2,.8,.2,1)}' +
    '.lx-teaser.on{transform:none;opacity:1}' +
    '.lx-teaser img{display:block;width:100%;height:150px;object-fit:cover;object-position:center;background:#0e1a2b}' +
    '.lx-teaser .lx-b{padding:14px 16px 12px}' +
    '.lx-teaser .lx-live{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;letter-spacing:.06em;' +
    'color:#16a34a;background:#ecfdf3;border-radius:999px;padding:3px 9px}' +
    '.lx-teaser .lx-viewers{margin-left:8px;font-size:12.5px;font-weight:700;color:#0a2540}' +
    '.lx-teaser h4{margin:8px 0 4px;font-size:16px;color:#0a2540;line-height:1.35}' +
    '.lx-teaser p{margin:0;font-size:13px;color:#64748b;line-height:1.55}' +
    '.lx-teaser .lx-row{display:flex;gap:8px;margin-top:12px}' +
    '.lx-teaser a.lx-go{flex:1;text-align:center;background:#0a2540;color:#fff;border-radius:10px;padding:9px 0;' +
    'font-size:13.5px;font-weight:700;text-decoration:none}' +
    '.lx-teaser a.lx-go:hover{background:#061a30}' +
    '.lx-teaser button.lx-x{border:1px solid #e2e8f0;background:#fff;color:#64748b;border-radius:10px;padding:0 14px;' +
    'font-size:13px;cursor:pointer}' +
    '.lx-teaser .lx-foot{display:flex;align-items:center;justify-content:space-between;margin-top:10px;padding-top:9px;border-top:1px solid #eef2f6}' +
    '.lx-teaser .lx-today{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#64748b;cursor:pointer;user-select:none}' +
    '.lx-teaser .lx-today input{width:15px;height:15px;margin:0;accent-color:#0a2540;cursor:pointer}' +
    '.lx-teaser .lx-close{position:absolute;top:8px;right:8px;width:28px;height:28px;border:0;border-radius:50%;' +
    'background:rgba(255,255,255,.9);color:#334155;font-size:16px;line-height:28px;cursor:pointer}' +
    '.lx-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;display:inline-block;' +
    'box-shadow:0 0 0 0 rgba(34,197,94,.6);animation:lxPulse 1.6s infinite}' +
    '@keyframes lxPulse{0%{box-shadow:0 0 0 0 rgba(34,197,94,.55)}70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}' +
    '@media (max-width:600px){.lx-teaser{right:16px;left:16px;bottom:16px;width:auto}.lx-teaser img{height:110px}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var T = en ? {
    live: 'LIVE', title: 'Indoor positioning — see it running live',
    body: 'LocationX finds people and assets indoors in real time: ceiling locators track small tags. Watch our real installation right in your browser.',
    go: 'Open live AOD/AOA demo', close: 'Close', today: "Don't show again today", alt: 'LocationX indoor positioning live demo',
    viewers: function (n) { return '👀 ' + n + (n > 1 ? ' people' : ' person') + ' watching now'; }
  } : {
    live: 'LIVE', title: '실내 위치추적, 실제로 동작 중입니다',
    body: '천장의 로케이터가 사람·물건에 붙인 태그 위치를 실시간으로 찾아냅니다. 컨트롤비트에 설치된 실제 장비 화면을 지금 확인해 보세요.',
    go: '실시간 AOD/AOA 데모 보기', close: '닫기', today: '오늘 하루 보지 않기', alt: 'LocationX 실내 위치추적 실시간 데모',
    viewers: function (n) { return '👀 지금 ' + n + '명이 데모를 보는 중'; }
  };

  // 닫기: '오늘 하루 보지 않기'가 체크돼 있을 때만 오늘 자정까지 숨김 (아니면 다음 페이지에서 다시 뜸)
  function close() {
    if (box.querySelector('.lx-today input').checked) {
      var midnight = new Date(); midnight.setHours(24, 0, 0, 0);
      try { localStorage.setItem(KEY, String(midnight.getTime())); } catch (e) { /* 무시 */ }
    }
    box.classList.remove('on');
    setTimeout(function () { box.remove(); }, 450);
    if (watcher) { try { watcher.end(true); } catch (e) { /* 무시 */ } watcher = null; }
  }

  // 데모를 보는 사람 수 — 데모 페이지(live.html)가 공개 브로커에 10초마다 보내는 신호
  // (locationx/<site>/viewers/<무작위 id>)를 세기만 한다. 홈페이지 방문자는 신호를 보내지 않으며,
  // 0명이면 아무것도 표시하지 않는다. MQTT 라이브러리는 카드가 뜰 때만 불러온다.
  var VIEW_TOPIC = 'locationx/lx-abece602/viewers/+', VIEW_TTL = 35000, watcher = null;
  function watchViewers() {
    var seen = {}, el = box.querySelector('.lx-viewers');
    function render() {
      var now = Date.now(), n = 0;
      for (var k in seen) if (now - seen[k] < VIEW_TTL) n++;
      el.textContent = n ? T.viewers(n) : '';
    }
    function start() {
      if (!window.mqtt || !box.isConnected) return;
      watcher = window.mqtt.connect('wss://broker.hivemq.com:8884/mqtt', {
        clientId: 'lx-home-' + Math.random().toString(16).slice(2, 10), clean: true, reconnectPeriod: 0, connectTimeout: 10000
      });
      watcher.on('connect', function () { watcher.subscribe(VIEW_TOPIC); });
      watcher.on('message', function (topic, buf) {
        var id = topic.split('/').pop(), d = {};
        try { d = JSON.parse(buf.toString()); } catch (e) { return; }
        if (d.bye) delete seen[id]; else seen[id] = Date.now();
        render();
      });
      var timer = setInterval(function () { if (!watcher) { clearInterval(timer); return; } render(); }, 3000);
    }
    if (window.mqtt) return start();
    var s = document.createElement('script');
    s.src = 'https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js';
    s.onload = start;
    document.head.appendChild(s);
  }

  var box = document.createElement('div');
  box.className = 'lx-teaser';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', T.title);
  box.innerHTML =
    '<button class="lx-close" aria-label="close">×</button>' +
    '<img src="' + base + 'live-teaser-thumb.jpg" alt="' + T.alt + '">' +
    '<div class="lx-b"><span class="lx-live"><span class="lx-dot"></span>' + T.live + '</span><span class="lx-viewers"></span>' +
    '<h4>' + T.title + '</h4><p>' + T.body + '</p>' +
    '<div class="lx-row"><a class="lx-go" href="' + DEMO_URL + '" target="_blank" rel="noopener">' + T.go + ' →</a></div>' +
    '<div class="lx-foot"><label class="lx-today"><input type="checkbox">' + T.today + '</label>' +
    '<button class="lx-x">' + T.close + '</button></div></div>';
  box.querySelector('.lx-close').onclick = close;
  box.querySelector('.lx-x').onclick = close;

  setTimeout(function () {
    document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('on'); }); });
    watchViewers();
  }, 3000);
})();
