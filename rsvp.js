(function () {
  var W = window.WEDDING, S = W.supabase || {};
  var configured = S.url && S.anonKey && !/YOUR-/.test(S.url + S.anonKey);
  var $ = function (s) { return document.querySelector(s); };
  var PAGE = 8, offset = 0;

  /* ---- Supabase REST helper (no SDK, no sign-in: uses the public anon key) ---- */
  function api(path, opts) {
    opts = opts || {};
    var headers = Object.assign({
      apikey: S.anonKey, Authorization: 'Bearer ' + S.anonKey, 'Content-Type': 'application/json'
    }, opts.headers || {});
    return fetch(S.url.replace(/\/$/, '') + '/rest/v1/' + path, Object.assign({}, opts, { headers: headers }));
  }
  function totalFrom(res) { var m = (res.headers.get('content-range') || '').split('/')[1]; return parseInt(m, 10) || 0; }
  function count(filter) {
    return api('rsvps?select=id&limit=1&' + filter, { headers: { Prefer: 'count=exact' } })
      .then(function (r) { if (!r.ok) throw new Error('count'); return totalFrom(r); });
  }

  /* ---- toast ---- */
  function toast(msg, type) {
    var el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' error' : '');
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 500); }, 5000);
  }

  /* ---- form state ---- */
  var form = $('#rsvp-form'), guests = 1;
  var guestsOut = $('#guests'), guestsField = $('#guests-field');
  function setGuests(n) { guests = Math.max(1, Math.min(10, n)); guestsOut.textContent = guests; }
  $('#minus').addEventListener('click', function () { setGuests(guests - 1); });
  $('#plus').addEventListener('click', function () { setGuests(guests + 1); });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'attendance') { guestsField.hidden = e.target.value !== 'attending'; clearErr('attendance'); }
  });
  var msg = $('#message');
  msg.addEventListener('input', function () { $('#count').textContent = msg.value.length + ' / 500'; });
  $('#name').addEventListener('input', function () { clearErr('name'); });

  function setErr(field, text) {
    var wrap = document.querySelector('[data-field="' + field + '"]');
    $('#err-' + field).textContent = text;
    if (wrap) wrap.classList.add('invalid');
  }
  function clearErr(field) {
    var wrap = document.querySelector('[data-field="' + field + '"]');
    $('#err-' + field).textContent = '';
    if (wrap) wrap.classList.remove('invalid');
  }
  function val() {
    ['name', 'attendance', 'guests', 'message'].forEach(clearErr);
    var name = $('#name').value.trim().replace(/\s+/g, ' ');
    var att = (form.querySelector('input[name="attendance"]:checked') || {}).value;
    var text = msg.value.trim();
    var first = null;
    function bad(f, t, focusSel) { setErr(f, t); if (!first) first = focusSel; }
    if (name.length < 2) bad('name', 'Please enter your name (at least 2 characters).', '#name');
    if (!att) bad('attendance', 'Please tell us whether you will attend.', '#att-yes');
    if (att === 'attending' && (guests < 1 || guests > 10)) bad('guests', 'Choose between 1 and 10 guests.', '#plus');
    if (text.length > 500) bad('message', 'Please keep your wish under 500 characters.', '#message');
    if (first) { $(first).focus(); return null; }
    return { name: name, attendance: att, guests: att === 'attending' ? guests : 0, message: text || null };
  }

  /* ---- submit ---- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('#company').value) { showThanks('x', 'attending'); return; } // honeypot: silently ignore bots
    var payload = val(); if (!payload) return;
    if (!configured) { toast('The guestbook is not connected yet. Add your Supabase details in js/config.js.', 'error'); return; }
    var last = 0; try { last = +localStorage.getItem('rsvp-last') || 0; } catch (x) {}
    if (Date.now() - last < 15000) { toast('Please wait a few seconds before sending another response.', 'error'); return; }
    var btn = $('#submit'); btn.disabled = true; btn.textContent = 'Sending\u2026';
    api('rsvps', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(payload) })
      .then(function (r) {
        if (!r.ok) throw new Error('status ' + r.status);
        try { localStorage.setItem('rsvp-last', String(Date.now())); } catch (x) {}
        showThanks(payload.name, payload.attendance);
        toast('Thank you, ' + payload.name.split(' ')[0] + '. Your response has been saved.');
        loadStats(); loadWishes(true);
      })
      .catch(function () { toast('We could not send your response. Check your connection and try again.', 'error'); })
      .then(function () { btn.disabled = false; btn.textContent = 'Send my response'; });
  });
  function showThanks(name, att) {
    form.hidden = true; $('#thanks').hidden = false;
    $('#thanks-msg').textContent = att === 'attending'
      ? 'We are so glad you can celebrate with us. We look forward to seeing you.'
      : 'We will miss you, and we are grateful for your kind thoughts and prayers.';
    $('#thanks').focus();
  }
  $('#again').addEventListener('click', function () {
    form.reset(); setGuests(1); guestsField.hidden = true; $('#count').textContent = '0 / 500';
    $('#thanks').hidden = true; form.hidden = false; $('#name').focus();
  });

  /* ---- guestbook ---- */
  function ago(iso) {
    var s = (new Date(iso) - Date.now()) / 1000, rtf = new Intl.RelativeTimeFormat(W.locale, { numeric: 'auto' });
    var u = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (var i = 0; i < u.length; i++) if (Math.abs(s) >= u[i][1]) return rtf.format(Math.round(s / u[i][1]), u[i][0]);
    return 'just now';
  }
  function card(w) {
    var a = document.createElement('article'); a.className = 'wish';
    var h = document.createElement('h3'); h.textContent = w.name;
    var m = document.createElement('p'); m.className = 'meta';
    m.textContent = (w.attendance === 'attending' ? 'Will attend' : 'Unable to attend') + ', ' + ago(w.created_at);
    var p = document.createElement('p'); p.textContent = w.message;
    a.appendChild(h); a.appendChild(m); a.appendChild(p); return a;
  }
  var state = $('#book-state'), list = $('#wishes'), more = $('#more');
  function loadWishes(reset) {
    if (!configured) { state.textContent = 'The guestbook will appear here once Supabase is connected.'; return Promise.resolve(); }
    if (reset) { offset = 0; list.textContent = ''; }
    more.disabled = true;
    return api('rsvps?select=id,name,attendance,message,created_at&message=not.is.null&order=created_at.desc&limit=' + PAGE + '&offset=' + offset,
      { headers: { Prefer: 'count=exact' } })
      .then(function (r) { if (!r.ok) throw new Error(); var t = totalFrom(r); return r.json().then(function (rows) { return { rows: rows, total: t }; }); })
      .then(function (o) {
        o.rows.forEach(function (w) { list.appendChild(card(w)); });
        offset += o.rows.length;
        more.hidden = offset >= o.total; more.disabled = false;
        state.textContent = o.total === 0 ? 'No wishes yet. Be the first to write one.' : '';
        return o.total;
      })
      .catch(function () { more.disabled = false; state.textContent = 'We could not load the wishes. Please refresh the page.'; });
  }
  function loadStats() {
    if (!configured) return;
    Promise.all([count('attendance=eq.attending'), count('message=not.is.null')]).then(function (r) {
      $('#st-att').textContent = r[0]; $('#st-wish').textContent = r[1]; $('#stats').hidden = false;
    }).catch(function () {});
  }
  more.addEventListener('click', function () { loadWishes(false); });
  loadStats();
  loadWishes(true);
})();
