(function () {
  var W = window.WEDDING;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- floral ornaments (inline SVG sprite) ---- */
  var petals = [0, 72, 144, 216, 288].map(function (a) {
    return '<ellipse cx="0" cy="-5" rx="2.8" ry="4.6" transform="rotate(' + a + ')"/>';
  }).join('');
  var sprite =
    '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<symbol id="bloom" viewBox="-10 -10 20 20">' + petals + '<circle r="1.1"/></symbol>' +
    '<symbol id="corner" viewBox="0 0 140 140" overflow="visible">' +
      '<path d="M4 4C44 6 92 34 128 128"/><path d="M4 4C30 30 40 60 36 100"/>' +
      '<path d="M34 14c8-10 20-10 28-4-8 8-18 10-28 4z"/><path d="M60 28c10-8 22-6 28 2-10 6-20 6-28-2z"/>' +
      '<path d="M84 56c10-6 20-2 24 8-10 4-20 2-24-8z"/><path d="M106 90c8-6 18-2 20 8-9 3-17 1-20-8z"/>' +
      '<path d="M14 32c-8 8-8 18-2 24 8-6 10-14 2-24z"/><path d="M28 66c-8 6-8 16-2 22 8-6 8-14 2-22z"/>' +
      '<use href="#bloom" x="40" y="34" width="24" height="24"/><use href="#bloom" x="86" y="80" width="24" height="24"/>' +
      '<use href="#bloom" x="20" y="98" width="20" height="20"/><use href="#bloom" x="0" y="0" width="16" height="16"/>' +
    '</symbol>' +
    '<symbol id="divider" viewBox="0 0 240 24" overflow="visible">' +
      '<path d="M0 12H78"/><path d="M162 12H240"/>' +
      '<path d="M98 12C92 5 84 5 78 10C84 17 92 17 98 12z"/><path d="M142 12C148 5 156 5 162 10C156 17 148 17 142 12z"/>' +
      '<use href="#bloom" x="108" y="0" width="24" height="24"/>' +
    '</symbol></defs></svg>';
  document.body.insertAdjacentHTML('afterbegin', sprite);

  /* ---- bind wedding data ---- */
  var d = new Date(W.weddingDate);
  var fmt = function (o) { return new Intl.DateTimeFormat(W.locale, Object.assign({ timeZone: W.timeZone }, o)).format(d); };
  var values = {
    bride: W.bride, groom: W.groom,
    initials: W.bride.charAt(0) + ' & ' + W.groom.charAt(0),
    dateLong: fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  };
  $$('[data-bind]').forEach(function (el) { var v = values[el.dataset.bind]; if (v != null) el.textContent = v; });
  ['akad', 'reception'].forEach(function (k) {
    var ev = W[k]; if (!ev) return;
    $$('[data-' + k + ']').forEach(function (el) { var v = ev[el.getAttribute('data-' + k)]; if (v != null) el.textContent = v; });
    $$('[data-map="' + k + '"]').forEach(function (a) { a.href = ev.mapUrl; });
  });
  var home = document.body.dataset.page === 'home';
  document.title = home ? 'The Wedding of ' + W.bride + ' & ' + W.groom : 'RSVP & Guest Wishes · ' + W.bride + ' & ' + W.groom;

  /* ---- header state ---- */
  var header = $('.site-header');
  if (home && header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---- scroll reveal ---- */
  var revealStarted = false;
  function startReveal() {
    if (revealStarted) return; revealStarted = true;
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---- countdown ---- */
  function startCountdown() {
    var box = $('#cd'); if (!box) return;
    var pad = function (n) { return String(n).padStart(2, '0'); };
    function tick() {
      var ms = d.getTime() - Date.now();
      if (ms <= 0) { box.hidden = true; $('#cd-done').hidden = false; return false; }
      var s = Math.floor(ms / 1000);
      $('#cd-d').textContent = pad(Math.floor(s / 86400));
      $('#cd-h').textContent = pad(Math.floor(s % 86400 / 3600));
      $('#cd-m').textContent = pad(Math.floor(s % 3600 / 60));
      $('#cd-s').textContent = pad(s % 60);
      return true;
    }
    if (tick()) { var t = setInterval(function () { if (!tick()) clearInterval(t); }, 1000); }
  }

  /* ---- opening invitation ---- */
  var cover = $('#cover');
  if (cover) {
    var guest = new URLSearchParams(location.search).get('to');
    if (guest) $('#guestName').textContent = guest.slice(0, 60);
    var opened = false;
    try { opened = sessionStorage.getItem('invite-opened') === '1'; } catch (e) {}
    var finish = function () { cover.hidden = true; };
    if (opened) { cover.hidden = true; document.body.classList.remove('locked'); startReveal(); }
    else {
      $('#openBtn').addEventListener('click', function () {
        try { sessionStorage.setItem('invite-opened', '1'); } catch (e) {}
        cover.classList.add('is-open');
        document.body.classList.remove('locked');
        window.scrollTo(0, 0);
        setTimeout(startReveal, 700);
        setTimeout(finish, 2200);
      });
      setTimeout(function () { var b = $('#openBtn'); if (b) b.focus({ preventScroll: true }); }, 300);
    }
  } else { startReveal(); }
  startCountdown();
})();
// Background music
(function () {
  const music = document.getElementById("bgMusic");
  const button = document.getElementById("musicBtn");
  const openBtn = document.getElementById("openBtn");

  if (!music || !button) return;

  function updateButton() {
    const playing = !music.paused;
    button.classList.toggle("playing", playing);
    button.textContent = playing ? "♫" : "♪";
    button.setAttribute(
      "aria-label",
      playing ? "Pause music" : "Play music"
    );
  }

  async function playMusic() {
    try {
      await music.play();
    } catch (error) {
      console.log("Music playback needs user interaction.");
    }
    updateButton();
  }

  if (openBtn) {
    openBtn.addEventListener("click", playMusic);
  }

  button.addEventListener("click", async function () {
    if (music.paused) {
      await playMusic();
    } else {
      music.pause();
      updateButton();
    }
  });

  music.addEventListener("play", updateButton);
  music.addEventListener("pause", updateButton);
})();
