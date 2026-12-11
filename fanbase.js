/* Fanbase Embed — ticket checkout opens in a popup on afctotton.com instead of sending fans to Fanbase.
   Loaded on the homepage, Match Centre and Tickets page. To add a new home fixture, add its opponent
   keyword and Fanbase fixture number to IDS (from Fanbase: fixture > Share > Get website embed code). */
(function(){
  var BASE = 'https://embed.fanbaseclub.com/fixture/afc-totton/';
  var IDS = {
    'farnham': 24318, 'farnborough': 24319, 'truro': 24320, 'dover': 24321,
    'salisbury': 25008, 'horsham': 25009, 'weston': 25010, 'ebbsfleet': 25011,
    'maidenhead': 25012, 'tonbridge': 25013, 'folkestone': 25014, 'braintree': 25015
  };
  if (!document.querySelector('script[src*="fanbaseWebIntegration"]')){
    var s = document.createElement('script');
    s.src = 'https://embed.fanbaseclub.com/embed/fanbaseWebIntegration.js'; s.async = true;
    document.head.appendChild(s);
  }
  var st = document.createElement('style');
  st.textContent = '.fbtix{display:inline-block;margin-left:10px;padding:3px 9px;border-radius:3px;background:#5B7AB8;color:#fff!important;font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;vertical-align:middle;white-space:nowrap}'
    + '.fbtix:hover{background:#151C36}'
    + '.fblist{margin-top:20px;border:1px solid var(--line);border-radius:5px;padding:20px 24px}'
    + '.fblist h4{color:#151C36;margin-bottom:10px}'
    + '.fblist .fbr{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}'
    + '.fblist .fbr:last-child{border-bottom:0}'
    + '.fblist .fbr b{min-width:96px;color:#151C36}.fblist .fbr span{flex:1;color:#33384a}'
    + '.fblist .fbr a{flex:none}'
    + 'html[data-theme=dark] .fblist h4,html[data-theme=dark] .fblist .fbr b{color:#E8ECF5}'
    + 'html[data-theme=dark] .fblist .fbr span{color:#AEB8CE}'
    + 'html[data-theme=dark] .fblist{border-color:#232E4E}html[data-theme=dark] .fblist .fbr{border-color:#232E4E}';
  document.head.appendChild(st);

  function idFor(opp){
    opp = String(opp || '').toLowerCase();
    for (var k in IDS) if (opp.indexOf(k) > -1) return IDS[k];
    return null;
  }
  function tixLink(id, cls, text){
    var a = document.createElement('a');
    a.href = BASE + id; a.setAttribute('data-fanbase-checkout', '');
    a.target = '_blank'; a.rel = 'noopener'; a.className = cls; a.textContent = text;
    return a;
  }
  var page = document.body.getAttribute('data-page');

  // "Tickets" button on each upcoming home fixture (homepage + Match Centre lists)
  function decorate(){
    var rows = document.querySelectorAll('.fx .r');
    for (var i = 0; i < rows.length; i++){
      var r = rows[i];
      if (r.getAttribute('data-fb') || r.closest('#rs')) continue;
      r.setAttribute('data-fb', '1');
      if (!r.querySelector('.pill.h')) continue;
      var o = r.querySelector('.o'); if (!o) continue;
      var id = idFor(o.textContent); if (!id) continue;
      o.appendChild(tixLink(id, 'fbtix', 'Tickets'));
    }
  }
  new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  decorate();

  fetch('/api/fixtures').then(function(r){ return r.json(); }).then(function(items){
    if (!Array.isArray(items)) return;
    var upcoming = items.filter(function(f){ return f.status === 'scheduled'; });
    // matchday strip: Buy Tickets goes straight to checkout for the next home game
    var next = upcoming[0];
    var nid = next && next.venue === 'home' ? idFor(next.opp) : null;
    if (nid){
      var btns = document.querySelectorAll('.strip .in a.btn:not(.stsign)');
      for (var i = 0; i < btns.length; i++){
        btns[i].href = BASE + nid; btns[i].setAttribute('data-fanbase-checkout', '');
        btns[i].target = '_blank'; btns[i].rel = 'noopener';
      }
    }
    // Tickets page: list of upcoming home games, each with its own Buy tickets button
    if (page === 'tickets'){
      var home = upcoming.filter(function(f){ return f.venue === 'home' && idFor(f.opp); });
      var anchor = document.querySelector('a[href*="app.fanbaseclub.com/club/afc-totton"]');
      var box = anchor && anchor.parentNode;
      if (!home.length || !box || document.querySelector('.fblist')) return;
      var wrap = document.createElement('div'); wrap.className = 'fblist';
      var h = document.createElement('h4'); h.textContent = 'Upcoming home games'; wrap.appendChild(h);
      home.forEach(function(f){
        var row = document.createElement('div'); row.className = 'fbr';
        var d = document.createElement('b');
        d.textContent = new Date(f.date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
        var t = document.createElement('span'); t.textContent = 'v ' + String(f.opp).trim() + (f.ko ? ' · ' + f.ko : '');
        row.appendChild(d); row.appendChild(t); row.appendChild(tixLink(idFor(f.opp), 'btn', 'Buy tickets'));
        row.lastChild.style.color = '#fff'; row.lastChild.style.padding = '9px 16px'; row.lastChild.style.fontSize = '11px';
        wrap.appendChild(row);
      });
      box.parentNode.insertBefore(wrap, box.nextSibling);
      anchor.textContent = 'All tickets on Fanbase';
    }
  }).catch(function(){});
})();
