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
  // ---- List page: search + area filter + trip filter ----
  var q = document.getElementById('q');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  if (q && cards.length) {
    var area = '全部';
    var tripOnly = false;
    var countEl = document.getElementById('count');
    var noEl = document.getElementById('noresults');
    var total = cards.length;
    function apply(){
      var query = q.value.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function(c){
        var okArea = (area === '全部') || (c.dataset.area || '').split(' ').indexOf(area) !== -1;
        var okText = !query || (c.dataset.text || '').indexOf(query) !== -1;
        var okTrip = !tripOnly || c.dataset.trip === '1';
        var show = okArea && okText && okTrip;
        c.hidden = !show;
        if (show) shown++;
      });
      if (countEl) countEl.textContent = '顯示 ' + shown + ' / ' + total + ' 則';
      if (noEl) noEl.hidden = shown !== 0;
    }
    q.addEventListener('input', apply);
    Array.prototype.forEach.call(document.querySelectorAll('.area-btn[data-area]'), function(b){
      b.addEventListener('click', function(){
        area = b.dataset.area;
        Array.prototype.forEach.call(document.querySelectorAll('.area-btn[data-area]'), function(x){ x.classList.toggle('on', x === b); });
        apply();
      });
    });
    var tripBtn = document.getElementById('tripBtn');
    if (tripBtn) {
      tripBtn.addEventListener('click', function(){
        tripOnly = !tripOnly;
        tripBtn.classList.toggle('on', tripOnly);
        tripBtn.setAttribute('aria-pressed', tripOnly ? 'true' : 'false');
        apply();
      });
    }
    apply();
  }
  // ---- Lightbox: click a thumbnail to view the full image ----
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = document.getElementById('lbImg');
    var lbCap = document.getElementById('lbCap');
    var currentList = [];
    var currentIdx = 0;
    function visibleThumbs(){
      return Array.prototype.slice.call(document.querySelectorAll('.card:not([hidden]) .thumb'));
    }
    function show(i){
      currentList = visibleThumbs();
      if (!currentList.length) return;
      currentIdx = (i + currentList.length) % currentList.length;
      var t = currentList[currentIdx];
      lbImg.src = t.src;
      lbImg.alt = t.alt || '';
      lbCap.textContent = t.alt || '';
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
    }
    function closeLb(){
      lb.hidden = true;
      document.body.style.overflow = '';
    }
    document.addEventListener('click', function(ev){
      var t = ev.target.closest ? ev.target.closest('.thumb') : null;
      if (t) {
        var list = visibleThumbs();
        show(list.indexOf(t));
      }
    });
    document.getElementById('lbClose').addEventListener('click', closeLb);
    document.getElementById('lbPrev').addEventListener('click', function(){ show(currentIdx - 1); });
    document.getElementById('lbNext').addEventListener('click', function(){ show(currentIdx + 1); });
    lb.addEventListener('click', function(ev){ if (ev.target === lb) closeLb(); });
    document.addEventListener('keydown', function(ev){
      if (lb.hidden) return;
      if (ev.key === 'Escape') closeLb();
      else if (ev.key === 'ArrowLeft') show(currentIdx - 1);
      else if (ev.key === 'ArrowRight') show(currentIdx + 1);
    });
  }
})();
