/**
 * KOR DA — INSTANT MULTI-CRITERIA SEARCH (search.js)
 * Modular: collect → validate → calculate → build message → submit
 * Data collection separated from submission for future API swap.
 */
(function(){
  'use strict';

  /* ── HELPERS ────────────────────────────────────────────────────── */

  function val(id) {
    var el = document.getElementById(id);
    return el ? (el.value || '').trim() : '';
  }

  function setErr(id, bad) {
    var el = document.getElementById(id);
    if (el) el.classList.toggle('err', bad);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr + 'T00:00:00');
    var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* ── NIGHTS CALCULATION ─────────────────────────────────────────── */

  function calculateNights(checkIn, checkOut) {
    if (!checkIn || !checkOut) return 0;
    var a = new Date(checkIn + 'T00:00:00');
    var b = new Date(checkOut + 'T00:00:00');
    var diff = Math.round((b - a) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }

  function updateNightsDisplay() {
    var checkIn = val('hIn');
    var checkOut = val('hOut');
    var el = document.getElementById('hNights');
    if (!el) return;
    var nights = calculateNights(checkIn, checkOut);
    if (nights > 0) {
      el.textContent = nights + ' Night' + (nights > 1 ? 's' : '');
      el.style.display = 'block';
    } else {
      el.style.display = 'none';
    }
  }

  /* ── DATA COLLECTION ────────────────────────────────────────────── */

  function collectSearchData() {
    return {
      area:           val('hCity'),
      checkIn:        val('hIn'),
      checkOut:       val('hOut'),
      guests:         val('hGuests'),
      budgetMin:      val('hBudgetMin'),
      budgetMax:      val('hBudgetMax'),
      propertyType:   val('hPropType'),
      bedrooms:       val('hBedReq'),
      special:        val('hSpecial'),
      nights:         calculateNights(val('hIn'), val('hOut'))
    };
  }

  /* ── VALIDATION ─────────────────────────────────────────────────── */

  function validateSearch(data) {
    var fields = [
      { id: 'hCity',  val: data.area,        label: 'Area' },
      { id: 'hIn',    val: data.checkIn,      label: 'Check-in' },
      { id: 'hOut',   val: data.checkOut,     label: 'Check-out' },
      { id: 'hGuests', val: data.guests,      label: 'Guests' }
    ];
    var hasBudget = data.budgetMin || data.budgetMax;
    var ok = true;
    var firstBad = null;

    for (var i = 0; i < fields.length; i++) {
      var bad = !fields[i].val;
      setErr(fields[i].id, bad);
      if (bad && !firstBad) { firstBad = fields[i].id; ok = false; }
    }

    if (!hasBudget) {
      setErr('hBudgetMin', true);
      setErr('hBudgetMax', true);
      if (!firstBad) firstBad = 'hBudgetMin';
      ok = false;
    } else {
      setErr('hBudgetMin', false);
      setErr('hBudgetMax', false);
    }

    if (data.checkIn && data.checkOut && data.checkIn >= data.checkOut) {
      setErr('hOut', true);
      if (!firstBad) firstBad = 'hOut';
      ok = false;
    }

    if (data.nights === 0 && data.checkIn && data.checkOut) {
      setErr('hOut', true);
      if (!firstBad) firstBad = 'hOut';
      ok = false;
    }

    if (!ok && firstBad) {
      var el = document.getElementById(firstBad);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return ok;
  }

  /* ── BUILD WHATSAPP MESSAGE ─────────────────────────────────────── */

  function buildStayRequest(data) {
    var L = [];
    var SEP = '━━━━━━━━━━━━━━━━';

    L.push('🏠 KOR DA STAY REQUEST');
    L.push('');
    L.push(SEP);
    L.push('');
    L.push('📍 Destination');
    L.push('Area / Sector: ' + (data.area || 'All Islamabad'));
    L.push('');

    L.push('📅 Check-in');
    L.push(formatDate(data.checkIn) || 'Not specified');
    L.push('');

    L.push('📅 Check-out');
    L.push(formatDate(data.checkOut) || 'Not specified');
    L.push('');

    L.push('🌙 Total Nights');
    L.push(data.nights > 0 ? data.nights + '' : 'Not calculated');
    L.push('');

    L.push('👥 Guests');
    L.push(data.guests || 'Not specified');
    L.push('');

    L.push('💰 Budget Per Night');
    if (data.budgetMin && data.budgetMax) {
      L.push('PKR ' + parseInt(data.budgetMin).toLocaleString('en-PK') + ' – ' + parseInt(data.budgetMax).toLocaleString('en-PK'));
    } else if (data.budgetMin) {
      L.push('PKR ' + parseInt(data.budgetMin).toLocaleString('en-PK') + ' minimum');
    } else if (data.budgetMax) {
      L.push('PKR ' + parseInt(data.budgetMax).toLocaleString('en-PK') + ' maximum');
    }
    L.push('');

    L.push('🏡 Preferred Property Type');
    L.push(data.propertyType || 'Any');
    L.push('');

    L.push('🛏 Bedrooms Required');
    L.push(data.bedrooms || 'Any');
    L.push('');

    L.push('⭐ Special Requirements');
    if (data.special) {
      var lines = data.special.split('\n');
      for (var i = 0; i < lines.length; i++) {
        L.push('• ' + lines[i]);
      }
    } else {
      L.push('• None specified');
    }
    L.push('');
    L.push(SEP);
    L.push('');
    L.push('Please send available properties matching my requirements.');
    L.push('');
    L.push('Submitted via Kor Da Website');

    return L.join('\n');
  }

  /* ── SUBMIT (swap this for API later) ───────────────────────────── */

  function submitSearch(data) {
    var message = buildStayRequest(data);

    /* Future: replace this block with an API call
    fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(...)
    */

    if (typeof toast === 'function') toast('Opening WhatsApp...', 'ok');

    var wa = (window.KORDA_CONFIG && window.KORDA_CONFIG.waNumber) ? window.KORDA_CONFIG.waNumber : '923155881733';
    window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(message), '_blank', 'noopener');
  }

  /* ── MAIN SEARCH ENTRY POINT ────────────────────────────────────── */

  window.doSearch = function() {
    var data = collectSearchData();
    if (!validateSearch(data)) {
      if (typeof toast === 'function') toast('Please fill all required fields', 'warn');
      return;
    }
    submitSearch(data);
  };

  /* ── HOMEPAGE CATEGORY NAV (All Homes / Venues / Services) ─────── */

  var kEmptyDefault = null;

  function isVenue(p) {
    var text = ((p.category || '') + ' ' + (p.type || '') + ' ' + (p.title || '')).toLowerCase();
    return /venue|banquet|event|marquee|hall/.test(text);
  }

  function kButtons() {
    return document.querySelectorAll('#kCat .kcat-b');
  }

  function kSetActive(key) {
    var btns = kButtons();
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-cat') === key;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function kGrid() { return document.getElementById('lgrid'); }
  function kEmptyEl() { return document.getElementById('le'); }
  function kServicesEl() { return document.getElementById('kServices'); }

  function kRememberEmpty() {
    var le = kEmptyEl();
    if (le && kEmptyDefault === null) kEmptyDefault = le.innerHTML;
  }

  function kShowGrid(show) {
    var grid = kGrid();
    if (grid) grid.style.display = show ? '' : 'none';
  }

  function kShowServices(show) {
    var panel = kServicesEl();
    if (panel) panel.hidden = !show;
    var grid = kGrid();
    var le = kEmptyEl();
    if (show) {
      if (grid) grid.style.display = 'none';
      if (le) le.style.display = 'none';
    }
  }

  function kRestoreEmpty() {
    var le = kEmptyEl();
    if (le && kEmptyDefault !== null) le.innerHTML = kEmptyDefault;
  }

  function kCustomEmpty(title, body) {
    var le = kEmptyEl();
    if (!le) return;
    kRememberEmpty();
    le.innerHTML =
      '<div class="le-icon"><svg class="kico" aria-hidden="true"><use href="#ki-home"></use></svg></div>' +
      '<h3 class="t-h3" style="color:var(--ink);margin-bottom:10px">' + title + '</h3>' +
      '<p class="body" style="max-width:460px;margin:0 auto 24px">' + body + '</p>' +
      '<div style="display:flex;gap:11px;justify-content:center;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-p" onclick="kCategory(\'homes\')">Show all homes <svg class="kico" aria-hidden="true"><use href="#ki-arrow-right"></use></svg></button>' +
      '<a href="https://wa.me/923155881733?text=Hi+Kor+Da%2C+I%27m+looking+for+a+stay" target="_blank" rel="noopener" class="btn btn-o"><svg class="kico" aria-hidden="true"><use href="#ki-message"></use></svg> Ask on WhatsApp</a>' +
      '</div>';
    le.style.display = 'block';
  }

  function kScroll() {
    setTimeout(function() {
      var el = document.getElementById('listings');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  async function kRender(filters, emptyTitle, emptyBody) {
    window.kSetCategoryView && window.kSetCategoryView('homes');
    kSetActive('homes');
    kShowServices(false);
    kShowGrid(true);
    kRestoreEmpty();

    var results = await window.PropertyService.search(filters || {});
    window.renderListings(results);

    if (!results || results.length === 0) {
      kCustomEmpty(
        emptyTitle || 'No stays match this filter yet.',
        emptyBody || 'We only show homes that are actually published. Try another area or ask us on WhatsApp and we will check what is available.'
      );
    }
    kScroll();
    return results;
  }

  window.kCategory = async function(key, btn) {
    key = key || 'homes';
    if (btn) btn = btn; /* keep signature parity with inline handlers */
    kSetActive(key);
    kRememberEmpty();

    if (key === 'services') {
      kShowServices(true);
      kScroll();
      return;
    }

    kShowServices(false);

    if (key === 'venues') {
      var all = await window.PropertyService.getAll();
      var venues = (all || []).filter(isVenue);
      kShowGrid(true);
      kRestoreEmpty();
      window.renderListings(venues);
      if (!venues.length) {
        kCustomEmpty(
          'Venues are not listed yet.',
          'We only publish venues once a real space is onboarded and verified. Planning an event in Islamabad? Message us and we will tell you honestly what we can arrange.'
        );
      }
      kScroll();
      return;
    }

    /* All Homes: reset to every published home */
    await kRender({});
  };

  window.kFilterCategory = function(cat) {
    return kRender(
      { category: cat },
      'No homes in this category yet.',
      'We add homes only when hosts are onboarded. Browse all homes or tell us what you need on WhatsApp.'
    );
  };

  window.kFilterType = function(type) {
    return kRender(
      { type: type },
      'No ' + String(type).toLowerCase() + ' stays listed right now.',
      'This filter has no published matches yet. Browse all homes or ask us to check availability.'
    );
  };

  window.kFilterArea = function(area) {
    return kRender(
      { area: area },
      'No published stays in this area yet.',
      'We would rather show nothing than invent a listing. Ask us on WhatsApp and we will check nearby availability.'
    );
  };

  /* Kept for other pages that still use the .fp filter row (Explore). */
  window.fCat = async function(btn) {
    if (!btn) return;
    var fps = document.querySelectorAll('.fp');
    for (var i = 0; i < fps.length; i++) {
      fps[i].classList.remove('on');
      fps[i].setAttribute('aria-pressed', 'false');
    }
    btn.classList.add('on');
    btn.setAttribute('aria-pressed', 'true');
    var cat = btn.dataset.cat || 'all';
    var results = await window.PropertyService.search({ category: cat });
    window.renderListings(results);
  };

  window.gFilter = async function(cat) {
    var btn = document.querySelector('.fp[data-cat="' + cat + '"]') || document.querySelector('.fp[data-cat="all"]');
    if (btn) return window.fCat(btn);

    /* Homepage fallback: no .fp row, use the shared category filter */
    if (cat === 'family' || cat === 'business') return window.kFilterCategory(cat);
    return window.kRenderAll ? window.kRenderAll() : window.kCategory('homes');
  };

  /* ── RENDER LISTINGS (horizontal carousel) ───────────────────────────────────────── */
  window.renderListings = function(properties) {
    var grid = document.getElementById('lgrid');
    var empty = document.getElementById('le');
    if (!grid) return;

    // Filter to only published properties with images
    var valid = [];
    for (var i = 0; i < (properties || []).length; i++) {
      var p = properties[i];
      if (!p) continue;
      if (!p.title) continue;
      if (!p.image || p.image.length === 0) continue;
      valid.push(p);
    }

    // Build carousel HTML
    if (valid.length === 0) {
      // Show empty state
      if (empty) {
        empty.style.display = 'block';
        grid.style.display = 'none';
      }
      return [];
    }

    // Cache empty state
    kRememberEmpty();

    var html = '';
    var seen = {};
    for (var i = 0; i < valid.length; i++) {
      var p = valid[i];
      var key = (p.slug || p.id || '').toLowerCase();
      if (key && seen[key]) continue;
      if (key) seen[key] = true;

      var price = p.price || 0;
      var baths = p.baths || 1;
      var beds = p.beds || '1';
      var area = p.area || (p.city || '').replace(' ', '');
      var type = p.type || 'Home';
      var rating = p.rating || 0;
      var reviews = p.reviews || 0;
      var favClass = (p.saved === true || '') ? 'saved' : '';
      var img = p.gallery && p.gallery.length > 0 ? p.gallery[0] : (p.image || '');

      html +=
        '<div class="lcard" style="flex-basis:clamp(280px,45vw,350px);scroll-snap-align:start;">' +
        '  <div class="limg" style="height:clamp(180px,30vw,260px);background:#fafafa;border-radius:16px 16px 0 0;overflow:hidden;">' +
        '    <img src="' + img + '" style="width:100%;height:100%;object-fit:cover;transition:transform .3s var(--ease)" alt="' + (p.title || '') + '" onerror="this.style.display=\'none\';this.parent.parent.querySelector(\'.lcard .lfav\').style.display=\'none\'">' +
        '    <div class="limg-ph" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.8);color:var(--k-muted);font-size:.5rem;">' +
        '      <svg class="kico" aria-hidden="true" style="width:20px;height:20px"><use href="#ki-heart"></use></svg>' +
        '    </div>' +
        '    <button class="lfav ' + favClass + '" style="position:absolute;top:10px;right:10px;width:32px;height:32px;border-radius:9999px;background:rgba(255,255,255,.9);border:1px solid rgba(41,45,42,.06);color:var(--k-ink);box-shadow:0 2px 8px rgba(41,45,42,.12);transition:background .2s,color .2s,transform .2s;"><svg class="kico" aria-hidden="true" style="width:18px;height:18px"><use href="#ki-heart"></use></svg></button>' +
        '  </div>' +
        '  <div class="ldet" style="padding:12px 12px 10px;">' +
        '    <div class="ltop" style="margin-bottom:6px;">' +
        '      <div class="lname" style="font-size:1rem;font-weight:600;color:var(--k-ink);margin-bottom:3px;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;display:-webkit-box;">' + (p.title || '') + '</div>' +
        '      <div class="lloc" style="font-size:.68rem;color:var(--k-muted);line-height:1.4;">' + (area || 'Islamabad') + '</div>' +
        '    </div>' +
        '    <div class="ltype" style="font-size:.5rem;letter-spacing:.1em;color:var(--k-muted);text-transform:uppercase;margin-bottom:4px;">' + type + '</div>' +
        '    <div class="lprice" style="font-size:.7rem;color:var(--k-primary);font-weight:700;">PKR ' + price + '/night</div>' +
        '  </div>' +
        '</div>';
    }

    // Show grid and set innerHTML
    if (grid) {
      grid.style.display = '';
      grid.innerHTML = html;
      // Add scroll handlers for arrow buttons
      setupPropertyScroll(grid);
    }
    if (empty) empty.style.display = 'none';

    return valid;
  };

  /* ── SETUP HORIZONTAL SCROLL ARROWS ──────────────────────────────────────────── */
  function setupPropertyScroll(grid) {
    if (!grid) return;

    // Create prev/next arrows if they don't exist
    if (!document.getElementById('prop-prev') && !document.getElementById('prop-next')) {
      var prev = document.createElement('button');
      prev.id = 'prop-prev';
      prev.className = 'larrow left';
      prev.innerHTML = '<svg class="kico" aria-hidden="true"><use href="#ki-arrow-left"></use></svg>';
      prev.style.cssText = 'position:absolute;left:12px;top:50%;transform:translateY(-50%);z-index:10;width:44px;height:44px;border-radius:9999px;background:#fff;border:1px solid var(--k-line);color:var(--k-primary);font-size:1.5rem;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .2s,transform .2s;';
      prev.onclick = function() { grid.scrollBy({ left: -320, behavior: 'smooth' }); };
      grid.parentNode.appendChild(prev);

      var next = document.createElement('button');
      next.id = 'prop-next';
      next.className = 'larrow right';
      next.innerHTML = '<svg class="kico" aria-hidden="true"><use href="#ki-arrow-right"></use></svg>';
      next.style.cssText = 'position:absolute;right:12px;top:50%;transform:translateY(-50%);z-index:10;width:44px;height:44px;border-radius:9999px;background:#fff;border:1px solid var(--k-line);color:var(--k-primary);font-size:1.5rem;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .2s,transform .2s;';
      next.onclick = function() { grid.scrollBy({ left: 320, behavior: 'smooth' }); };
      grid.parentNode.appendChild(next);
    }

    // Add scroll snap styling to cards
    var cards = grid.querySelectorAll('.lcard');
    for (var i = 0; i < cards.length; i++) {
      cards[i].style.scrollSnapType = 'x mandatory';
      cards[i].style.flex = '0 0 auto';
      cards[i].style.marginRight = 'clamp(12px,2vw,16px)';
    }
  };
    var hIn = document.getElementById('hIn');
    var hOut = document.getElementById('hOut');
    if (hIn) hIn.addEventListener('change', updateNightsDisplay);
    if (hOut) hOut.addEventListener('change', updateNightsDisplay);

    /* ── STICKY SEARCH EXPANSION ──────────────────────────────────── */
    var kPill = document.querySelector('.kpill');
    if (kPill) {
      var lastScroll = 0;
      var isExpanded = true; // Start expanded at top
      window.addEventListener('scroll', function() {
        var currentScroll = window.pageYOffset || document.documentElement.scrollTop;
        if (currentScroll > 100 && currentScroll > lastScroll) {
          // Scrolling down - compact
          if (isExpanded) {
            kPill.classList.add('kpill-sticky');
            kPill.classList.remove('kpill-expanded');
          }
          isExpanded = false;
        } else if (currentScroll < 100) {
          // At top - expand
          kPill.classList.add('kpill-expanded');
          kPill.classList.remove('kpill-sticky');
          isExpanded = true;
        } else if (!isExpanded && !kPill.classList.contains('kpill-sticky')) {
          // User clicked to expand while scrolling
          kPill.classList.add('kpill-expanded');
          kPill.classList.remove('kpill-sticky');
          isExpanded = true;
        }
        lastScroll = currentScroll <= 0 ? 0 : currentScroll;
      });
      // Click compact bar to expand full search
      kPill.addEventListener('click', function(e) {
        if (kPill.classList.contains('kpill-sticky')) {
          kPill.classList.remove('kpill-sticky');
          kPill.classList.add('kpill-expanded');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (kPill.classList.contains('kpill-expanded')) {
          // Click expanded bar collapses back
          kPill.classList.remove('kpill-expanded');
        }
      });
    }
  });

})();
