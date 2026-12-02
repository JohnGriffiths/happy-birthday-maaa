// Cake Catcher 3000: catch the good stuff, dodge the rest.
(() => {
  const C = window.CARD || {};
  const G = C.game || {};
  const B = window.BDAY;
  const good = G.good?.length ? G.good : [{ emoji: "🍰", label: "CAKE", points: 10 }];
  const bad = G.bad?.length ? G.bad : [{ emoji: "🧾", label: "BILLS" }];
  const shouts = G.shouts || ["NICE!"];
  const $ = (s) => document.querySelector(s);

  if (G.title) $("#game-title").textContent = G.title;
  const cvs = $("#game");
  const cx = cvs.getContext("2d");
  const overlay = $("#game-overlay");
  const msg = $("#game-msg");
  const msg2 = $("#game-msg2");
  const startBtn = $("#game-start");

  let W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = devicePixelRatio || 1;
    const r = cvs.getBoundingClientRect();
    W = r.width;
    H = r.height;
    cvs.width = W * dpr;
    cvs.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) draw();
  }
  addEventListener("resize", resize);

  const best = () => { try { return +localStorage.getItem("cc3000-best") || 0; } catch { return 0; } };
  const setBest = (v) => { try { localStorage.setItem("cc3000-best", v); } catch {} };

  let running = false, raf = 0, last = 0;
  let player, items, pops, score, lives, t, spawnIn, shoutAt, shake, combo, boost;
  const keys = {};

  function reset() {
    player = { x: W / 2, tx: W / 2, w: 70 };
    items = [];
    pops = [];
    score = 0;
    lives = 3;
    t = 0;
    spawnIn = 0;
    shoutAt = 100;
    shake = 0;
    combo = 0;
    boost = 0;
  }

  function spawn() {
    const level = 1 + t / 20; // ramps up over time
    const isBad = Math.random() < Math.min(0.45, 0.22 + t / 200);
    const isStar = !isBad && Math.random() < 0.04;
    const kind = isStar ? { emoji: "🌟", label: "DOUBLE POINTS", points: 0, star: true } : isBad ? bad[(Math.random() * bad.length) | 0] : good[(Math.random() * good.length) | 0];
    items.push({
      ...kind,
      bad: isBad,
      x: 24 + Math.random() * (W - 48),
      y: -30,
      vy: (90 + Math.random() * 60) * level,
      wob: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 3,
      r: 0,
    });
    spawnIn = Math.max(0.28, 0.9 - t / 60) * (0.6 + Math.random() * 0.8);
  }

  function pop(x, y, text, color, big = false) {
    pops.push({ x, y, text, color, life: 1, big });
  }

  function step(dt) {
    t += dt;
    if (boost > 0) boost -= dt;
    // Movement
    const sp = 520;
    if (keys.ArrowLeft || keys.a) player.tx -= sp * dt;
    if (keys.ArrowRight || keys.d) player.tx += sp * dt;
    player.tx = Math.max(player.w / 2, Math.min(W - player.w / 2, player.tx));
    player.x += (player.tx - player.x) * Math.min(1, dt * 18);

    spawnIn -= dt;
    if (spawnIn <= 0) spawn();

    const py = H - 50;
    for (const it of items) {
      it.y += it.vy * dt;
      it.wob += dt * 3;
      it.r += it.spin * dt;
      it.x = Math.max(20, Math.min(W - 20, it.x + Math.sin(it.wob) * 0.6));
      if (!it.done && it.y > py - 22 && it.y < py + 18 && Math.abs(it.x - player.x) < player.w / 2 + 14) {
        it.done = true;
        if (it.bad) {
          lives--;
          combo = 0;
          shake = 0.35;
          pop(it.x, py - 40, `OH NO, ${it.label}!`, "#e0245e", true);
          B.tone(160, B.audio().currentTime, 0.35, { type: "sawtooth", vol: 0.12 });
          B.tone(110, B.audio().currentTime + 0.12, 0.4, { type: "sawtooth", vol: 0.12 });
          navigator.vibrate?.(120);
          if (lives <= 0) return gameOver();
        } else if (it.star) {
          boost = 6;
          pop(it.x, py - 40, "DOUBLE POINTS!!", "#ffb627", true);
          B.sparkle();
        } else {
          combo++;
          const pts = it.points * (boost > 0 ? 2 : 1) * (combo >= 10 ? 2 : 1);
          score += pts;
          pop(it.x, py - 40, `+${pts} ${it.label}!`, "#1a9e83");
          B.tone(520 + Math.min(combo, 20) * 30, B.audio().currentTime, 0.12, { type: "sine", vol: 0.12 });
          if (combo === 10) pop(W / 2, H / 3, "COMBO ×2!!", "#7b2ff7", true);
          if (score >= shoutAt) {
            const s = shouts[Math.min(shouts.length - 1, Math.floor(Math.log2(shoutAt / 100)))];
            pop(W / 2, H / 2.6, s, "#ff4f81", true);
            const r = cvs.getBoundingClientRect();
            B.confetti(60, r.left + W / 2, r.top + H / 3);
            shoutAt *= 2;
          }
        }
      }
    }
    items = items.filter((it) => !it.done && it.y < H + 40);
    for (const p of pops) { p.life -= dt * (p.big ? 0.7 : 1.3); p.y -= dt * 50; }
    pops = pops.filter((p) => p.life > 0);
    if (shake > 0) shake -= dt;
  }

  function draw() {
    cx.clearRect(0, 0, W, H);
    cx.save();
    if (shake > 0) cx.translate((Math.random() - 0.5) * 14 * shake * 3, (Math.random() - 0.5) * 14 * shake * 3);
    // Ground
    cx.fillStyle = "#c9f2b8";
    cx.fillRect(0, H - 24, W, 24);
    if (boost > 0) {
      cx.fillStyle = `rgba(255, 182, 39, ${0.15 + Math.sin(t * 12) * 0.08})`;
      cx.fillRect(0, 0, W, H);
    }
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    // Items
    cx.font = "34px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
    for (const it of items || []) {
      cx.save();
      cx.translate(it.x, it.y);
      cx.rotate(it.r);
      cx.fillText(it.emoji, 0, 0);
      cx.restore();
    }
    // Player
    if (player) {
      cx.font = "54px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
      cx.fillText(G.player || "🧺", player.x, H - 50);
      if (C.name) {
        cx.font = "700 12px Fraunces, serif";
        cx.fillStyle = "#3a2230";
        cx.fillText(C.name.toUpperCase(), player.x, H - 14);
      }
    }
    // Pops
    for (const p of pops || []) {
      cx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5));
      cx.font = `900 ${p.big ? 26 + (1 - p.life) * 10 : 16}px Fraunces, serif`;
      cx.lineWidth = 4;
      cx.strokeStyle = "#fff";
      cx.strokeText(p.text, p.x, p.y);
      cx.fillStyle = p.color;
      cx.fillText(p.text, p.x, p.y);
      cx.globalAlpha = 1;
    }
    cx.restore();
    // HUD
    if (running) {
      cx.textAlign = "left";
      cx.font = "900 20px Fraunces, serif";
      cx.fillStyle = "#3a2230";
      cx.fillText(`${score}`, 14, 22);
      cx.textAlign = "right";
      cx.font = "20px system-ui, 'Apple Color Emoji', sans-serif";
      cx.fillText("❤️".repeat(lives) + "🖤".repeat(3 - lives), W - 12, 22);
      if (combo >= 3) {
        cx.textAlign = "left";
        cx.font = "700 13px Fraunces, serif";
        cx.fillStyle = "#7b2ff7";
        cx.fillText(`combo ${combo}`, 14, 44);
      }
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    if (!running) return;
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    resize();
    reset();
    B.audio().resume();
    overlay.hidden = true;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  const RANKS = [
    [0, "Cake Apprentice"],
    [100, "Snack Sergeant"],
    [250, "Professor of Parties"],
    [500, "Duchess of Dessert"],
    [900, "Supreme Birthday Overlord"],
    [1500, "A Literal Legend"],
  ];
  function gameOver() {
    running = false;
    cancelAnimationFrame(raf);
    draw();
    const rank = RANKS.filter(([s]) => score >= s).pop()[1];
    const prev = best();
    const isBest = score > prev;
    if (isBest) setBest(score);
    msg.textContent = `${score} points!`;
    msg2.textContent = `Rank: ${rank}. ${isBest && prev ? "NEW HIGH SCORE! 🏆" : `Best: ${Math.max(prev, score)}`}`;
    startBtn.textContent = "Again!";
    overlay.hidden = false;
    if (isBest) {
      const r = cvs.getBoundingClientRect();
      B.confetti(150, r.left + W / 2, r.top + H / 2);
    }
  }

  // Controls
  const toX = (e) => e.clientX - cvs.getBoundingClientRect().left;
  cvs.addEventListener("pointerdown", (e) => { if (running) player.tx = toX(e); });
  cvs.addEventListener("pointermove", (e) => { if (running && (e.pointerType === "mouse" || e.buttons)) player.tx = toX(e); });
  addEventListener("keydown", (e) => {
    if (!running) return;
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
    keys[e.key] = true;
  });
  addEventListener("keyup", (e) => (keys[e.key] = false));
  startBtn.addEventListener("click", start);

  const goodList = good.map((g) => g.emoji).join(" ");
  const badList = bad.map((b) => b.emoji).join(" ");
  msg2.innerHTML = "";
  msg2.append(`Catch ${goodList}`, document.createElement("br"), `Avoid ${badList}`);

  // Size once the card becomes visible
  new ResizeObserver(resize).observe(cvs);
})();
