// 서비스 카드: 마우스 위치에 따라 기울이기 (마우스가 있는 기기에서만)
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.svc-card').forEach(function (card) {
    var tilt = card.querySelector('.tilt');
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      tilt.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 18 + 'deg');
      tilt.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 14 + 'deg');
      card.classList.add('up');
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('up');
      tilt.style.removeProperty('--rx'); tilt.style.removeProperty('--ry');
    });
  });
})();
