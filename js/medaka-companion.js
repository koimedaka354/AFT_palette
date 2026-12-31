// ついてくるめだかちゃん。3Dから書き出した連続画像（img/medakachan3d/sprites/）を canvas で動かす。
// 素材は businesses/ikimonobiyori/automation/medakachan-sprites.js で作る。
(function () {
    'use strict';
    var me = document.currentScript;
    var base = new URL('../', me.src);
    var W = 240, H = 300, COLS = 8;
    // 名前: [コマ数, 1秒のコマ数]
    var SHEETS = { idle: [64, 20], walk: [36, 30], back: [36, 30], run: [24, 34], wave: [56, 32], jump: [48, 30], spin: [48, 27], dance: [48, 26], bow: [64, 21], turn: [72, 24] };
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SIZES = { turn: [320, 400], 'stage-wave': [384, 480], first: [240, 300] };
    var images = {};
    // wave の画像の並び: 手を上げる12コマ → ふる32コマ（繰り返す）→ 下ろす12コマ
    var WAVE = { up: 12, loop: 32, down: 12 };
    function sheet(name) {
        if (!images[name]) {
            images[name] = new Image();
            images[name].src = new URL('img/medakachan3d/sprites/' + name + '.webp?v=6', base).href;
        }
        return images[name];
    }
    function ready(name) {
        var img = sheet(name);
        return img.complete && img.naturalWidth > 0;
    }
    // 大きい画像はページの表示が終わってから読みこむ（本文や写真を先に出す）
    function afterLoad(fn) {
        if (document.readyState === 'complete') fn();
        else addEventListener('load', fn, { once: true });
    }
    function draw(ctx, name, i) {
        var img = sheet(name);
        if (!img.complete || !img.naturalWidth) return false;
        var w = (SIZES[name] || [W, H])[0], h = (SIZES[name] || [W, H])[1];
        if (ctx.canvas.width !== w) { ctx.canvas.width = w; ctx.canvas.height = h; }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, (i % COLS) * w, Math.floor(i / COLS) * h, w, h, 0, 0, w, h);
        return true;
    }
    function canvas(label) {
        var c = document.createElement('canvas');
        c.width = W; c.height = H;
        c.setAttribute('role', 'img');
        c.setAttribute('aria-label', label);
        c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        return c;
    }

    // ---------- 本文の中の舞台（data-mk-stage="wave" / "turn"） ----------
    var stages = [].map.call(document.querySelectorAll('[data-mk-stage]'), function (el) {
        var mode = el.getAttribute('data-mk-stage');
        var c = canvas(mode === 'turn' ? '3Dのめだかちゃん。左右にドラッグすると一周まわります' : '手をふる3Dのめだかちゃん');
        var s = { el: el, c: c, ctx: c.getContext('2d'), mode: mode, angle: 0, drag: null, seen: false, ready: false };
        el.appendChild(c);
        if (mode === 'turn') {
            c.tabIndex = 0;
            c.addEventListener('pointerdown', function (e) { s.drag = { x: e.clientX, a: s.angle }; c.setPointerCapture(e.pointerId); });
            c.addEventListener('pointermove', function (e) { if (s.drag) s.angle = s.drag.a - (e.clientX - s.drag.x) / 4; });
            c.addEventListener('pointerup', function () { s.drag = null; });
            c.addEventListener('pointercancel', function () { s.drag = null; });
            c.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); s.angle += e.key === 'ArrowLeft' ? 4 : -4; }
            });
        }
        new IntersectionObserver(function (es) { s.seen = es[0].isIntersecting; }, { threshold: 0.25 }).observe(el);
        return s;
    });

    // ---------- ついてくる本体 ----------
    var box = document.createElement('div');
    box.className = 'mkc';
    var bubble = document.createElement('p');
    bubble.className = 'mkc-bubble';
    var body = document.createElement('button');
    body.type = 'button';
    body.className = 'mkc-body';
    body.setAttribute('aria-label', 'めだかちゃん。押すと動きます');
    var cv = canvas('');
    cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d');
    body.appendChild(cv);
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'mkc-close';
    box.appendChild(bubble); box.appendChild(body); box.appendChild(close);
    document.body.appendChild(box);

    var away = false;
    try { away = localStorage.getItem('mk-away') === '1'; } catch (e) { /* 保存できない環境では毎回出す */ }
    function setAway(v) {
        away = v;
        box.classList.toggle('is-away', v);
        close.textContent = v ? 'めだかちゃんを呼ぶ' : '×';
        close.setAttribute('aria-label', v ? 'めだかちゃんを呼ぶ' : 'めだかちゃんをしまう');
        try { localStorage.setItem('mk-away', v ? '1' : '0'); } catch (e) { /* 同上 */ }
    }
    close.addEventListener('click', function () { setAway(!away); });
    setAway(away);

    var path = location.pathname.slice(base.pathname.length);
    var LINES = [
        ['guides.html', '飼育ガイドの本棚へようこそ。読みたい生きものを選んでね。'],
        ['medaka/', 'めだかのお話はこちら。わたしと一緒に見ていこうね。'],
        ['nishiafu/palette', 'モルフの計算と飼育記録の道具だよ。'],
        ['nishiafu/', 'ニシアフのお話はこちら。ゆっくり読んでいってね。'],
        ['imori/', 'いもりのお話はこちら。わたしが案内するね。'],
        ['stickers/', 'わたしのLINEスタンプを紹介するね。'],
        ['rakuten/', 'お買い物の前に、楽天の日程を一緒に確認しよう。'],
        ['about.html', 'わたしのことを紹介するね。絵は指で回せるよ。'],
        ['privacy-policy.html', '個人情報の扱いは、ここにまとめているよ。'],
        ['terms.html', 'このサイトを使うときのお約束だよ。']
    ];
    var hello = (LINES.filter(function (l) { return path.indexOf(l[0]) === 0; })[0] || [0, 'いきもの日和へようこそ。一緒に見ていこうね。'])[1];
    var hideAt = 0;
    function say(text, sec) {
        bubble.textContent = text;
        bubble.classList.add('is-on');
        hideAt = performance.now() + (sec || (innerWidth < 600 ? 3200 : 5000));
    }

    var anim = { name: 'idle', t: 0, once: false };
    var waiting = null;
    function play(name, once) {
        if (anim.name === name && !once) return;
        // 画像が届くまでは今の姿のまま。1回だけの動きは、届いてから始める
        if (!ready(name)) {
            if (once) {
                waiting = name;
                sheet(name).addEventListener('load', function () { if (waiting === name) play(name, true); }, { once: true });
            }
            return;
        }
        waiting = null;
        anim = { name: name, t: 0, once: !!once };
    }
    var tricks = ['jump', 'spin', 'dance'], trick = 0;
    var talks = ['わっ、呼んだ？', 'くるっと回るよ。', '一緒に踊ろう。'];
    body.addEventListener('click', function () {
        say(talks[trick], 3000);
        if (!still) play(tricks[trick], true);
        trick = (trick + 1) % tricks.length;
    });

    var bounce = 0, scrolledAt = -1e9, running = false, lastY = scrollY, speed = 0, dir = 1, lag = 0, moving = false, stoppedAt = 0, heading = null, bowed = false, shown = false, drawn = '';
    function current() {
        var found = null;
        [].forEach.call(document.querySelectorAll('main h2'), function (h) {
            var r = h.getBoundingClientRect();
            if (r.width > 1 && r.top < innerHeight * 0.6) found = h;
        });
        return found;
    }
    function title(h) {
        var c = h.cloneNode(true);
        [].forEach.call(c.querySelectorAll('.eyebrow'), function (e) { e.remove(); });
        return c.textContent.trim();
    }

    var last = performance.now();
    function tick(now) {
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        var dy = scrollY - lastY;
        lastY = scrollY;
        speed += (Math.abs(dy) / Math.max(dt, 0.001) - speed) * Math.min(1, dt * 10);
        if (dy) dir = dy > 0 ? 1 : -1;

        // 本文の舞台
        var onStage = false;
        stages.forEach(function (s) {
            if (!s.seen) return;
            onStage = true;
            if (document.readyState !== 'complete') return;
            var ok;
            if (s.mode === 'turn') {
                if (!s.drag && !still) s.angle += dt * 6 + Math.abs(dy) / 15;
                ok = draw(s.ctx, 'turn', ((Math.floor(s.angle) % 72) + 72) % 72);
            } else {
                ok = draw(s.ctx, 'stage-wave', still ? 0 : Math.floor(now / 1000 * SHEETS.wave[1]) % WAVE.loop);
            }
            if (ok && !s.ready) { s.ready = true; s.el.classList.add('is-live'); }
        });

        // 大きい絵が見えている間は、隅の本体は引っこめる（同じ画面に2人出さない）
        var visible = !onStage;
        box.classList.toggle('is-hidden', !visible);
        if (visible && !shown && !away && document.readyState === 'complete') { shown = true; if (!still) play('wave', true); say(hello); }

        if (visible && !away) {
            if (dy) scrolledAt = now;
            var scrolling = now - scrolledAt < 320;
            running = scrolling && (running ? speed > 900 : speed > 2000);
            if (scrolling) { moving = true; stoppedAt = now; bubble.classList.remove('is-on'); }
            var info = SHEETS[anim.name];
            anim.t += dt;
            var i = Math.floor(anim.t * info[1]);
            var done = anim.once && i >= (anim.name === 'wave' ? WAVE.up + WAVE.loop * 2 + WAVE.down : info[0]);
            if (!still) {
                if (scrolling) play(running ? 'run' : dir > 0 ? 'walk' : 'back');
                else if (!anim.once || done) play('idle');
            }
            // 立ち止まったら、今見ている見出しを話す
            if (moving && now - stoppedAt > 350) {
                moving = false;
                var h = current();
                var end = scrollY + innerHeight >= document.documentElement.scrollHeight - 60;
                if (end && !bowed) { bowed = true; say('最後まで読んでくれて、ありがとう。'); if (!still) play('bow', true); }
                else if (h && h !== heading) { heading = h; say('ここは「' + title(h) + '」だよ。'); if (!still) play('wave', true); }
            }
            info = SHEETS[anim.name];
            i = Math.floor(anim.t * info[1]);
            var n = info[0];
            // 立ち姿は行って戻る順に出して、つなぎ目を飛ばさない
            if (anim.name === 'idle') { i %= (n * 2 - 2); if (i >= n) i = n * 2 - 2 - i; }
            else if (anim.name === 'wave') {
                // 上げる → 2往復 → 下ろす
                var end2 = WAVE.up + WAVE.loop * 2;
                if (i >= end2) i = Math.min(n - 1, WAVE.up + WAVE.loop + (i - end2));
                else if (i >= WAVE.up) i = WAVE.up + (i - WAVE.up) % WAVE.loop;
            }
            else if (!anim.once) i %= n;
            else i = Math.min(i, n - 1);
            if (still) i = 0;
            // 読みこみ前の動きは、直前の絵を残す
            var key = anim.name + i;
            if (key !== drawn) {
                if (ready(anim.name)) { if (draw(ctx, anim.name, i)) drawn = key; }
                else if (!drawn && draw(ctx, 'first', 0)) drawn = 'first';
            }
            if (document.readyState === 'complete') sheet('idle');

            // スクロールに少し遅れて、はずみながら追いつく
            if (!still) {
                lag = Math.max(-90, Math.min(90, lag - dy * 0.25));
                lag += -lag * Math.min(1, dt * 9);
                if (Math.abs(lag) < 1) lag = 0;
                bounce += ((scrolling ? 1 : 0) - bounce) * Math.min(1, dt * 8);
                var hop = -Math.abs(Math.sin(now / 160)) * 5 * bounce;
                box.style.transform = 'translate3d(0,' + Math.round(Math.min(0, lag + hop)) + 'px,0)';
            }
            if (bubble.classList.contains('is-on') && now > hideAt) bubble.classList.remove('is-on');
        }
        requestAnimationFrame(tick);
    }
    sheet('first');
    // 表示の後、よく使う動きから1つずつ先に読みこむ
    afterLoad(function () {
        var queue = still ? [] : ['walk', 'wave'];
        (function next() {
            if (!queue.length || away) return;
            var img = sheet(queue.shift());
            if (img.complete) next(); else img.addEventListener('load', next, { once: true });
        })();
    });
    requestAnimationFrame(tick);
})();
