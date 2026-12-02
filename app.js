(() => {
  const C = window.CARD || {};
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  /* ---------------- Name ---------------- */
  if (C.name) {
    $$(".js-name").forEach((el) => (el.textContent = C.name));
    document.title = `Happy Birthday, ${C.name}!`;
  }

  /* ---------------- Audio ---------------- */
  let actx;
  const audio = () => (actx ||= new (window.AudioContext || window.webkitAudioContext)());

  function tone(freq, start, dur, { type = "triangle", vol = 0.18 } = {}) {
    const ctx = audio();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    o.connect(g).connect(ctx.destination);
    o.start(start);
    o.stop(start + dur + 0.05);
  }

  const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  // "Happy Birthday to You" (public domain) in C, beats in 3/4
  const SONG = [
    ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
    ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
    ["G4", 0.75], ["G4", 0.25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
    ["F5", 0.75], ["F5", 0.25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3],
  ];
  let songPlaying = false;
  function playSong() {
    if (songPlaying) return;
    songPlaying = true;
    const ctx = audio();
    ctx.resume();
    const beat = 0.42;
    let t = ctx.currentTime + 0.1;
    for (const [n, b] of SONG) {
      tone(N[n], t, b * beat * 1.1, { vol: 0.2 });
      tone(N[n] / 2, t, b * beat * 1.1, { type: "sine", vol: 0.08 });
      t += b * beat;
    }
    setTimeout(() => (songPlaying = false), (t - ctx.currentTime) * 1000);
  }
  const sparkle = () => {
    const ctx = audio();
    const t = ctx.currentTime;
    [N.C5, N.E5, N.G5].forEach((f, i) => tone(f, t + i * 0.06, 0.4, { type: "sine", vol: 0.12 }));
  };
  const puff = () => {
    const ctx = audio();
    const len = ctx.sampleRate * 0.25;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    g.gain.value = 0.15;
    src.buffer = buf;
    src.connect(g).connect(ctx.destination);
    src.start();
  };

  /* ---------------- Confetti ---------------- */
  const cvs = $("#confetti");
  const cx = cvs.getContext("2d");
  const COLORS = ["#ff4f81", "#ffb627", "#3ec1a5", "#7cc6ff", "#b388ff", "#fff"];
  let bits = [];
  let raf = null;
  const resize = () => {
    cvs.width = innerWidth * devicePixelRatio;
    cvs.height = innerHeight * devicePixelRatio;
  };
  addEventListener("resize", resize);
  resize();

  function confetti(n = 160, x = innerWidth / 2, y = innerHeight * 0.4) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) n = Math.min(n, 30);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 4 + Math.random() * 9;
      bits.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 6,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 10,
        r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        life: 0,
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    const s = devicePixelRatio;
    cx.clearRect(0, 0, cvs.width, cvs.height);
    bits = bits.filter((b) => b.y < innerHeight + 40 && b.life < 600);
    for (const b of bits) {
      b.vy += 0.22;
      b.vx *= 0.99;
      b.vy *= 0.99;
      b.x += b.vx + Math.sin(b.life / 10) * 0.6;
      b.y += b.vy;
      b.r += b.vr;
      b.life++;
      cx.save();
      cx.translate(b.x * s, b.y * s);
      cx.rotate(b.r);
      cx.scale(1, Math.cos(b.life / 6));
      cx.fillStyle = b.c;
      cx.fillRect((-b.w / 2) * s, (-b.h / 2) * s, b.w * s, b.h * s);
      cx.restore();
    }
    raf = bits.length ? requestAnimationFrame(tick) : null;
    if (!raf) cx.clearRect(0, 0, cvs.width, cvs.height);
  }
  const bigParty = () => {
    confetti(140, innerWidth * 0.2, innerHeight * 0.5);
    setTimeout(() => confetti(140, innerWidth * 0.8, innerHeight * 0.5), 250);
    setTimeout(() => confetti(180, innerWidth / 2, innerHeight * 0.3), 500);
  };

  /* ---------------- Envelope → card ---------------- */
  const env = $("#envelope");
  env.addEventListener("click", () => {
    if (env.classList.contains("open")) return;
    env.classList.add("open");
    audio().resume();
    sparkle();
    setTimeout(() => {
      $("#intro").classList.add("leaving");
      setTimeout(() => {
        showCard();
        scrollTo(0, 0);
        bigParty();
      }, 700);
    }, 1400);
  });
  function showCard() {
    if (!$("#card").hidden) return;
    $("#intro")?.remove();
    $("#card").hidden = false;
    observePanels();
  }
  // Jump past the envelope straight to the game
  function goToGame() {
    showCard();
    const panel = $(".game-panel");
    panel.classList.add("seen");
    requestAnimationFrame(() => panel.scrollIntoView({ block: "start" }));
  }

  /* ---------------- Reveal on scroll ---------------- */
  function observePanels() {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("seen");
        io.unobserve(e.target);
        if (e.target.classList.contains("letter-panel")) typeMessage();
      }),
      { threshold: 0.25 }
    );
    $$(".panel").forEach((p) => io.observe(p));
  }

  /* ---------------- Cake ---------------- */
  const candleWrap = $("#candles");
  const CANDLE_COLORS = ["#7cc6ff", "#ff8fb1", "#ffd166", "#3ec1a5", "#b388ff"];
  const count = Math.max(1, Math.min(20, C.candles || 7));
  for (let i = 0; i < count; i++) {
    const b = document.createElement("button");
    b.className = "candle";
    b.style.setProperty("--c", CANDLE_COLORS[i % CANDLE_COLORS.length]);
    b.style.height = `${48 + ((i * 37) % 16)}px`;
    b.setAttribute("aria-label", `Blow out candle ${i + 1}`);
    b.innerHTML = '<span class="flame"></span><span class="smoke"></span>';
    b.addEventListener("click", () => blowOut(b));
    candleWrap.appendChild(b);
  }
  const lit = () => [...$$(".candle:not(.out)")];
  let celebrated = false;

  function blowOut(c) {
    if (!c || c.classList.contains("out")) return;
    c.classList.add("out");
    puff();
    if (!lit().length) celebrate();
  }
  function celebrate() {
    if (celebrated) return;
    celebrated = true;
    stopMic();
    const cake = $("#cake");
    cake.classList.add("wobble");
    setTimeout(() => cake.classList.remove("wobble"), 600);
    $("#wish").hidden = false;
    $("#relight").hidden = false;
    $("#cake-hint").hidden = true;
    bigParty();
    setTimeout(playSong, 400);
  }
  $("#relight").addEventListener("click", () => {
    $$(".candle").forEach((c) => c.classList.remove("out"));
    celebrated = false;
    $("#wish").hidden = true;
    $("#relight").hidden = true;
    $("#cake-hint").hidden = false;
    sparkle();
  });
  $("#song-btn").addEventListener("click", playSong);

  /* ---------------- Blow into the mic ---------------- */
  let micStream = null;
  let micRaf = null;
  async function startMic() {
    const btn = $("#mic-btn");
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      btn.textContent = "(microphone unavailable, just tap the candles)";
      btn.disabled = true;
      return;
    }
    btn.textContent = "listening… blow!";
    const ctx = audio();
    await ctx.resume();
    const src = ctx.createMediaStreamSource(micStream);
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    const data = new Uint8Array(an.fftSize);
    let loud = 0;
    let last = 0;
    const loop = (t) => {
      an.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += ((v - 128) / 128) ** 2;
      const rms = Math.sqrt(sum / data.length);
      loud = rms > 0.12 ? loud + 1 : Math.max(0, loud - 2);
      // Sustained blowing puts candles out one at a time
      if (loud > 6 && t - last > 120) {
        const l = lit();
        if (l.length) blowOut(l[(Math.random() * l.length) | 0]);
        last = t;
      }
      micRaf = requestAnimationFrame(loop);
    };
    micRaf = requestAnimationFrame(loop);
  }
  function stopMic() {
    if (micRaf) cancelAnimationFrame(micRaf);
    micStream?.getTracks().forEach((t) => t.stop());
    micStream = null;
    const btn = $("#mic-btn");
    if (btn && !btn.disabled) btn.textContent = "blow into your microphone";
  }
  $("#mic-btn").addEventListener("click", () => (micStream ? stopMic() : startMic()));
  if (!navigator.mediaDevices?.getUserMedia) $("#mic-btn").parentElement.textContent = "Tap each candle to blow it out 🌬️";

  /* ---------------- Typewriter message ---------------- */
  let typed = false;
  function typeMessage() {
    if (typed) return;
    typed = true;
    const box = $("#message");
    const paras = C.message || [];
    const caret = document.createElement("span");
    caret.className = "caret";
    const fast = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = 0;
    let i = 0;
    let el = null;
    const step = () => {
      if (p >= paras.length) {
        caret.remove();
        const s = $("#signoff");
        s.textContent = C.from || "";
        s.classList.add("show");
        return;
      }
      if (!el) {
        el = document.createElement("p");
        box.appendChild(el);
        el.appendChild(caret);
      }
      const text = paras[p];
      if (fast) i = text.length;
      else i++;
      el.textContent = text.slice(0, i);
      el.appendChild(caret);
      if (i >= text.length) {
        p++;
        i = 0;
        el = null;
        setTimeout(step, fast ? 0 : 450);
      } else {
        const ch = text[i - 1];
        setTimeout(step, /[.,!?]/.test(ch) ? 220 : 28 + Math.random() * 40);
      }
    };
    step();
  }

  /* ---------------- Reasons ---------------- */
  const reasons = C.reasons || [];
  let ri = 0;
  const gift = $("#gift");
  const updateCount = () => ($("#reason-count").textContent = reasons.length ? `${ri} of ${reasons.length}` : "");
  updateCount();
  gift.addEventListener("click", () => {
    if (!reasons.length) return;
    gift.classList.remove("pop");
    void gift.offsetWidth;
    gift.classList.add("pop");
    const rect = gift.getBoundingClientRect();
    if (ri >= reasons.length) {
      $("#reason").innerHTML = "<span>…and about a million more. ♥</span>";
      confetti(200, rect.left + rect.width / 2, rect.top);
      sparkle();
      gift.classList.add("done");
      ri = 0;
      $("#reason-count").textContent = "tap to start again";
      return;
    }
    gift.classList.remove("done");
    const span = document.createElement("span");
    span.textContent = reasons[ri++];
    $("#reason").replaceChildren(span);
    updateCount();
    confetti(40, rect.left + rect.width / 2, rect.top + 20);
    tone(N.C5 * (1 + ri * 0.06), audio().currentTime, 0.3, { type: "sine", vol: 0.12 });
  });

  /* ---------------- Photos ---------------- */
  const photos = C.photos || [];
  if (photos.length) {
    $("#photos-panel").hidden = false;
    const wrap = $("#photos");
    photos.forEach((ph, i) => {
      const f = document.createElement("figure");
      f.className = "polaroid";
      f.style.setProperty("--r", `${((i * 53) % 9) - 4}deg`);
      const img = document.createElement("img");
      img.src = ph.src;
      img.alt = ph.caption || "";
      img.loading = "lazy";
      f.appendChild(img);
      if (ph.caption) {
        const cap = document.createElement("figcaption");
        cap.textContent = ph.caption;
        f.appendChild(cap);
      }
      wrap.appendChild(f);
    });
  }

  /* ---------------- Shared helpers for intro.js / game.js ---------------- */
  window.BDAY = { audio, tone, N, confetti, bigParty, sparkle, playSong, puff, goToGame };

  /* ---------------- Footer ---------------- */
  $("#party-btn").addEventListener("click", () => {
    bigParty();
    sparkle();
  });
})();
