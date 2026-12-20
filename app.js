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

/* ---------- RSVP and guest uploads (Supabase) ---------- */

(function () {
  'use strict';

  var SUPA = 'https://wddzdsmjdejjrfbipztz.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndkZHpkc21qZGVqanJmYmlwenR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3ODA2NzgsImV4cCI6MjExMzM1NjY3OH0.iM7kIj2G-GWzqSpfLGnJCei5HZmTok04oBYmvie3bEE';
  var MAX_MB = 25;
  var MAX_FILES = 10;

  var form = document.getElementById('rsvpForm');
  if (!form) return;

  var choice = document.getElementById('choice');
  var attending = 'yes';
  var guestsField = document.getElementById('guestsField');
  var msg = document.getElementById('rsvpMsg');
  var submit = document.getElementById('rsvpSubmit');

  choice.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-v]') : null;
    if (!b) return;
    attending = b.getAttribute('data-v');
    Array.prototype.forEach.call(choice.querySelectorAll('button'), function (x) {
      x.classList.toggle('on', x === b);
    });
    guestsField.style.display = attending === 'yes' ? '' : 'none';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.textContent = '';
    msg.classList.remove('ok');
    var name = form.name.value.trim();
    if (!name) { msg.textContent = 'Please write your name.'; form.name.focus(); return; }
    var guests = attending === 'yes' ? Math.max(1, Math.min(30, parseInt(form.guests.value, 10) || 1)) : 0;
    submit.disabled = true;
    submit.textContent = 'Sending...';

    fetch(SUPA + '/rest/v1/rsvp', {
      method: 'POST',
      headers: {
        'apikey': KEY,
        'Authorization': 'Bearer ' + KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        name: name,
        attending: attending === 'yes',
        guests: guests,
        note: form.note.value.trim() || null
      })
    }).then(function (r) {
      if (!r.ok) throw new Error('bad status ' + r.status);
      form.hidden = true;
      var done = document.getElementById('rsvpDone');
      document.getElementById('rsvpDoneText').textContent =
        attending === 'yes'
          ? 'Your reply is with us, ' + name + '. We cannot wait to celebrate with you.'
          : 'Thank you for letting us know, ' + name + '. You will be missed.';
      done.hidden = false;
    }).catch(function () {
      submit.disabled = false;
      submit.textContent = 'Send RSVP';
      msg.textContent = 'That did not go through. Please check your connection and try again.';
    });
  });

  /* ---------- uploads ---------- */

  var upForm = document.getElementById('upForm');
  var filesInput = document.getElementById('files');
  var list = document.getElementById('uploads');
  var upMsg = document.getElementById('upMsg');
  var upSubmit = document.getElementById('upSubmit');
  var pickText = document.getElementById('pickText');
  var picked = [];

  function human(bytes) {
    if (bytes > 1048576) return (bytes / 1048576).toFixed(1) + ' MB';
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  filesInput.addEventListener('change', function () {
    upMsg.textContent = '';
    picked = Array.prototype.slice.call(filesInput.files || []).slice(0, MAX_FILES);
    list.innerHTML = '';
    picked.forEach(function (f, i) {
      var li = document.createElement('li');
      li.id = 'u' + i;
      li.innerHTML = '<span class="row"><bdi></bdi><span class="state"></span></span><span class="bar"><i></i></span>';
      li.querySelector('bdi').textContent = f.name;
      var state = li.querySelector('.state');
      if (f.size > MAX_MB * 1048576) {
        li.className = 'fail';
        state.textContent = 'too big (' + human(f.size) + ')';
      } else {
        state.textContent = human(f.size) + ' ready';
      }
      list.appendChild(li);
    });
    var usable = picked.filter(function (f) { return f.size <= MAX_MB * 1048576; });
    pickText.textContent = picked.length ? picked.length + ' file' + (picked.length > 1 ? 's' : '') + ' chosen' : 'Choose photos or videos';
    upSubmit.disabled = usable.length === 0;
  });

  function uploadOne(file, li) {
    return new Promise(function (resolve, reject) {
      var who = (upForm.who.value.trim() || 'guest').replace(/[^\p{L}\p{N}]/gu, '').slice(0, 20) || 'guest';
      var ext = (file.name.split('.').pop() || 'bin').replace(/[^a-z0-9]/gi, '').slice(0, 6) || 'bin';
      var path = new Date().toISOString().slice(0, 10) + '/' + who + '-' + Math.random().toString(36).slice(2, 8) + '-' + Date.now() + '.' + ext;
      var xhr = new XMLHttpRequest();
      xhr.open('POST', SUPA + '/storage/v1/object/guest-media/' + encodeURIComponent(path));
      xhr.setRequestHeader('apikey', KEY);
      xhr.setRequestHeader('Authorization', 'Bearer ' + KEY);
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      xhr.upload.onprogress = function (e) {
        if (!e.lengthComputable) return;
        li.querySelector('.bar i').style.width = Math.round((e.loaded / e.total) * 100) + '%';
        li.querySelector('.state').textContent = Math.round((e.loaded / e.total) * 100) + '%';
      };
      xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
          li.className = 'ok';
          li.querySelector('.bar i').style.width = '100%';
          li.querySelector('.state').textContent = 'sent';
          resolve();
        } else {
          li.className = 'fail';
          li.querySelector('.state').textContent = 'failed';
          reject(new Error('status ' + xhr.status));
        }
      };
      xhr.onerror = function () {
        li.className = 'fail';
        li.querySelector('.state').textContent = 'failed';
        reject(new Error('network'));
      };
      xhr.send(file);
    });
  }

  upForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var usable = picked.filter(function (f) { return f.size <= MAX_MB * 1048576; });
    if (!usable.length) return;
    upMsg.textContent = '';
    upMsg.classList.remove('ok');
    upSubmit.disabled = true;
    upSubmit.textContent = 'Sending...';
    var failed = 0;
    var chain = Promise.resolve();
    usable.forEach(function (f) {
      var idx = picked.indexOf(f);
      var li = document.getElementById('u' + idx);
      chain = chain.then(function () {
        return uploadOne(f, li).catch(function () { failed++; });
      });
    });
    chain.then(function () {
      upSubmit.textContent = 'Send to the hosts';
      upSubmit.disabled = false;
      if (failed === 0) {
        upMsg.classList.add('ok');
        upMsg.textContent = 'Thank you, your files are with the hosts.';
        filesInput.value = '';
        picked = [];
        pickText.textContent = 'Choose photos or videos';
      } else {
        upMsg.textContent = failed + ' file' + (failed > 1 ? 's' : '') + ' did not go through. Please try again.';
      }
    });
  });
})();
