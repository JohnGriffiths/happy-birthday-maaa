// Cake Catcher 3000: pick a character, catch what they love, dodge what they don't.
// Characters and items live in items.js; their points and frequencies come from the table in README.md.
(() => {
  const C = window.CARD || {};
  const G = window.GAME || {};
  const B = window.BDAY;
  const S = window.SCORES;
  const $ = (s) => document.querySelector(s);
  const chars = G.characters || [];
  const allItems = G.items || [];
  const shouts = G.shouts || ["NICE!"];
  const ROUND = G.roundSeconds || 60;
  const EMOJI_FONT = "system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";

  if (G.title) $("#game-title").textContent = G.title;
  const cvs = $("#game");
  const cx = cvs.getContext("2d");
  const selectScreen = $("#game-select");
  const overScreen = $("#game-over");

  /* ---------------- Sounds (all synthesized) ---------------- */
  const actx = () => B.audio();
  function noise(dur, vol, { type = "lowpass", freq = 2000, q = 1, t0 = 0, sweepTo } = {}) {
    const a = actx(), t = a.currentTime + t0;
    const len = Math.max(1, Math.floor(a.sampleRate * dur));
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    f.Q.value = q;
    const g = a.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
  }
  function glide(f0, f1, dur, { type = "sine", vol = 0.15, t0 = 0 } = {}) {
    const a = actx(), t = a.currentTime + t0;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  const note = (f, t0, dur, o) => B.tone(f, actx().currentTime + t0, dur, o);
  const strum = (freqs, t0) => freqs.forEach((f, i) => note(f, t0 + i * 0.035, 0.5, { type: "triangle", vol: 0.13 }));

  const SOUNDS = {
    yum: () => { note(659, 0, 0.12, { type: "sine" }); note(988, 0.09, 0.25, { type: "sine" }); },
    slurp: () => { glide(280, 900, 0.3, { type: "sine", vol: 0.14 }); noise(0.3, 0.06, { type: "bandpass", freq: 900, sweepTo: 2600, q: 4 }); },
    snap: () => { note(1500, 0, 0.03, { type: "square", vol: 0.1 }); note(2100, 0.07, 0.04, { type: "square", vol: 0.1 }); },
    shutter: () => { noise(0.05, 0.3, { type: "highpass", freq: 2500 }); noise(0.07, 0.25, { type: "highpass", freq: 1800, t0: 0.09 }); },
    photodump: () => { for (let i = 0; i < 4; i++) noise(0.045, 0.22, { type: "highpass", freq: 2500, t0: i * 0.085 }); note(1319, 0.36, 0.3, { type: "sine", vol: 0.1 }); },
    vroom: () => { noise(0.5, 0.2, { type: "bandpass", freq: 300, sweepTo: 2500, q: 2 }); note(440, 0.3, 0.1, { type: "square", vol: 0.06 }); note(440, 0.45, 0.16, { type: "square", vol: 0.06 }); },
    page: () => noise(0.22, 0.2, { type: "highpass", freq: 3000, sweepTo: 6000 }),
    // A shaken bag of chocolate balls: a crinkle, then a quick rattle
    rattle: () => {
      noise(0.12, 0.18, { type: "highpass", freq: 4000 });
      for (let i = 0; i < 9; i++) note(1400 + Math.random() * 900, 0.08 + i * 0.035 + Math.random() * 0.015, 0.03, { type: "sine", vol: 0.07 });
    },
    // Two jazzy ukulele chords: Cmaj7 then A7 (strings G C E A)
    uke: () => { strum([392, 261.6, 329.6, 493.9], 0); strum([392, 277.2, 329.6, 440], 0.22); },
    clapper: () => { noise(0.04, 0.45, { type: "bandpass", freq: 1800, q: 1.5 }); note(180, 0, 0.05, { type: "square", vol: 0.12 }); },
    woof: () => {
      [0, 0.22].forEach((t0) => {
        glide(230, 95, 0.16, { type: "sawtooth", vol: 0.22, t0 });
        noise(0.14, 0.18, { type: "lowpass", freq: 700, t0 });
      });
    },
    squelch: () => { glide(420, 70, 0.35, { type: "sine", vol: 0.18 }); glide(180, 520, 0.12, { type: "sine", vol: 0.1, t0: 0.12 }); noise(0.3, 0.1, { type: "lowpass", freq: 500 }); },
    doom: () => { note(110, 0, 0.7, { type: "sawtooth", vol: 0.1 }); note(130.8, 0, 0.7, { type: "sawtooth", vol: 0.08 }); note(155.6, 0, 0.7, { type: "sine", vol: 0.1 }); },
    alarm: () => { for (let i = 0; i < 4; i++) note(1976, i * 0.11, 0.06, { type: "square", vol: 0.09 }); },
    brush: () => { for (let i = 0; i < 3; i++) noise(0.1, 0.22, { type: "bandpass", freq: 2600, sweepTo: 1200, q: 3, t0: i * 0.12 }); },
    blip: () => note(700, 0, 0.1, { type: "sine" }),
  };

  // Known female/male voice names (English and Japanese) across Chrome, Safari/iOS, Edge/Windows and Android
  const FEMALE = /female|woman|serena|kate|martha|stephanie|fiona|moira|tessa|karen|samantha|victoria|libby|sonia|maisie|hazel|susan|mia|emma|amy|zira|aria|jenny|natasha|clara|catherine|google uk english female|en-gb-x-gba|en-gb-x-gbc|en-gb-x-gbg|kyoko|o-ren|haruka|ayumi|nanami|google 日本語|ja-jp-x-htm|ja-jp-x-jab|amélie|amelie|audrey|aurélie|aurelie|marie|julie|hortense|denise|eloise|google français|fr-fr-x-fra|fr-fr-x-frc/i;
  const MALE = /male|daniel|arthur|oliver|george|ryan|thomas|guy|david|mark|james|rishi|en-gb-x-gbb|en-gb-x-gbd|en-gb-x-rjs|otoya|hattori|ichiro|keita|ja-jp-x-jac|ja-jp-x-jad|jacques|paul|henri|claude|fr-fr-x-frb|fr-fr-x-frd|fr-fr-x-vlf/i;
  function pickVoice(lang, gender) {
    const vs = speechSynthesis.getVoices();
    const L = (v) => (v.lang || "").replace("_", "-").toLowerCase();
    const exact = vs.filter((v) => L(v) === lang.toLowerCase());
    const sameLang = vs.filter((v) => L(v).startsWith(lang.slice(0, 2).toLowerCase()));
    const fits = (v) => gender === "female" ? FEMALE.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, ""))
      : gender === "male" ? MALE.test(v.name) && !/female/i.test(v.name) : true;
    return exact.find(fits) || sameLang.find(fits) || exact[0] || sameLang[0] || null;
  }
  function speak(say) {
    if (!say || !window.speechSynthesis) return null;
    const words = say.words[(Math.random() * say.words.length) | 0];
    try {
      const u = new SpeechSynthesisUtterance(words);
      u.lang = say.lang || "en-GB";
      const v = pickVoice(u.lang, say.voice);
      if (v) u.voice = v;
      u.rate = say.rate || 1.15;
      // If no female voice was found, nudge the pitch up so it still sounds less like a man
      // If the wanted kind of voice isn't on this device, shift the pitch towards it
      const missing = say.voice && !(v && (say.voice === "female" ? FEMALE : MALE).test(v.name));
      u.pitch = Math.max(0.1, Math.min(2, (say.pitch || 1.1) + (missing ? (say.voice === "female" ? 0.4 : -0.45) : 0)));
      u.volume = 1;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch {}
    return words;
  }
  window.speechSynthesis?.getVoices(); // nudge voices to load early

  /* ---------------- Images (optional img: per item) ---------------- */
  const imgs = {};
  for (const it of allItems) {
    if (!it.img) continue;
    const im = new Image();
    im.src = it.img;
    imgs[it.id] = im;
  }

  const heads = {};
  for (const c of chars) {
    if (!c.img) continue;
    const im = new Image();
    im.src = c.img;
    heads[c.id] = im;
  }

  /* ---------------- State ---------------- */
  let W = 0, H = 0;
  let who = null, pool = [], poolWeight = 0;
  let running = false, raf = 0, last = 0;
  let player, items, pops, score, t, spawnIn, shoutAt, shoutIx, shake, tally;
  const keys = {};

  function resize() {
    const dpr = devicePixelRatio || 1;
    const r = cvs.getBoundingClientRect();
    if (!r.width) return;
    W = r.width;
    H = r.height;
    cvs.width = W * dpr;
    cvs.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) draw();
  }
  addEventListener("resize", resize);
  new ResizeObserver(resize).observe(cvs);

  function pick() {
    let r = Math.random() * poolWeight;
    for (const it of pool) if ((r -= it.freq) <= 0) return it;
    return pool[pool.length - 1];
  }

  function spawn() {
    const base = pick();
    const speedUp = 1 + (t / ROUND) * 1.1;
    items.push({
      base,
      pts: base.points[who.id],
      x: 26 + Math.random() * (W - 52),
      y: -34,
      vy: (95 + Math.random() * 70) * speedUp,
      wob: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 2.4,
      r: 0,
    });
    spawnIn = Math.max(0.3, 0.85 - (t / ROUND) * 0.5) * (0.6 + Math.random() * 0.8);
  }

  const pop = (x, y, text, color, big = false) => pops.push({ x, y, text, color, life: 1, big });

  function caught(it) {
    const { base, pts } = it;
    const py = H - 50;
    score += pts;
    tally[base.id] = (tally[base.id] || 0) + 1;
    if (base.sound !== "none") (SOUNDS[base.sound] || SOUNDS.blip)();
    const said = speak(base.say);
    if (pts < 0) {
      shake = 0.3;
      navigator.vibrate?.(90);
      pop(it.x, py - 44, `${pts} ${base.label}!`.replace("-", "−"), "#e0245e", true);
    } else {
      pop(it.x, py - 44, `+${pts} ${base.label}`, "#12876f");
    }
    if (said) pop(W / 2, H * 0.3, said, "#111", true);
    if (score >= shoutAt) {
      pop(W / 2, H * 0.42, shouts[Math.min(shouts.length - 1, shoutIx++)], "#ff4f81", true);
      const r = cvs.getBoundingClientRect();
      B.confetti(60, r.left + W / 2, r.top + H / 3);
      shoutAt += 25 + shoutIx * 10;
    }
  }

  function step(dt) {
    t += dt;
    if (t >= ROUND) return gameOver();
    const sp = 540;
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
      const reach = player.w / 2 + 12 * (it.base.size || 1);
      if (!it.done && it.y > py - 24 && it.y < py + 18 && Math.abs(it.x - player.x) < reach) {
        it.done = true;
        caught(it);
      }
    }
    items = items.filter((it) => !it.done && it.y < H + 50);
    for (const p of pops) { p.life -= dt * (p.big ? 0.75 : 1.3); p.y -= dt * 48; }
    pops = pops.filter((p) => p.life > 0);
    if (shake > 0) shake -= dt;
  }

  function draw() {
    if (!W) return;
    cx.clearRect(0, 0, W, H);
    cx.save();
    if (shake > 0) cx.translate((Math.random() - 0.5) * 40 * shake, (Math.random() - 0.5) * 40 * shake);
    cx.fillStyle = "#c9f2b8";
    cx.fillRect(0, H - 24, W, 24);
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    for (const it of items || []) {
      const sz = 34 * (it.base.size || 1);
      cx.save();
      cx.translate(it.x, it.y);
      cx.rotate(it.r);
      const im = imgs[it.base.id];
      if (im?.complete && im.naturalWidth) cx.drawImage(im, -sz * 0.65, -sz * 0.65, sz * 1.3, sz * 1.3);
      else { cx.font = `${sz}px ${EMOJI_FONT}`; cx.fillText(it.base.emoji, 0, 0); }
      cx.restore();
    }
    if (player) {
      cx.font = `54px ${EMOJI_FONT}`;
      cx.fillText("🧺", player.x, H - 50);
      const head = heads[who.id];
      if (head?.complete && head.naturalWidth) {
        // The player's head pops out of the basket and bobs as it moves
        const r = 27, hx = player.x + Math.sin(t * 9) * 1.5, hy = H - 90 + Math.sin(t * 6) * 2.5;
        cx.save();
        cx.translate(hx, hy);
        cx.rotate((player.tx - player.x) * 0.004);
        cx.beginPath();
        cx.arc(0, 0, r + 3, 0, Math.PI * 2);
        cx.fillStyle = "#fff";
        cx.shadowColor = "rgba(90,30,60,.35)";
        cx.shadowBlur = 6;
        cx.fill();
        cx.shadowBlur = 0;
        cx.drawImage(head, -r, -r, r * 2, r * 2);
        cx.restore();
      }
      cx.font = "700 12px Fraunces, serif";
      cx.fillStyle = "#3a2230";
      cx.fillText(player.label, Math.max(40, Math.min(W - 40, player.x)), H - 13);
    }
    for (const p of pops || []) {
      cx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
      let px = p.big ? 22 + (1 - p.life) * 8 : 15;
      const font = (n) => `900 ${n}px Fraunces, 'Hiragino Sans', 'Noto Sans JP', serif`;
      cx.font = font(px);
      let tw = cx.measureText(p.text).width;
      if (tw > W - 16) { px *= (W - 16) / tw; cx.font = font(px); tw = W - 16; }
      const x = Math.max(tw / 2 + 8, Math.min(W - tw / 2 - 8, p.x));
      cx.lineWidth = 4;
      cx.strokeStyle = "#fff";
      cx.strokeText(p.text, x, p.y);
      cx.fillStyle = p.color;
      cx.fillText(p.text, x, p.y);
      cx.globalAlpha = 1;
    }
    cx.restore();
    if (running) {
      // Time bar
      const left = Math.max(0, 1 - t / ROUND);
      cx.fillStyle = "rgba(58,34,48,.12)";
      cx.fillRect(0, 0, W, 6);
      cx.fillStyle = left < 0.17 ? "#e0245e" : "#ff4f81";
      cx.fillRect(0, 0, W * left, 6);
      cx.textAlign = "left";
      cx.font = "900 22px Fraunces, serif";
      cx.fillStyle = score < 0 ? "#e0245e" : "#3a2230";
      cx.fillText(`${score}`.replace("-", "−"), 14, 28);
      cx.textAlign = "right";
      cx.font = "700 16px Fraunces, serif";
      cx.fillStyle = "#3a2230";
      cx.fillText(`${Math.ceil(ROUND - t)}s`, W - 12, 28);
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
    if (!who || !valuesReady || !pool.length) return;
    const wrap = $("#game-wrap");
    const firstShow = wrap.hidden;
    selectScreen.hidden = true;
    wrap.hidden = false;
    if (firstShow) wrap.scrollIntoView({ block: "center", behavior: "smooth" });
    resize();
    nameInput.blur();
    player = { x: W / 2, tx: W / 2, w: 70, label: playerName().toUpperCase() };
    items = [];
    pops = [];
    tally = {};
    score = 0;
    t = 0;
    spawnIn = 0.3;
    shoutAt = 25;
    shoutIx = 0;
    shake = 0;
    actx().resume();
    overScreen.hidden = true;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  /* ---------------- Player name ---------------- */
  const nameInput = $("#game-name");
  try { nameInput.value = localStorage.getItem("cc3000-name") || ""; } catch {}
  const playerName = () => nameInput.value.trim().slice(0, 14) || who?.name || "";
  nameInput.addEventListener("input", () => {
    try { localStorage.setItem("cc3000-name", nameInput.value.trim()); } catch {}
    updateStart();
  });
  nameInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { nameInput.blur(); start(); } });
  function updateStart() {
    startBtn.disabled = !who || !valuesReady;
    startBtn.textContent = who ? `Play as ${who.name}` : "Pick a player";
  }

  /* ---------------- Character select ---------------- */
  const charWrap = $("#game-chars");
  const startBtn = $("#game-start");
  const table = $("#game-table");
  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  // Full list of items with each character's points; best-loved first
  function buildTable() {
    const head = mk("tr");
    head.append(mk("th", null, "Item"));
    for (const c of chars) {
      const th = mk("th", "pt", c.name);
      th.dataset.c = c.id;
      head.append(th);
    }
    const thead = mk("thead");
    thead.append(head);
    const tbody = mk("tbody");
    const total = (i) => chars.reduce((s, c) => s + (i.points?.[c.id] || 0), 0);
    for (const it of [...allItems].sort((a, b) => total(b) - total(a))) {
      const tr = mk("tr");
      const td = mk("td", "item");
      const pic = mk("span", "e");
      if (it.img) {
        const im = mk("img");
        im.src = it.img;
        im.alt = "";
        im.onerror = () => { pic.textContent = it.emoji; };
        pic.append(im);
      } else pic.textContent = it.emoji;
      td.append(pic, mk("span", null, it.label));
      tr.append(td);
      for (const c of chars) {
        const v = it.points?.[c.id] || 0;
        const cell = mk("td", `pt ${v > 0 ? "pos" : v < 0 ? "neg" : "nil"}`, v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "–");
        cell.dataset.c = c.id;
        tr.append(cell);
      }
      tbody.append(tr);
    }
    table.replaceChildren(thead, tbody);
  }
  // The numbers come from the item values table in README.md
  let valuesReady = false;
  async function loadValues() {
    try {
      const r = await fetch("README.md", { cache: "no-cache" });
      if (!r.ok) throw new Error(`README.md ${r.status}`);
      const { values, errors } = window.parseValues(await r.text(), allItems, chars);
      if (errors.length) throw new Error(errors.join(" "));
      for (const it of allItems) Object.assign(it, values[it.id]);
      valuesReady = true;
      buildTable();
      if (who) choose(who);
    } catch (e) {
      console.error("Item values:", e);
      table.replaceChildren(mk("caption", "game-error", "Couldn't load the item values table from the README, so the game can't start. " + e.message));
    }
    updateStart();
  }
  loadValues();
  function choose(c) {
    who = c;
    pool = allItems.filter((i) => i.points?.[c.id] && i.freq > 0);
    poolWeight = pool.reduce((s, i) => s + i.freq, 0);
    charWrap.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.id === c.id));
    table.querySelectorAll("[data-c]").forEach((el) => el.classList.toggle("on", el.dataset.c === c.id));
    updateStart();
    SOUNDS.blip();
  }
  for (const c of chars) {
    const b = document.createElement("button");
    b.className = "char";
    b.dataset.id = c.id;
    b.innerHTML = `<span class="char-emoji"></span><span class="char-name"></span>`;
    if (c.img) {
      const im = new Image();
      im.src = c.img;
      im.alt = "";
      b.firstChild.appendChild(im);
    }
    b.lastChild.textContent = c.name;
    b.addEventListener("click", () => choose(c));
    charWrap.appendChild(b);
  }
  startBtn.addEventListener("click", start);
  $("#game-again").addEventListener("click", start);
  $("#game-change").addEventListener("click", () => {
    overScreen.hidden = true;
    $("#game-wrap").hidden = true;
    selectScreen.hidden = false;
    $("#play").scrollIntoView({ block: "start", behavior: "smooth" });
  });

  /* ---------------- Game over + leaderboard ---------------- */
  const RANKS = [
    [-Infinity, "Needs a Lie Down"],
    [0, "Cake Apprentice"],
    [30, "Snack Sergeant"],
    [60, "Professor of Parties"],
    [90, "Dessert Royalty"],
    [120, "Supreme Birthday Overlord"],
    [160, "A Literal Legend"],
  ];
  const charOf = (id) => chars.find((c) => c.id === id) || { name: id };
  // Small round caricature head, for the leaderboard and game-over line
  const face = (c) => {
    const im = mk("img", "game-face");
    if (c.img) im.src = c.img;
    im.alt = "";
    return im;
  };

  const BOARD_SIZE = 10;
  const boardNote = (shared) => shared ? "Family leaderboard" : S.enabled ? "Leaderboard (offline: this device only)" : "Leaderboard (this device)";
  function renderBoard(list, mine, shared, ol = $("#game-board"), note = $("#game-board-note")) {
    ol.replaceChildren();
    if (!list.length) ol.append(mk("li", "game-board-empty", "No scores yet. Be the first!"));
    const top = list.slice(0, BOARD_SIZE);
    if (mine && !top.includes(mine)) top.push(mine);
    for (const e of top) {
      const li = document.createElement("li");
      const c = charOf(e.c);
      const rank = list.indexOf(e) + 1;
      const label = document.createElement("span");
      const nm = mk("span", "game-board-name");
      if (e.n && e.n.toLowerCase() !== c.name.toLowerCase()) nm.append(mk("span", null, e.n), mk("small", null, c.name));
      else nm.textContent = c.name;
      label.append(mk("span", "game-board-rank", `${rank}.`), face(c), nm);
      li.appendChild(label);
      const s = document.createElement("b");
      s.textContent = `${e.s}`.replace("-", "−");
      li.appendChild(s);
      if (e === mine) li.classList.add("me");
      ol.appendChild(li);
    }
    note.textContent = boardNote(shared);
  }
  // The leaderboard beside the Play button on the start screen
  const startBoard = (list, shared, mine) => renderBoard(list, mine, shared, $("#start-board"), $("#start-board-note"));
  S.load().then(({ list, shared }) => startBoard(list, shared));

  async function gameOver() {
    running = false;
    cancelAnimationFrame(raf);
    items = [];
    draw();
    const rank = RANKS.filter(([s]) => score >= s).pop()[1];
    $("#game-score").textContent = `${score} points!`.replace("-", "−");
    $("#game-rank").replaceChildren(face(who), `${playerName()}: ${rank}`);
    overScreen.hidden = false;
    const entry = { c: who.id, s: score, t: Date.now(), n: playerName() };
    const before = S.load ? (await S.load()).list : [];
    renderBoard([...before, entry].sort((a, b) => b.s - a.s), entry, false);
    const { list, shared } = await S.submit(entry);
    const mine = list.find((e) => e.c === entry.c && e.s === entry.s && e.t === entry.t);
    renderBoard(list, mine, shared);
    startBoard(list, shared, mine);
    if (mine && list[0] === mine && score > 0) {
      const r = cvs.getBoundingClientRect();
      B.confetti(160, r.left + W / 2, r.top + H / 2);
      B.sparkle();
      $("#game-rank").append(" 🏆 TOP SCORE!");
    }
  }

  /* ---------------- Controls ---------------- */
  const toX = (e) => e.clientX - cvs.getBoundingClientRect().left;
  cvs.addEventListener("pointerdown", (e) => { if (running) player.tx = toX(e); });
  cvs.addEventListener("pointermove", (e) => { if (running && (e.pointerType === "mouse" || e.buttons)) player.tx = toX(e); });
  addEventListener("keydown", (e) => {
    if (!running) return;
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
    keys[e.key] = true;
  });
  addEventListener("keyup", (e) => (keys[e.key] = false));

  // Test hook
  window.__game = { state: () => ({ running, score, t, who: who?.id }), end: () => { t = ROUND; } };
})();
