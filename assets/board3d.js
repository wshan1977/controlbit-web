// 홈 전면 입체 기판: 실제 기판 사진(앞·뒤)을 CSS 3D로 조립. 끌어서 회전, 버튼으로 뒤집기
(function () {
  var box = document.getElementById('board3d');
  if (!box || !window.CSS || !CSS.supports('width', '1cqw')) return; // 미지원 브라우저는 기본 사진 유지
  var dir = box.dataset.assets;
  var u = function (n) { return 'calc(var(--u) * ' + n + ')'; };
  function el(cls, parent, css) {
    var e = document.createElement('div'); e.className = cls;
    for (var k in css || {}) e.style[k] = css[k];
    parent.appendChild(e); return e;
  }
  function url(n) { return 'url("' + dir + n + '")'; }

  var stage = document.createElement('div'); stage.className = 'b3-stage';
  var turn = el('b3-turn', stage);
  el('b3-shadow', turn);
  var flip = el('b3-flip', turn), THICK = 18;

  for (var i = 0; i < 6; i++) el('b3-face', flip, { backgroundImage: url('board3d-edge.webp'), transform: 'translateZ(' + u(-THICK / 2 + 1 + i * (THICK - 2) / 5) + ')' });
  var front = el('b3-face b3-out', flip, { backgroundImage: url('board3d-top.webp'), transform: 'translateZ(' + u(THICK / 2) + ')' });
  var back = el('b3-face b3-out', flip, { backgroundImage: url('board3d-bottom.webp'), transform: 'rotateX(180deg) translateZ(' + u(THICK / 2) + ')' });

  // 부품 하나: 면 위 x,y,w,h 영역의 사진을 윗면으로, 높이 z만큼 돌출
  function part(face, img, imgW, x, y, w, h, z, kind) {
    var p = el('b3-part ' + kind, face, { left: u(x), top: u(y), width: u(w), height: u(h) });
    el('b3-lid', p, { transform: 'translateZ(' + u(z) + ')', backgroundImage: url(img), backgroundSize: u(imgW) + ' ' + u(700), backgroundPosition: u(-x) + ' ' + u(-y) });
    el('b3-s b3-sb', p, { height: u(z) }); el('b3-s b3-st', p, { height: u(z) });
    el('b3-s b3-sr', p, { width: u(z) }); el('b3-s b3-sl', p, { width: u(z) });
  }
  function can(face, cx, cy, r, z) {
    for (var i = 0; i <= 14; i++) {
      var last = i === 14;
      el('b3-disc', face, { left: u(cx - r), top: u(cy - r), width: u(2 * r), height: u(2 * r), transform: 'translateZ(' + u(z * i / 14) + ')',
        backgroundImage: last ? url('board3d-parts.webp') : '', backgroundSize: u(790) + ' ' + u(700), backgroundPosition: u(r - cx) + ' ' + u(r - cy) });
    }
  }
  var P = 'board3d-parts.webp', B = 'board3d-bottom.webp';
  part(front, P, 790, 568, 72, 187, 197, 118, 'metal rj45');
  part(front, P, 790, 624, 328, 118, 102, 38, 'metal usb');
  part(front, P, 790, 19, 153, 106, 92, 66, 'dark');
  part(front, P, 790, 270, 73, 74, 137, 28, 'dark');
  part(front, P, 790, 423, 230, 34, 72, 20, 'dark');
  part(front, P, 790, 118, 454, 64, 66, 9, 'dark');
  part(front, P, 790, 464, 468, 59, 62, 9, 'dark');
  can(front, 285, 280, 38, 74);
  part(back, B, 700, 92, 71, 219, 198, 32, 'metal');
  part(back, B, 700, 369, 72, 175, 193, 32, 'metal');
  part(back, B, 700, 300, 366, 276, 188, 40, 'dark');
  part(back, B, 700, 38, 316, 72, 290, 30, 'dark');

  // 사진 4장이 모두 준비된 뒤에만 입체로 교체 (하나라도 실패하면 기본 사진 유지)
  var keep = []; // 참조를 유지해 디코딩된 사진이 버려지지 않게
  function load(n, left) {
    return new Promise(function (ok, fail) {
      var im = new Image();
      im.onload = function () { keep.push(im); ok(); };
      im.onerror = function () { left ? setTimeout(function () { load(n, left - 1).then(ok, fail); }, 600) : fail(); };
      im.src = dir + n;
    });
  }
  Promise.all(['board3d-top.webp', 'board3d-bottom.webp', 'board3d-parts.webp', 'board3d-edge.webp'].map(function (n) { return load(n, 3); })).then(start, function () {});

  function start() {
  box.querySelector('img').replaceWith(stage);
  box.classList.add('on');
  var btn = box.querySelector('button'); btn.hidden = false;

  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var spin = 38, tilt = 50, over = 0, toOver = 0, drag = null, touched = false, t0 = performance.now(), seen = true, raf = 0;
  function draw(sway) {
    turn.style.transform = 'rotateX(' + tilt + 'deg) rotateZ(' + (spin + sway) + 'deg)';
    flip.style.transform = 'translateZ(' + u(Math.sin(over * Math.PI / 180) * 330) + ') rotateX(' + over + 'deg)';
  }
  function frame(now) {
    raf = 0;
    over = still ? toOver : over + (toOver - over) * 0.09;
    if (Math.abs(toOver - over) < 0.1) over = toOver;
    var idle = !touched && !still;
    draw(idle ? Math.sin((now - t0) / 2600) * 16 : 0);
    if (seen && (idle || over !== toOver)) go();
  }
  function go() { if (!raf) raf = requestAnimationFrame(frame); }
  function hold() { if (!touched) { if (!still) spin += Math.sin((performance.now() - t0) / 2600) * 16; touched = true; } }

  stage.addEventListener('pointerdown', function (e) { hold(); drag = [e.clientX, e.clientY]; stage.setPointerCapture(e.pointerId); go(); });
  stage.addEventListener('pointermove', function (e) {
    if (!drag) return;
    spin -= (e.clientX - drag[0]) * 0.5;
    if (e.pointerType === 'mouse') tilt = Math.max(0, Math.min(78, tilt - (e.clientY - drag[1]) * 0.35));
    drag = [e.clientX, e.clientY]; go();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { stage.addEventListener(n, function () { drag = null; }); });
  btn.addEventListener('click', function () {
    toOver = toOver ? 0 : 180;
    btn.textContent = toOver ? btn.dataset.front : btn.dataset.back; go();
  });
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) go(); }).observe(box);
  draw(0); go();
  }
})();
