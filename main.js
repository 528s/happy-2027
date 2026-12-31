/* 2027 新年快乐 — interactions
   - warm-gold canvas fireworks (hand-rolled, no runtime dependency)
   - canvas-confetti (vendored, ISC)
   - fortune draw, share, poster modal
*/
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  function reducedMotion() { return reduceMotionQuery.matches; }
  function isSmallScreen() { return window.innerWidth < 640; }
  function rand(min, max) { return min + Math.random() * (max - min); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function clamp(value, min, max) { return Math.min(Math.max(value, min), max); }

  var SHARE_URL = 'https://528s.github.io/happy-2027/';
  var SHARE_TITLE = '2027 新年快乐｜接住这份喜悦';
  var SHARE_TEXT = '愿你所求皆如愿，所行化坦途。2027 新年快乐，来接住这份喜悦：' + SHARE_URL;

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  var toast = $('toast');
  var toastTimer = 0;
  function hideToast() {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.classList.remove('is-visible');
  }
  function showToast(message, duration) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, duration || 2600);
  }

  /* ------------------------------------------------------------------------
     Canvas fireworks — champagne-gold palette, soft bloom, gentle fall
     ------------------------------------------------------------------------ */
  var canvas = $('fireworks');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var fireworks = {
    W: 0,
    H: 0,
    dpr: 1,
    running: false,
    rafId: 0,
    lastTs: 0,
    rockets: [],
    particles: [],
    flashes: [],
    timers: new Set(),
    maxParticles: 1500
  };
  var FIREWORK_PALETTES = [
    ['#ffe8ad', '#ffd27a', '#f3b65c', '#fff3d6'],
    ['#fff2d0', '#ffdc9a', '#e9bd72', '#ffcf87'],
    ['#ffd28a', '#ffad78', '#ffe4b3', '#f7bd74'],
    ['#ffd9b4', '#ffb894', '#f7cc8d', '#ffe9cd']
  ];

  function resizeFireworks() {
    if (!canvas || !ctx) return;
    var width = window.innerWidth || document.documentElement.clientWidth || 360;
    var height = window.innerHeight || document.documentElement.clientHeight || 640;
    fireworks.W = width;
    fireworks.H = height;
    fireworks.dpr = Math.min(window.devicePixelRatio || 1, 2);
    fireworks.maxParticles = width < 640 ? 820 : 1500;
    canvas.width = Math.round(width * fireworks.dpr);
    canvas.height = Math.round(height * fireworks.dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(fireworks.dpr, 0, 0, fireworks.dpr, 0, 0);
  }

  function clearFireworkTimers() {
    fireworks.timers.forEach(function (id) { window.clearTimeout(id); });
    fireworks.timers.clear();
  }

  function clearFireworkCanvas() {
    if (!ctx || !canvas) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  function stopFireworks() {
    clearFireworkTimers();
    if (fireworks.rafId) window.cancelAnimationFrame(fireworks.rafId);
    fireworks.rafId = 0;
    fireworks.running = false;
    fireworks.lastTs = 0;
    fireworks.rockets.length = 0;
    fireworks.particles.length = 0;
    fireworks.flashes.length = 0;
    clearFireworkCanvas();
  }

  function ensureFireworkLoop() {
    if (fireworks.running || !ctx) return;
    fireworks.running = true;
    fireworks.lastTs = 0;
    fireworks.rafId = window.requestAnimationFrame(drawFireworks);
  }

  function later(fn, delay) {
    var id = window.setTimeout(function () {
      fireworks.timers.delete(id);
      fn();
    }, delay);
    fireworks.timers.add(id);
  }

  function launchRocket(options) {
    if (!ctx || reducedMotion()) return;
    options = options || {};
    var W = fireworks.W;
    var H = fireworks.H;
    var small = isSmallScreen();
    var targetX = options.x != null ? options.x : W * rand(small ? 0.24 : 0.2, small ? 0.76 : 0.8);
    var targetY = options.y != null ? options.y : H * rand(0.14, 0.4);
    var startX = clamp(targetX + rand(-W * 0.05, W * 0.05), 12, W - 12);
    var startY = H + 8;
    var frames = rand(29, 39);
    var gravity = 0.045;
    var vy = (targetY - startY - 0.5 * gravity * frames * frames) / frames;
    var vx = (targetX - startX) / frames;
    fireworks.rockets.push({
      x: startX,
      y: startY,
      px: startX,
      py: startY,
      vx: vx,
      vy: vy,
      gravity: gravity,
      t: 0,
      T: frames,
      targetX: targetX,
      targetY: targetY,
      palette: options.palette || pick(FIREWORK_PALETTES),
      scale: options.scale || 1,
      lineWidth: rand(1.2, 1.8)
    });
    ensureFireworkLoop();
  }

  function explodeRocket(rocket) {
    var small = isSmallScreen();
    var power = rocket.scale || 1;
    var count = Math.round(rand(small ? 46 : 66, small ? 68 : 96) * power);
    var space = fireworks.maxParticles - fireworks.particles.length;
    count = Math.min(count, Math.max(0, space));
    if (count <= 0) return;
    var style = Math.random();
    var ring = style < 0.28;
    var willow = style > 0.84;
    var palette = rocket.palette;
    for (var i = 0; i < count; i++) {
      var angle = (i / count) * Math.PI * 2 + rand(-0.06, 0.06);
      var speed;
      if (ring) {
        speed = rand(3.5, 4.3);
      } else if (willow) {
        speed = Math.pow(Math.random(), 0.6) * 5.2 + 0.8;
      } else {
        speed = Math.sqrt(Math.random()) * 5.4 + 0.55;
      }
      var streamer = i % 11 === 0;
      if (streamer) speed *= rand(1.35, 1.75);
      fireworks.particles.push({
        x: rocket.targetX,
        y: rocket.targetY,
        px: rocket.targetX,
        py: rocket.targetY,
        vx: Math.cos(angle) * speed * power + rand(-0.22, 0.22),
        vy: Math.sin(angle) * speed * power + rand(-0.22, 0.22),
        gravity: (willow ? 0.052 : 0.036) + rand(0, 0.016),
        friction: willow ? 0.982 : 0.971,
        life: 1,
        decay: rand(0.011, 0.019) * (streamer ? 0.8 : 1) * (willow ? 0.85 : 1),
        size: streamer ? rand(1.7, 2.5) : rand(1.05, 2.05),
        color: palette[i % palette.length],
        twinkle: Math.random() < 0.24 ? rand(0.04, 0.1) : 0,
        phase: rand(0, Math.PI * 2)
      });
    }
    fireworks.flashes.push({
      x: rocket.targetX,
      y: rocket.targetY,
      age: 0,
      life: 1,
      color: palette[0],
      scale: power
    });
  }

  function drawFireworks(now) {
    if (!fireworks.running || !ctx) return;
    var dt = fireworks.lastTs ? Math.min((now - fireworks.lastTs) / 16.6667, 2.4) : 1;
    if (dt <= 0) dt = 1;
    fireworks.lastTs = now;
    var W = fireworks.W;
    var H = fireworks.H;
    ctx.save();
    // Fade the previous frame toward transparency so the canvas never tints the page.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.17)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    // Rockets
    for (var r = fireworks.rockets.length - 1; r >= 0; r--) {
      var rocket = fireworks.rockets[r];
      rocket.px = rocket.x;
      rocket.py = rocket.y;
      rocket.x += rocket.vx * dt;
      rocket.y += rocket.vy * dt;
      rocket.vy += rocket.gravity * dt;
      rocket.t += dt;
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#ffe7b3';
      ctx.lineWidth = rocket.lineWidth;
      ctx.beginPath();
      ctx.moveTo(rocket.px, rocket.py);
      ctx.lineTo(rocket.x, rocket.y);
      ctx.stroke();
      var head = ctx.createRadialGradient(rocket.x, rocket.y, 0, rocket.x, rocket.y, 8);
      head.addColorStop(0, 'rgba(255,244,214,0.9)');
      head.addColorStop(0.35, 'rgba(255,207,122,0.5)');
      head.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = head;
      ctx.beginPath();
      ctx.arc(rocket.x, rocket.y, 8, 0, Math.PI * 2);
      ctx.fill();
      if (rocket.t >= rocket.T || rocket.vy >= 0) {
        explodeRocket(rocket);
        fireworks.rockets.splice(r, 1);
      }
    }

    // Bloom flashes at each burst's heart
    for (var f = fireworks.flashes.length - 1; f >= 0; f--) {
      var flash = fireworks.flashes[f];
      flash.life -= 0.085 * dt;
      if (flash.life <= 0) {
        fireworks.flashes.splice(f, 1);
        continue;
      }
      var radius = (32 + (1 - flash.life) * 86) * flash.scale;
      var glow = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, radius);
      glow.addColorStop(0, 'rgba(255,238,200,' + (0.24 * flash.life).toFixed(3) + ')');
      glow.addColorStop(0.4, 'rgba(255,200,110,' + (0.1 * flash.life).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(255,170,70,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(flash.x, flash.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sparks
    for (var i = fireworks.particles.length - 1; i >= 0; i--) {
      var p = fireworks.particles[i];
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        fireworks.particles[i] = fireworks.particles[fireworks.particles.length - 1];
        fireworks.particles.pop();
        continue;
      }
      p.px = p.x;
      p.py = p.y;
      var drag = Math.pow(p.friction, dt);
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.phase += dt * 0.55;
      var alpha = Math.max(0, p.life) * 0.92;
      if (p.twinkle) alpha *= 0.68 + 0.32 * Math.sin(p.phase + p.x * 0.05);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * (0.55 + 0.45 * p.life);
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    ctx.restore();
    if (fireworks.rockets.length || fireworks.particles.length || fireworks.flashes.length) {
      fireworks.rafId = window.requestAnimationFrame(drawFireworks);
    } else {
      fireworks.running = false;
      fireworks.rafId = 0;
      fireworks.lastTs = 0;
      clearFireworkCanvas();
    }
  }

  function startFireworkShow(mode) {
    if (reducedMotion() || !ctx) return;
    clearFireworkTimers();
    var small = isSmallScreen();
    if (mode === 'intro') {
      var introShots = small ? 2 : 3;
      for (var i = 0; i < introShots; i++) {
        (function (index) {
          later(function () {
            launchRocket({
              x: fireworks.W * (index === 0 ? 0.5 : index === 1 ? 0.3 : 0.7),
              y: fireworks.H * (index === 0 ? 0.22 : 0.3),
              scale: index === 0 ? 0.92 : 0.7
            });
          }, 750 + index * 520);
        })(i);
      }
      return;
    }
    var big = mode === 'big';
    var shots = big ? (small ? 5 : 8) : (small ? 2 : 4);
    // Two immediate launches for instant feedback, then a gentle volley.
    launchRocket({ x: fireworks.W * rand(0.36, 0.64), y: fireworks.H * rand(0.18, 0.3), scale: big ? 1 : 0.8 });
    if (big) later(function () { launchRocket({ x: fireworks.W * rand(0.22, 0.4), y: fireworks.H * rand(0.22, 0.38), scale: 0.85 }); }, 120);
    for (var j = 1; j < shots; j++) {
      (function (index) {
        var delay = 360 + index * (small ? 400 : 330) + rand(-50, 90);
        later(function () {
          launchRocket({
            x: fireworks.W * rand(0.2, 0.8),
            y: fireworks.H * rand(0.16, 0.44),
            scale: rand(0.7, 1)
          });
        }, Math.max(220, delay));
      })(j);
    }
  }

  /* ------------------------------------------------------------------------
     Gold paper confetti (canvas-confetti, vendored)
     ------------------------------------------------------------------------ */
  var CONFETTI_COLORS = ['#fff1cf', '#f6d68f', '#e4b15b', '#ffd98a', '#ffb98f', '#c53a3a'];
  function confettiBurst(options) {
    if (reducedMotion() || typeof window.confetti !== 'function') return;
    try {
      window.confetti(Object.assign({
        colors: CONFETTI_COLORS,
        disableForReducedMotion: true,
        zIndex: 90,
        gravity: 0.95,
        ticks: 210,
        scalar: 0.92
      }, options));
    } catch (err) { /* celebration is optional */ }
  }
  function celebrate() {
    if (reducedMotion()) return;
    var small = isSmallScreen();
    confettiBurst({
      particleCount: small ? 52 : 92,
      spread: small ? 72 : 86,
      startVelocity: 36,
      origin: { x: 0.5, y: 0.62 }
    });
    window.setTimeout(function () {
      confettiBurst({ particleCount: small ? 26 : 44, angle: 58, spread: 52, startVelocity: 34, origin: { x: 0, y: 0.78 } });
    }, 160);
    window.setTimeout(function () {
      confettiBurst({ particleCount: small ? 26 : 44, angle: 122, spread: 52, startVelocity: 34, origin: { x: 1, y: 0.78 } });
    }, 230);
  }

  /* ------------------------------------------------------------------------
     Fortune draw — 8 warm wishes, never the same one twice in a row
     ------------------------------------------------------------------------ */
  var FORTUNES = [
    {
      no: '01',
      main: ['喜乐如常', '万事胜意'],
      note: '愿你三餐有味，四季有景；寻常日子里，总有小小的欢喜来敲门。',
      tag: '岁岁安康'
    },
    {
      no: '02',
      main: ['心有繁花', '一路生花'],
      note: '愿你看得见远方的光，也珍惜脚下的路；每一次出发，都朝着心之所向。',
      tag: '前程似锦'
    },
    {
      no: '03',
      main: ['所愿皆成', '所行坦途'],
      note: '愿你惦念的事都有好结果，走过的路都算数；山高水长，自有好风光。',
      tag: '顺遂无忧'
    },
    {
      no: '04',
      main: ['平安顺遂', '福气满堂'],
      note: '愿你与家人平安常伴，灯火可亲；一蔬一饭有滋味，一朝一夕皆安心。',
      tag: '阖家安康'
    },
    {
      no: '05',
      main: ['眼里有光', '心中有爱'],
      note: '愿你保持热烈，也保有柔软；被世界温柔以待，也有余力温暖别人。',
      tag: '温暖明亮'
    },
    {
      no: '06',
      main: ['财源广进', '好运连连'],
      note: '愿你的努力都有回响，付出都有收获；口袋鼓鼓，心里也踏实安稳。',
      tag: '丰盛有余'
    },
    {
      no: '07',
      main: ['自在如风', '明朗如月'],
      note: '愿你少一些内耗，多一些从容；想做的事勇敢去做，想见的人早日相见。',
      tag: '自在从容'
    },
    {
      no: '08',
      main: ['得偿所愿', '未来可期'],
      note: '愿你所有的等待都不被辜负，所有的坚持都通向花开；明天比今天更好一点。',
      tag: '万事可期'
    }
  ];

  var fortuneEl = $('fortune');
  var fortuneNo = $('fortuneNo');
  var fortuneMain = $('fortuneMain');
  var fortuneNote = $('fortuneNote');
  var fortuneTag = $('fortuneTag');
  var drawWishBtn = $('drawWish');
  var lastFortune = 0;
  var drawing = false;

  function paintFortune(item) {
    fortuneNo.textContent = '第 ' + item.no + ' 签';
    fortuneMain.textContent = '';
    item.main.forEach(function (line) {
      var span = document.createElement('span');
      span.textContent = line;
      fortuneMain.appendChild(span);
    });
    fortuneNote.textContent = item.note;
    fortuneTag.textContent = item.tag;
    if (fortuneEl) {
      fortuneEl.setAttribute('aria-label', '新岁第一签：' + item.main.join('，') + '。' + item.note);
    }
  }

  function drawWish() {
    if (drawing || !fortuneEl) return;
    var next = Math.floor(Math.random() * (FORTUNES.length - 1));
    if (next >= lastFortune) next += 1;
    lastFortune = next;
    var item = FORTUNES[next];
    drawing = true;
    if (drawWishBtn) {
      drawWishBtn.classList.add('is-spinning');
      drawWishBtn.setAttribute('aria-busy', 'true');
    }
    var finish = function () {
      paintFortune(item);
      drawing = false;
      if (drawWishBtn) {
        drawWishBtn.classList.remove('is-spinning');
        drawWishBtn.removeAttribute('aria-busy');
      }
      showToast('抽到了第 ' + item.no + ' 签 · ' + item.tag, 2400);
    };
    if (reducedMotion()) {
      finish();
      return;
    }
    fortuneEl.classList.add('is-switching');
    window.setTimeout(function () {
      fortuneEl.classList.remove('is-switching');
      paintFortune(item);
      fortuneEl.classList.add('is-entering');
      window.setTimeout(function () {
        fortuneEl.classList.remove('is-entering');
        drawing = false;
        if (drawWishBtn) {
          drawWishBtn.classList.remove('is-spinning');
          drawWishBtn.removeAttribute('aria-busy');
        }
      }, 460);
      showToast('抽到了第 ' + item.no + ' 签 · ' + item.tag, 2400);
    }, 220);
  }

  if (drawWishBtn) drawWishBtn.addEventListener('click', drawWish);
  if (fortuneEl) fortuneEl.addEventListener('click', drawWish);

  /* ------------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (revealEls.length) {
    if (!('IntersectionObserver' in window) || reducedMotion()) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    }
  }

  /* ------------------------------------------------------------------------
     Share with a graceful WeChat / desktop fallback
     ------------------------------------------------------------------------ */
  var shareBtn = $('shareBtn');
  var isWeChat = /MicroMessenger/i.test(navigator.userAgent || '');

  function copyWithTextarea(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.left = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    var ok = false;
    try {
      area.focus();
      area.select();
      area.setSelectionRange(0, area.value.length);
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function copyShareText() {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(SHARE_TEXT).then(function () { return true; }).catch(function () {
        return copyWithTextarea(SHARE_TEXT);
      });
    }
    return Promise.resolve(copyWithTextarea(SHARE_TEXT));
  }

  function handleShare() {
    celebrate();
    if (isWeChat) {
      showToast('请点击右上角「···」，转发给朋友或分享到朋友圈', 4200);
      return;
    }
    if (typeof navigator.share === 'function') {
      navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SHARE_URL }).then(function () {
        showToast('愿这份喜悦，如约抵达。', 2600);
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyShareText().then(function (ok) {
          if (ok) showToast('已复制祝福和链接，去粘贴给朋友吧', 3000);
          else showToast('分享没有成功，请复制浏览器地址栏的链接分享', 3600);
        });
      });
      return;
    }
    copyShareText().then(function (ok) {
      if (ok) showToast('已复制祝福和链接，去粘贴给朋友吧', 3000);
      else showToast('请复制浏览器地址栏的链接分享给朋友', 3600);
    });
  }
  if (shareBtn) shareBtn.addEventListener('click', handleShare);

  /* ------------------------------------------------------------------------
     Poster modal
     ------------------------------------------------------------------------ */
  var posterModal = $('posterModal');
  var posterBtn = $('posterBtn');
  var posterClose = posterModal ? posterModal.querySelector('.poster-modal__close') : null;
  var lastFocused = null;

  function openPoster() {
    if (!posterModal) return;
    hideToast();
    lastFocused = document.activeElement;
    posterModal.hidden = false;
    document.body.classList.add('modal-open');
    if (posterClose) posterClose.focus({ preventScroll: true });
  }
  function closePoster() {
    if (!posterModal || posterModal.hidden) return;
    posterModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  }
  if (posterBtn) posterBtn.addEventListener('click', openPoster);
  if (posterModal) {
    posterModal.querySelectorAll('[data-close-poster]').forEach(function (el) {
      el.addEventListener('click', closePoster);
    });
    document.addEventListener('keydown', function (event) {
      if (posterModal.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closePoster();
        return;
      }
      if (event.key !== 'Tab') return;
      var focusable = Array.prototype.slice.call(posterModal.querySelectorAll('button, a[href]')).filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !posterModal.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !posterModal.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    });
  }
  var posterImage = $('posterImage');
  if (posterImage) {
    posterImage.addEventListener('error', function () {
      showToast('海报加载失败，请稍后再试', 2600);
    });
  }

  /* ------------------------------------------------------------------------
     Hero CTA
     ------------------------------------------------------------------------ */
  var catchJoy = $('catchJoy');
  var joyLit = false;
  if (catchJoy) {
    catchJoy.addEventListener('click', function () {
      catchJoy.classList.add('is-lit');
      if (!joyLit) {
        joyLit = true;
        var label = catchJoy.querySelector('.btn__label');
        if (label) label.textContent = '喜悦已点亮';
        catchJoy.setAttribute('aria-label', '再接一次喜悦，点亮烟花');
        showToast('接住啦！愿这一整年的欢喜，都奔你而来。', 3400);
      }
      celebrate();
      startFireworkShow('big');
    });
  }

  /* ------------------------------------------------------------------------
     Lifecycle
     ------------------------------------------------------------------------ */
  if (canvas && ctx) {
    resizeFireworks();
    window.addEventListener('resize', resizeFireworks, { passive: true });
    window.addEventListener('orientationchange', resizeFireworks, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopFireworks();
    });
    // A gentle opening volley, skipped for reduced-motion users.
    if (!reducedMotion()) {
      window.setTimeout(function () {
        if (!fireworks.running && !fireworks.timers.size && !document.hidden) startFireworkShow('intro');
      }, 500);
    }
  }

  // If the visitor switches reduced motion on mid-session, stop ambient motion.
  if (reduceMotionQuery && typeof reduceMotionQuery.addEventListener === 'function') {
    reduceMotionQuery.addEventListener('change', function (event) {
      if (event.matches) stopFireworks();
    });
  }
})();
