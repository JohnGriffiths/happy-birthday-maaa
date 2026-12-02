// The intro nobody asked for, delivered with total commitment.
(() => {
  const C = window.CARD || {};
  const I = C.intro || {};
  const B = window.BDAY;
  const ott = document.getElementById("ott");
  const stage = document.getElementById("ott-stage");
  const name = C.name || "you";
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ---------- Sound effects (all synthesized) ---------- */
  const ctx = () => B.audio();
  function braaam(t0 = 0) {
    // The trailer horn
    const a = ctx(), t = a.currentTime + t0;
    const lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(200, t);
    lp.frequency.linearRampToValueAtTime(900, t + 0.4);
    lp.frequency.linearRampToValueAtTime(300, t + 2);
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.35, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
    lp.connect(g).connect(a.destination);
    [55, 55.6, 82.4, 110.3].forEach((f) => {
      const o = a.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      o.connect(lp);
      o.start(t);
      o.stop(t + 2.3);
    });
  }
  function noise(dur, vol, freq, t0 = 0) {
    const a = ctx(), t = a.currentTime + t0;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 1.5;
    const s = a.createBufferSource();
    s.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = freq;
    const g = a.createGain();
    g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination);
    s.start(t);
  }
  function boom(t0 = 0) {
    const a = ctx(), t = a.currentTime + t0;
    noise(1.4, 0.9, 900, t0);
    const o = a.createOscillator();
    const g = a.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(28, t + 1.2);
    g.gain.setValueAtTime(0.7, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + 1.5);
  }
  function airhorn(t0 = 0, dur = 0.28) {
    const a = ctx(), t = a.currentTime + t0;
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.02);
    g.gain.setValueAtTime(0.12, t + dur - 0.04);
    g.gain.linearRampToValueAtTime(0, t + dur);
    g.connect(a.destination);
    [466, 470, 587, 932].forEach((f) => {
      const o = a.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f * 0.94, t);
      o.frequency.linearRampToValueAtTime(f, t + 0.05);
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.02);
    });
  }
  const airhorns = (t0 = 0) => { airhorn(t0); airhorn(t0 + 0.35); airhorn(t0 + 0.7, 0.9); };
  function riser(dur) {
    const a = ctx(), t = a.currentTime;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(1600, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.08, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.05);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.1);
  }
  function fanfare(t0 = 0) {
    const a = ctx(), t = a.currentTime + t0, N = B.N;
    const seq = [["C5", 0, 0.15], ["C5", 0.17, 0.15], ["C5", 0.34, 0.15], ["G5", 0.52, 0.9], ["E5", 0.52, 0.9], ["C5", 0.52, 0.9]];
    seq.forEach(([n, s, d]) => B.tone(N[n], t + s, d, { type: "square", vol: 0.06 }));
  }

  /* ---------- Scenes ---------- */
  function scene0() {
    const box = el("div", "ott-warn", `
      <h1>⚠️ WARNING ⚠️</h1>
      <p>The following birthday contains <b>extreme</b> levels of celebration,
      dangerously high confetti density and scenes of ${esc(name)} being absolutely iconic.</p>
      <button class="ott-go" id="ott-go">I CAN HANDLE IT</button>
      <small>🔊 sound on for the full experience</small>`);
    stage.replaceChildren(box);
    document.getElementById("ott-go").addEventListener("click", () => {
      ctx().resume();
      scene1();
    });
  }

  function scene1() {
    stage.replaceChildren();
    stage.classList.add("ott-bars");
    stage.appendChild(el("div", "ott-dust"));
    const lines = I.trailer || ["In a world…"];
    lines.forEach((txt, i) => {
      later(() => {
        stage.querySelectorAll(".ott-line").forEach((n) => n.remove());
        const l = el("div", "ott-line");
        l.textContent = txt.replace(/\{name\}/g, name);
        stage.appendChild(l);
        braaam();
      }, i * 2000);
    });
    later(scene2, lines.length * 2000);
  }

  function scene2() {
    stage.classList.remove("ott-bars");
    const wrap = el("div", "ott-load", `
      <h2>Loading birthday.exe</h2>
      <div class="ott-bar"><i></i></div>
      <div class="ott-pct">0%</div>
      <div class="ott-status"></div>`);
    stage.replaceChildren(wrap);
    const bar = wrap.querySelector("i");
    const pct = wrap.querySelector(".ott-pct");
    const status = wrap.querySelector(".ott-status");
    const msgs = [...(I.loading || ["Loading"])].sort(() => Math.random() - 0.5);
    // Goes to 100 sensibly, then loses its mind
    const steps = [7, 19, 33, 48, 61, 77, 88, 96, 99, 99.9, 100, 101, 140, 260, 999, 9001];
    const dur = 4200;
    riser(dur / 1000);
    steps.forEach((v, i) => {
      later(() => {
        bar.style.width = Math.min(100, v) + "%";
        pct.textContent = (v === 9001 ? "OVER 9000" : v) + "%";
        if (v > 100) pct.style.color = "#f55";
        const m = msgs[i % msgs.length];
        const row = el("div");
        row.textContent = m + "…";
        status.appendChild(row);
        while (status.children.length > 3) status.firstChild.remove();
        B.tone(400 + i * 60, ctx().currentTime, 0.05, { type: "square", vol: 0.04 });
      }, (i / steps.length) * dur);
    });
    later(() => {
      const err = el("div", "ott-err", "ERROR:<br/>TOO MUCH BIRTHDAY");
      stage.appendChild(err);
      noise(0.5, 0.25, 4000);
    }, dur + 100);
    later(scene3, dur + 1000);
  }

  function scene3() {
    stage.replaceChildren();
    stage.appendChild(el("div", "ott-rays"));
    const lasers = ["#0ff", "#f0f", "#ff0", "#0f8", "#f44", "#08f"];
    lasers.forEach((c, i) => {
      const l = el("div", "ott-laser");
      const a0 = i * 60 + Math.random() * 30;
      l.style.setProperty("--lc", c);
      l.style.setProperty("--a0", `${a0}deg`);
      l.style.setProperty("--a1", `${a0 + 50 + Math.random() * 40}deg`);
      l.style.animationDelay = `${-Math.random() * 1.6}s`;
      stage.appendChild(l);
    });
    stage.appendChild(el("div", "ott-vignette"));
    stage.appendChild(el("div", "ott-flare"));
    const title = el("div", "ott-title");
    stage.appendChild(title);
    stage.appendChild(el("div", "ott-flash"));

    const words = ["Happy", "Birthday"];
    boom();
    shake();
    words.forEach((w, i) => later(() => {
      const s = el("span", "ott-word");
      s.textContent = w;
      title.appendChild(s);
      boom();
      shake();
    }, 450 + i * 550));
    later(() => {
      const n = el("span", "ott-name");
      n.textContent = name + "!!!";
      title.appendChild(n);
      boom();
      shake();
      airhorns(0.15);
      B.bigParty();
      emojiStorm();
    }, 450 + words.length * 550 + 200);
    later(() => {
      stage.appendChild(el("div", "ott-rated", "RATED M FOR MAGNIFICENT"));
      fanfare();
    }, 2600);
    const critics = I.critics || [];
    critics.forEach((c, i) => later(() => {
      stage.querySelectorAll(".ott-critic").forEach((n) => n.remove());
      const q = el("div", "ott-critic");
      q.textContent = c;
      stage.appendChild(q);
    }, 3000 + i * 1700));
    // Keep the fireworks going, because of course
    for (let k = 0; k < 10; k++) {
      later(() => B.confetti(70, Math.random() * innerWidth, Math.random() * innerHeight * 0.6), 2400 + k * 700);
    }
    later(() => {
      const btn = el("button", "ott-continue", "Continue to your card ▸");
      btn.addEventListener("click", finish);
      stage.appendChild(btn);
      document.querySelector(".ott-links").hidden = true;
    }, 3800);
  }

  function emojiStorm() {
    const pool = ["🎉", "🎂", "🎈", "🥳", "✨", "🎁", "🍾", "💖", "🌟", "🎊", "👑", "🔥", "🦄", "🍰"];
    for (let i = 0; i < 70; i++) {
      later(() => {
        const e = el("span", "ott-emoji");
        e.textContent = pool[(Math.random() * pool.length) | 0];
        e.style.left = Math.random() * 100 + "vw";
        e.style.fontSize = 24 + Math.random() * 48 + "px";
        e.style.animationDuration = 2.5 + Math.random() * 3 + "s";
        e.style.setProperty("--rot", `${(Math.random() - 0.5) * 900}deg`);
        stage.appendChild(e);
        e.addEventListener("animationend", () => e.remove());
      }, i * 90);
    }
  }

  function shake() {
    stage.classList.remove("shake");
    void stage.offsetWidth;
    stage.classList.add("shake");
    navigator.vibrate?.(80);
  }

  function finish() {
    timers.forEach(clearTimeout);
    ott.classList.add("gone");
    setTimeout(() => ott.remove(), 650);
  }

  document.getElementById("ott-skip").addEventListener("click", () => {
    ctx().resume();
    finish();
  });
  document.getElementById("ott-game").addEventListener("click", () => {
    ctx().resume();
    finish();
    B.goToGame();
  });
  // A link ending in #play opens straight on the game
  if (location.hash === "#play") {
    ott.remove();
    B.goToGame();
    return;
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.contains(ott)) finish(); });

  scene0();
})();
