(function () {
  'use strict';

  /* ---------- invitation envelope ---------- */

  var env = document.getElementById('env');
  var seal = document.getElementById('seal');
  var opened = false;

  document.body.classList.add('locked');

  function openInvitation() {
    if (opened) return;
    opened = true;
    env.classList.add('open');
    startMusic();
    window.setTimeout(function () {
      env.classList.add('gone');
      document.body.classList.remove('locked');
    }, 900);
  }

  if (seal) {
    seal.addEventListener('click', openInvitation);
  }

  /* ---------- countdown to 24 Dec 2026, 20:00 Cairo (UTC+2) ---------- */

  var target = Date.UTC(2026, 11, 24, 18, 0, 0);
  var elD = document.getElementById('cd-d');
  var elH = document.getElementById('cd-h');
  var elM = document.getElementById('cd-m');
  var elS = document.getElementById('cd-s');

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function tick() {
    var left = target - Date.now();
    if (left < 0) left = 0;
    var d = Math.floor(left / 86400000);
    var h = Math.floor((left % 86400000) / 3600000);
    var m = Math.floor((left % 3600000) / 60000);
    var s = Math.floor((left % 60000) / 1000);
    if (elD) elD.textContent = d;
    if (elH) elH.textContent = pad(h);
    if (elM) elM.textContent = pad(m);
    if (elS) elS.textContent = pad(s);
  }

  tick();
  window.setInterval(tick, 1000);

  /* ---------- add to calendar + share ---------- */

  var cal = document.getElementById('calLink');
  if (cal) {
    cal.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent('Ahmed & Radwa wedding') +
      '&dates=20261224T180000Z/20261224T210000Z' +
      '&ctz=Africa%2FCairo' +
      '&location=' + encodeURIComponent('Zeezit Hall, Kafr Tanah, Mansoura') +
      '&details=' + encodeURIComponent('The wedding of Ahmed and Radwa. 8:00 PM, Zeezit Hall, Kafr Tanah, Mansoura.');
  }

  var share = document.getElementById('shareLink');
  if (share) {
    share.href = 'https://wa.me/?text=' + encodeURIComponent(
      'Ahmed & Radwa are getting married\nThursday 24 December 2026, 8:00 PM\nZeezit Hall, Kafr Tanah, Mansoura\n\n' + window.location.href
    );
  }

  /* ---------- music ---------- */

  var player = document.getElementById('player');
  var musicBtn = document.getElementById('music');
  var playing = false;
  var VIDEO = 'wZzjbnSzkkw';
  var START = 72;

  function startMusic() {
    if (!player || playing) return;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + VIDEO +
      '?start=' + START + '&autoplay=1&loop=1&playlist=' + VIDEO +
      '&controls=0&modestbranding=1&playsinline=1&rel=0';
    f.width = '1';
    f.height = '1';
    f.title = 'Wedding music';
    f.allow = 'autoplay; encrypted-media';
    f.setAttribute('frameborder', '0');
    player.appendChild(f);
    playing = true;
    if (musicBtn) {
      musicBtn.classList.add('playing');
      musicBtn.setAttribute('aria-pressed', 'true');
      musicBtn.setAttribute('aria-label', 'Stop music');
    }
  }

  function stopMusic() {
    if (!player || !playing) return;
    player.innerHTML = '';
    playing = false;
    if (musicBtn) {
      musicBtn.classList.remove('playing');
      musicBtn.setAttribute('aria-pressed', 'false');
      musicBtn.setAttribute('aria-label', 'Play music');
    }
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', function () {
      if (playing) { stopMusic(); } else { startMusic(); }
    });
  }

  /* ---------- gallery lightbox ---------- */

  var gallery = document.getElementById('gallery');
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxClose = document.getElementById('lightboxClose');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.classList.remove('locked');
  }

  if (gallery && lightbox && lightboxImg) {
    gallery.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-full]') : null;
      if (!btn) return;
      lightboxImg.src = btn.getAttribute('data-full');
      lightbox.hidden = false;
      document.body.classList.add('locked');
    });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ---------- gentle reveal ---------- */

  var blocks = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.transition = 'opacity .8s ease, transform .8s ease';
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'none';
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    Array.prototype.forEach.call(blocks, function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(24px)';
      }
      io.observe(el);
    });
  }
})();
