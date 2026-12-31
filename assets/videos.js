// 재생 버튼을 누를 때만 유튜브를 불러와 그 자리에서 재생. 새 탭으로 열기(Ctrl+클릭)는 그대로 둠.
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-yt]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    // 한 번에 하나만 재생
    document.querySelectorAll('.vid-play iframe').forEach(function (f) {
      var box = f.parentNode;
      box.replaceWith(box._link);
    });
    var box = document.createElement('div'), f = document.createElement('iframe');
    box.className = 'vid-play';
    box._link = a;
    f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&playsinline=1&rel=0';
    f.title = a.getAttribute('aria-label').replace(' 재생', '');
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    box.appendChild(f);
    a.replaceWith(box);
    f.focus();
    document.dispatchEvent(new CustomEvent('video:play', { detail: a.dataset.yt }));
  });
})();
