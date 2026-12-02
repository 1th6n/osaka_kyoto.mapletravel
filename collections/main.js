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
    // Same dish, different spellings: a word from one group also finds the others.
    var SYN = [
      ['拉麵', '拉面', 'ラーメン', 'らーめん', 'らぁ麺', '中華そば', 'ramen'],
      ['壽司', '寿司', 'すし', '鮨', 'sushi'],
      ['燒肉', '焼肉', '烤肉', 'やきにく', 'yakiniku'],
      ['烏龍麵', '烏龍', 'うどん', 'udon'],
      ['章魚燒', 'たこ焼き', 'たこやき', 'たこ焼', 'takoyaki'],
      ['大阪燒', 'お好み焼き', 'お好み焼', '好み焼', 'okonomiyaki'],
      ['串炸', '串カツ', '串かつ', '炸串', 'kushikatsu'],
      ['蕎麥麵', '蕎麥', '蕎麦', 'そば', 'soba'],
      ['天婦羅', '天ぷら', 'tempura'],
      ['鰻魚', '鰻', 'うなぎ', 'unagi'],
      ['豬排', '炸豬排', 'とんかつ', 'トンカツ', 'tonkatsu'],
      ['牛排', 'ステーキ', 'steak'],
      ['咖哩', 'カレー', 'curry'],
      ['抹茶', 'matcha'],
      ['咖啡', 'カフェ', 'コーヒー', 'cafe', 'coffee'],
      ['甜點', 'スイーツ', 'sweets', 'dessert'],
      ['麵包', 'パン', 'bakery'],
      ['壽喜燒', 'すき焼き', 'すき焼', 'sukiyaki'],
      ['藥妝', 'ドラッグストア', 'drugstore'],
      ['古著', '古着', 'vintage'],
      ['溫泉', '温泉', 'onsen'],
      ['神戶', '神戸', 'kobe'],
      ['梅田', 'umeda'], ['難波', 'なんば', 'namba'], ['心齋橋', '心斎橋', 'shinsaibashi'], ['道頓堀', 'dotonbori']
    ].map(function(g){ return g.map(function(w){ return w.toLowerCase(); }); });
    function variants(tok){
      var out = [tok];
      SYN.forEach(function(g){
        g.forEach(function(w){
          if (tok.indexOf(w) === -1) return;
          g.forEach(function(alt){ if (alt !== w) out.push(tok.split(w).join(alt)); });
        });
      });
      return out;
    }
    function apply(){
      var query = q.value.trim().toLowerCase();
      var groups = query ? query.split(/\s+/).map(variants) : [];
      var shown = 0;
      cards.forEach(function(c){
        var okArea = (area === '全部') || (c.dataset.area || '').split(' ').indexOf(area) !== -1;
        var text = (c.dataset.text || '') + ' ' + c.textContent.toLowerCase();
        var okText = groups.every(function(vs){ return vs.some(function(v){ return text.indexOf(v) !== -1; }); });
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
  // ---- Google Maps search link on each place card (food / sights / shopping / stay) ----
  // A search link, not a pinned place: list-style cards (several shops in one post)
  // open Google's result list so the right one can be picked there.
  // Only cards tied to a Japanese city get one (product posts tagged "日本", Taiwan
  // shops and day-trip notes don't); shopping cards also need a district (大阪・梅田).
  if (/\/(food|sights|shopping|stay)(\.html)?$/.test(location.pathname)) {
    var strip = function(s){ return s.replace(/（[^）]*）|\([^)]*\)/g, ' ').replace(/[・｜|]/g, ' ').replace(/\s+/g, ' ').trim(); };
    var needDistrict = /\/shopping(\.html)?$/.test(location.pathname);
    cards.forEach(function(c){
      var body = c.querySelector('.card-body');
      var h = c.querySelector('h3');
      if (!body || !h || body.querySelector('.maplink')) return;
      var name = strip(h.textContent.replace(/^\s*#\d+\s*/, ''));
      var meta = c.querySelector('.meta');
      var metaTxt = meta ? meta.textContent.trim() : '';
      if (!/^(大阪|京都|神戶|神戸|奈良|和歌山|名古屋|東京)/.test(metaTxt) || /^大阪出發/.test(metaTxt)) return;
      if (needDistrict && metaTxt.indexOf('・') < 0) return;
      var where = strip(metaTxt);
      if (!name) return;
      var p = document.createElement('p');
      p.className = 'maplink';
      var a = document.createElement('a');
      a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name + (where ? ' ' + where : ''));
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = '📍 在 Google Maps 搜尋';
      p.appendChild(a);
      var src = body.querySelector('.src');
      body.insertBefore(p, src ? src.nextSibling : null);
    });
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
