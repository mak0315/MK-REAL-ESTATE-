/**
 * KOR DA — QUICK SEARCH PILL (quick-search.js)
 *
 * Drives the compact "Where / When / Who" hero pill and its search dialog.
 * It is a presentation layer only: every control inside the dialog is the
 * original stay-search form (#hCity, #hIn, #hOut, #hGuests, budgets, type,
 * bedrooms, special). doSearch() and the WhatsApp submission are untouched.
 */
(function(){
  'use strict';

  function byId(id){ return document.getElementById(id); }

  function fmtDate(v){
    if (!v) return '';
    var d = new Date(v + 'T00:00:00');
    if (isNaN(d.getTime())) return '';
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return d.getDate() + ' ' + months[d.getMonth()];
  }

  function areaLabel(){
    var sel = byId('hCity');
    if (!sel || !sel.value) return '';
    var opt = sel.options[sel.selectedIndex];
    var text = opt ? opt.textContent : sel.value;
    return String(text).replace(/\s*,\s*Islamabad\s*$/i, '').trim();
  }

  function sync(){
    var where = areaLabel();

    var inEl = byId('hIn'), outEl = byId('hOut'), guestsEl = byId('hGuests');

    var when = '';
    if (inEl && inEl.value) {
      when = fmtDate(inEl.value);
      if (outEl && outEl.value) when += ' \u2013 ' + fmtDate(outEl.value);
    }

    var who = (guestsEl && guestsEl.value) ? guestsEl.value : '';

    setText('kPillWhere', where || 'Where do you want to stay?');
    setText('kPillWhen', when || 'Add dates');
    setText('kPillWho', who || 'Add guests');
    setText('kPillMobT', where || 'Where to?');
    setText('kPillMobS', (when || 'Add dates') + ' \u00b7 ' + (who || 'Add guests'));
  }

  function setText(id, value){
    var el = byId(id);
    if (el) el.textContent = value;
  }

  var modal = null;
  var pill = null;
  var lastFocus = null;

  function open(section){
    if (!modal) return;
    lastFocus = document.activeElement;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (pill) pill.setAttribute('aria-expanded', 'true');

    sync();

    var body = modal.querySelector('.kmodal-body');
    if (!body) return;

    var map = { where: 'kSecWhere', when: 'kSecWhen', who: 'kSecWho' };
    var target = section && map[section] ? byId(map[section]) : null;

    if (target) {
      body.scrollTop = Math.max(0, target.offsetTop - 10);
    } else {
      body.scrollTop = 0;
    }
  }

  function close(){
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (pill) pill.setAttribute('aria-expanded', 'false');
    sync();
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus(); } catch (e) {}
    }
  }

  function resetForm(){
    var clearIds = ['hCity','hIn','hOut','hBudgetMin','hBudgetMax','hPropType','hBedReq','hSpecial'];
    for (var i = 0; i < clearIds.length; i++) {
      var el = byId(clearIds[i]);
      if (!el) continue;
      el.value = '';
      el.classList.remove('err');
    }

    /* Original markup defaults to "3-4 guests" (index 2) */
    var guests = byId('hGuests');
    if (guests) {
      guests.selectedIndex = 2;
      guests.classList.remove('err');
    }

    var nights = byId('hNights');
    if (nights) {
      nights.style.display = 'none';
      nights.textContent = '';
    }

    sync();
  }

  function init(){
    modal = byId('kSearch');
    pill = byId('kPill');
    if (!pill || !modal) return;

    pill.addEventListener('click', function(e){
      var seg = e.target && e.target.closest ? e.target.closest('[data-ksec]') : null;
      open(seg ? seg.getAttribute('data-ksec') : null);
    });

    pill.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        open();
      }
    });

    modal.addEventListener('click', function(e){
      if (e.target && e.target.closest && e.target.closest('[data-kclose]')) {
        e.preventDefault();
        close();
      }
    });

    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && !modal.hidden) close();
    });

    /* Keep the pill summary in step with the real fields */
    var fields = ['hCity','hIn','hOut','hGuests','hBudgetMin','hBudgetMax','hPropType','hBedReq'];
    for (var i = 0; i < fields.length; i++) {
      var el = byId(fields[i]);
      if (!el) continue;
      el.addEventListener('change', sync);
      el.addEventListener('input', sync);
    }

    /* The area strip sets #hCity programmatically */
    var strip = byId('astrip');
    if (strip) {
      strip.addEventListener('click', function(){
        window.setTimeout(sync, 60);
      });
    }

    var clear = byId('kClear');
    if (clear) clear.addEventListener('click', resetForm);

    /* doSearch() opens WhatsApp in a new tab; close the dialog once we lose focus */
    var submit = byId('kSubmit');
    if (submit) {
      submit.addEventListener('click', function(){
        window.setTimeout(function(){
          if (document.hidden) close();
        }, 500);
      });
    }

    sync();
    window.kSyncPill = sync;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
