// 收藏整理 collections/ : theme toggle + list filter
(function(){
  // ---- Day/night theme toggle (same pattern as the itinerary page) ----
  var btn = document.getElementById('themeBtn');
  if (btn) {
    var root = document.documentElement;
    var KEY = 'collections-theme';
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { saved = null; }
    if (saved === 'light' || saved === 'dark') { root.dataset.theme = saved; }
    function current(){
      if (root.dataset.theme === 'light' || root.dataset.theme === 'dark') return root.dataset.theme;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    function render(){
      var dark = current() === 'dark';
      btn.textContent = dark ? '☀️ 日間模式' : '🌙 夜間模式';
      btn.setAttribute('aria-label', dark ? '切換為日間模式' : '切換為夜間模式');
    }
    btn.addEventListener('click', function(){
      var next = current() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem(KEY, next); } catch (e) {}
      render();
    });
    render();
  }
  // ---- List page: search + area filter ----
  var q = document.getElementById('q');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  if (q && cards.length) {
    var area = '全部';
    var countEl = document.getElementById('count');
    var noEl = document.getElementById('noresults');
    var total = cards.length;
    function apply(){
      var query = q.value.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function(c){
        var okArea = (area === '全部') || (c.dataset.area || '').split(' ').indexOf(area) !== -1;
        var okText = !query || (c.dataset.text || '').indexOf(query) !== -1;
        var show = okArea && okText;
        c.hidden = !show;
        if (show) shown++;
      });
      if (countEl) countEl.textContent = '顯示 ' + shown + ' / ' + total + ' 則';
      if (noEl) noEl.hidden = shown !== 0;
    }
    q.addEventListener('input', apply);
    Array.prototype.forEach.call(document.querySelectorAll('.area-btn'), function(b){
      b.addEventListener('click', function(){
        area = b.dataset.area;
        Array.prototype.forEach.call(document.querySelectorAll('.area-btn'), function(x){ x.classList.toggle('on', x === b); });
        apply();
      });
    });
    apply();
  }
})();
