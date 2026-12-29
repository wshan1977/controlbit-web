// 개발 Q&A: 분야 선택, 검색, 10개씩 페이지 넘김
(function () {
  var SIZE = 10, page = 1;
  var rows = Array.prototype.slice.call(document.querySelectorAll('.qrow'));
  var cat = document.getElementById('qCat'), find = document.getElementById('qFind');
  var count = document.getElementById('qCount'), nav = document.getElementById('qPages');

  function render() {
    var word = find.value.trim().toLowerCase();
    var hit = rows.filter(function (r) {
      return (!cat.value || r.dataset.c === cat.value) && (!word || r.textContent.toLowerCase().indexOf(word) >= 0);
    });
    var pages = Math.ceil(hit.length / SIZE);
    rows.forEach(function (r) { r.hidden = true; r.open = false; });
    hit.slice((page - 1) * SIZE, page * SIZE).forEach(function (r) { r.hidden = false; });
    count.textContent = hit.length ? '전체 ' + hit.length + '개' : '찾는 내용이 없습니다. 다른 단어로 검색하거나 아래 버튼으로 직접 물어봐 주세요.';
    nav.innerHTML = '';
    for (var p = 1; pages > 1 && p <= pages; p++) (function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = p;
      if (p === page) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', function () {
        page = p; render();
        document.querySelector('.qbar').scrollIntoView({ block: 'center' });
      });
      nav.appendChild(b);
    })(p);
  }
  function reset() { page = 1; render(); }
  cat.addEventListener('change', reset);
  find.addEventListener('input', reset);
  render();
})();
