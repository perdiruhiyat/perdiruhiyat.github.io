/* Perdi Ruhiyat — interaksi portofolio */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const I18N = window.I18N || { en: {}, ui: {}, topo: {} };

  /* =========================================================
     Bahasa
     ========================================================= */
  const root = document.documentElement;
  let lang = root.getAttribute("data-lang") === "en" ? "en" : "id";
  const ui = () => I18N.ui[lang];

  // Simpan teks Indonesia asli dari HTML
  const ID_TEXT = {};
  $$("[data-i18n]").forEach(el => {
    const k = el.dataset.i18n;
    if (!(k in ID_TEXT)) ID_TEXT[k] = el.innerHTML.trim();
  });
  const t = key => (lang === "en" ? I18N.en[key] : ID_TEXT[key]) ?? ID_TEXT[key] ?? "";

  const SCRAMBLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_";
  const scramble = (el, text) => {
    if (el._scr) cancelAnimationFrame(el._scr);
    const len = text.length;
    const t0 = performance.now();
    const dur = 520;
    const frame = now => {
      const p = Math.min(1, (now - t0) / dur);
      const fixed = Math.floor(p * len);
      let out = text.slice(0, fixed);
      for (let i = fixed; i < len; i++) {
        out += text[i] === " " ? " " : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
      }
      el.textContent = out;
      if (p < 1) el._scr = requestAnimationFrame(frame);
    };
    el._scr = requestAnimationFrame(frame);
  };

  const listeners = [];
  const onLang = fn => listeners.push(fn);

  const applyLang = (animate) => {
    root.lang = lang;
    root.setAttribute("data-lang", lang);
    root.classList.add("i18n-ready");
    document.title = ui().title;
    const md = $('meta[name="description"]');
    if (md) md.setAttribute("content", ui().desc);

    $$("[data-i18n]").forEach(el => {
      const html = t(el.dataset.i18n);
      if (!html || el.innerHTML === html) return;
      const isTitle = el.matches(".sec-title, .contact-title");
      if (animate && !reduceMotion && isTitle) {
        scramble(el, html.replace(/&amp;/g, "&"));
      } else if (animate && !reduceMotion && el.offsetParent !== null) {
        el.innerHTML = html;
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
      } else {
        el.innerHTML = html;
      }
    });
    $$("[data-i18n-alt]").forEach(el => { el.alt = t(el.dataset.i18nAlt).replace(/&amp;/g, "&"); });
    $$("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    $$("[data-cv]").forEach(a => { a.href = ui().cv; });
    $$("[data-set-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.setLang === lang)));
    listeners.forEach(fn => fn());
  };

  $$("[data-set-lang]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.setLang === lang) return;
      lang = btn.dataset.setLang;
      try { localStorage.setItem("lang", lang); } catch (e) { /* abaikan */ }
      const url = new URL(location.href);
      if (url.searchParams.has("lang")) { url.searchParams.set("lang", lang); history.replaceState(null, "", url); }
      applyLang(true);
    });
  });

  /* =========================================================
     Load sequence
     ========================================================= */
  const start = () => requestAnimationFrame(() => document.body.classList.add("is-loaded"));
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(start);
  } else {
    start();
  }

  /* =========================================================
     Switch 48 port
     ========================================================= */
  const portWrap = $("#ports");
  const ports = [];
  if (portWrap) {
    for (let i = 0; i < 48; i++) {
      const p = document.createElement("span");
      p.className = "port";
      p.innerHTML = '<span class="port-led"></span><span class="port-jack"></span>';
      portWrap.appendChild(p);
      ports.push(p);
    }
    if (reduceMotion) {
      ports.forEach(p => p.classList.add("is-up"));
    } else {
      ports.forEach((p, i) => {
        const col = i % 24, row = Math.floor(i / 24);
        setTimeout(() => p.classList.add("is-up"), 700 + col * 38 + row * 90);
      });
      let heroVisible = true;
      new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe($(".hero"));
      setTimeout(() => {
        setInterval(() => {
          if (!heroVisible || document.hidden) return;
          const n = 2 + Math.floor(Math.random() * 4);
          for (let k = 0; k < n; k++) {
            const p = ports[Math.floor(Math.random() * ports.length)];
            p.classList.add("is-act");
            setTimeout(() => p.classList.remove("is-act"), 50 + Math.random() * 160);
          }
        }, 110);
      }, 2000);
    }
  }

  /* Foto: ketuk untuk ganti di layar sentuh */
  $$(".hero-photo").forEach(photo => {
    photo.addEventListener("click", () => photo.classList.toggle("is-real"));
    photo.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); photo.classList.toggle("is-real"); } });
  });

  /* =========================================================
     Kartu foto bergantian
     ========================================================= */
  const stack = $(".photo-stack");
  if (stack) {
    let busy = false, hovered = false, visible = true;
    const swap = () => {
      if (busy) return;
      const front = $(".pcard.is-front", stack);
      const back = $(".pcard.is-back", stack);
      if (!front || !back) return;
      busy = true;
      if (reduceMotion) {
        front.classList.replace("is-front", "is-back");
        back.classList.replace("is-back", "is-front");
        busy = false; return;
      }
      front.classList.add("is-out");
      setTimeout(() => {
        front.classList.remove("is-out");
        front.classList.replace("is-front", "is-back");
        back.classList.replace("is-back", "is-front");
        setTimeout(() => { busy = false; }, 600);
      }, 420);
    };
    stack.addEventListener("click", swap);
    stack.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); swap(); } });
    stack.addEventListener("mouseenter", () => { hovered = true; });
    stack.addEventListener("mouseleave", () => { hovered = false; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stack);
    if (!reduceMotion) {
      setInterval(() => { if (visible && !hovered && !document.hidden) swap(); }, 4500);
    }
  }

  /* =========================================================
     Uptime karier (sejak 1 Sep 2021, WIB)
     ========================================================= */
  const uptimeEl = $("#uptime");
  if (uptimeEl) {
    const since = Date.parse("2021-09-01T00:00:00+07:00");
    const pad = n => String(n).padStart(2, "0");
    const tick = () => {
      let s = Math.max(0, Math.floor((Date.now() - since) / 1000));
      const d = Math.floor(s / 86400); s %= 86400;
      const h = Math.floor(s / 3600); s %= 3600;
      const m = Math.floor(s / 60); s %= 60;
      uptimeEl.textContent = `${new Intl.NumberFormat(ui().locale).format(d)} ${ui().days} ${pad(h)}:${pad(m)}:${pad(s)}`;
    };
    tick();
    setInterval(tick, 1000);
    onLang(tick);
  }

  /* =========================================================
     Bar, kabel navigasi, warna sesuai seksi
     ========================================================= */
  const bar = $(".bar");
  const cable = $(".cable");
  const cableFill = $(".cable-fill");
  const darkSections = $$(".hero, .sec-topo, .sec-skill, .contact");
  const navSections = $$("[data-section]");
  const nodes = $$(".cable-node");

  const isDarkAt = y => darkSections.some(s => {
    const r = s.getBoundingClientRect();
    return r.top <= y && r.bottom > y;
  });

  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    bar.classList.toggle("is-scrolled", y > 10);
    bar.classList.toggle("on-light", !isDarkAt(30));
    cable.classList.toggle("on-light", !isDarkAt(vh / 2));
    if (cableFill) cableFill.style.transform = `scaleY(${max > 0 ? Math.min(1, y / max) : 0})`;
    let current = navSections[0];
    navSections.forEach(s => { if (s.getBoundingClientRect().top <= vh * 0.5) current = s; });
    nodes.forEach(n => n.classList.toggle("is-active", n.dataset.target === current.id));
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* Menu mobile */
  const toggle = $(".bar-toggle");
  const menu = $("#menu");
  if (toggle && menu) {
    const setMenu = open => {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? ui().menuClose : ui().menuOpen;
    };
    toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
    $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
    onLang(() => setMenu(menu.classList.contains("is-open")));
  }

  /* =========================================================
     Daftar tugas yang bisa dibuka
     ========================================================= */
  $$("[data-collapsible]").forEach(list => {
    const visible = Number(list.dataset.visible || 4);
    const extra = $$("li", list).slice(visible);
    if (!extra.length) return;
    extra.forEach(li => li.classList.add("is-hidden"));
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "duties-toggle";
    btn.setAttribute("aria-expanded", "false");
    const label = () => btn.getAttribute("aria-expanded") === "true" ? ui().less : ui().more(extra.length);
    btn.textContent = label();
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = label();
      extra.forEach((li, i) => {
        li.classList.toggle("is-hidden", !open);
        if (open && !reduceMotion) {
          li.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
            { duration: 380, delay: i * 45, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
        }
      });
    });
    list.after(btn);
    onLang(() => { btn.textContent = label(); });
  });

  /* =========================================================
     Riwayat kerja: grafik masa kerja
     ========================================================= */
  const gantt = $(".gantt");
  if (gantt) {
    const rows = $$(".gantt-row", gantt);
    const axis = $("#gantt-axis");
    const parseD = v => v === "now" ? Date.now() : Date.parse(v + "T00:00:00+07:00");
    const startT = Date.parse("2020-01-01T00:00:00+07:00");
    const nowYear = new Date().getFullYear();
    const endT = Date.parse(`${nowYear + 1}-01-01T00:00:00+07:00`);
    const pct = t => ((t - startT) / (endT - startT)) * 100;

    // Garis tahun + penanda "sekarang"
    for (let y = 2020; y <= nowYear; y++) {
      const tk = document.createElement("span"); tk.className = "tick";
      tk.style.left = pct(Date.parse(`${y}-01-01T00:00:00+07:00`)) + "%";
      const lb = document.createElement("span"); lb.textContent = String(y);
      tk.append(lb); axis.append(tk);
    }

    const placeBars = grow => rows.forEach(r => {
      const bar = $(".gantt-bar", r);
      const a = parseD(r.dataset.start), b = parseD(r.dataset.end);
      bar.style.left = pct(a) + "%";
      if (grow) bar.style.width = Math.max(0, pct(b) - pct(a)) + "%";
    });
    placeBars(false);
    if (reduceMotion || !("IntersectionObserver" in window)) placeBars(true);
    else {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { placeBars(true); io.disconnect(); } }, { threshold: 0.4 });
      io.observe(gantt);
    }

    // Lama bekerja
    const fillDur = () => $$("[data-dur]").forEach(dd => {
      const [a, b] = dd.dataset.dur.split("|");
      const d1 = new Date(parseD(a)), d2 = new Date(parseD(b));
      let m = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth()) + (d2.getDate() >= d1.getDate() ? 0 : -1);
      if (b !== "now") m += 1; // periode inklusif, mis. Jan–Apr = 4 bulan
      dd.textContent = ui().dur(Math.floor(m / 12), m % 12);
    });
    fillDur(); onLang(fillDur);

    // Tab
    const select = row => {
      rows.forEach(r => {
        const on = r === row;
        r.setAttribute("aria-selected", String(on));
        r.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(r.getAttribute("aria-controls"));
        if (on && panel.hidden) {
          panel.hidden = false;
          if (!reduceMotion) panel.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
        } else if (!on) panel.hidden = true;
      });
    };
    rows.forEach((r, i) => {
      r.tabIndex = r.getAttribute("aria-selected") === "true" ? 0 : -1;
      r.addEventListener("click", () => select(r));
      r.addEventListener("keydown", e => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const n = rows[(i + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length];
          select(n); n.focus();
        }
      });
    });
  }

  /* =========================================================
     Alur karier (traceroute)
     ========================================================= */
  const trace = $(".trace");
  if (trace) {
    const hops = $$(".hop", trace);
    const line = $(".trace-line", trace);
    const fill = $(".trace-fill", trace);
    const pkt = $(".trace-pkt", trace);

    const setHop = (hop, open) => {
      const head = $(".hop-head", hop);
      const panel = $(".hop-panel", hop);
      head.setAttribute("aria-expanded", String(open));
      hop.classList.toggle("is-open", open);
      if (open) {
        panel.hidden = false;
        countIn(panel);
        if (!reduceMotion) panel.animate([{ height: "0px", opacity: 0 }, { height: panel.scrollHeight + "px", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.22,1,.36,1)" });
      } else if (reduceMotion) {
        panel.hidden = true;
      } else {
        const an = panel.animate([{ height: panel.scrollHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 340, easing: "cubic-bezier(.22,1,.36,1)" });
        an.onfinish = () => { if (!hop.classList.contains("is-open")) panel.hidden = true; };
      }
      setTimeout(updateTrace, reduceMotion ? 0 : 480);
    };
    hops.forEach((hop, i) => {
      const head = $(".hop-head", hop);
      const panel = $(".hop-panel", hop);
      panel.id = `hop-panel-${i + 1}`;
      head.setAttribute("aria-controls", panel.id);
      head.addEventListener("click", () => setHop(hop, !hop.classList.contains("is-open")));
    });

    // Tombol "Lihat detail proyek": lompat ke proyek dan buka
    $$(".hop-goto", trace).forEach(btn => {
      btn.addEventListener("click", () => {
        const proj = $(`.proj[data-proj="${btn.dataset.goto}"]`);
        if (!proj) return;
        if (!proj.classList.contains("is-open")) openProj(proj, true);
        proj.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        $(".proj-head", proj).focus({ preventScroll: true });
      });
    });

    // Garis menyala mengikuti scroll, hop yang dilewati ikut menyala
    const dest = $(".trace-dest", trace);
    function updateTrace() {
      const vh = window.innerHeight;
      // Panjang garis: dari hop pertama sampai titik tujuan
      const tr = trace.getBoundingClientRect();
      const f = $(".hop-n", trace).getBoundingClientRect();
      const nodes = $$(".hop-n", trace);
      const d = (dest || nodes[nodes.length - 1]).getBoundingClientRect();
      const y0 = f.top + f.height / 2 - tr.top;
      const y1 = d.top + d.height / 2 - tr.top;
      line.style.top = y0 + "px";
      line.style.bottom = "auto";
      line.style.height = Math.max(0, y1 - y0) + "px";
      const lr = line.getBoundingClientRect();
      const mark = vh * 0.62;
      const prog = Math.max(0, Math.min(1, (mark - lr.top) / lr.height));
      fill.style.transform = `scaleY(${prog})`;
      pkt.style.transform = `translateY(${prog * lr.height - 5}px)`;
      pkt.style.opacity = prog > 0 && prog < 1 ? "1" : "0";
      hops.forEach(h => {
        const n = $(".hop-n", h).getBoundingClientRect();
        h.classList.toggle("is-passed", n.top + n.height / 2 <= mark);
      });
    }
    let tTick = false;
    window.addEventListener("scroll", () => { if (!tTick) { tTick = true; requestAnimationFrame(() => { tTick = false; updateTrace(); }); } }, { passive: true });
    window.addEventListener("resize", updateTrace);
    updateTrace();
  }

  /* =========================================================
     Penghitung angka
     ========================================================= */
  const countUp = el => {
    const target = Number(el.dataset.count);
    if (reduceMotion || !target) { el.textContent = target; return; }
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / 1100);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = "0";
    requestAnimationFrame(step);
  };
  const countIn = scope => $$("[data-count]", scope).forEach(countUp);

  /* =========================================================
     Akordeon proyek
     ========================================================= */
  const openProj = (proj, open) => {
    const head = $(".proj-head", proj);
    const panel = $(".proj-panel", proj);
    head.setAttribute("aria-expanded", String(open));
    proj.classList.toggle("is-open", open);
    if (open) {
      panel.hidden = false;
      countIn(panel);
      if (!reduceMotion) {
        panel.animate([{ height: "0px", opacity: 0 }, { height: panel.scrollHeight + "px", opacity: 1 }],
          { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    } else if (reduceMotion) {
      panel.hidden = true;
    } else {
      const a = panel.animate([{ height: panel.scrollHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
        { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
      a.onfinish = () => { if (!proj.classList.contains("is-open")) panel.hidden = true; };
    }
  };
  $$(".proj").forEach((proj, i) => {
    const head = $(".proj-head", proj);
    const panel = $(".proj-panel", proj);
    panel.id = `proj-panel-${i + 1}`;
    head.setAttribute("aria-controls", panel.id);
    head.addEventListener("click", () => openProj(proj, !proj.classList.contains("is-open")));
  });
  const firstOpen = $(".proj.is-open .proj-panel");
  if (firstOpen) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { countIn(firstOpen); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(firstOpen);
  }

  /* =========================================================
     Peta infrastruktur
     ========================================================= */
  const topo = $(".topo");
  if (topo) {
    const svg = $(".topo-svg", topo);
    const codeEl = $("#topo-code");
    const titleEl = $("#topo-title");
    const descEl = $("#topo-desc");
    const nodeEls = $$("[data-node]", svg);
    const links = $$(".links path", svg);
    let active = "rtr";

    const linked = {
      rtr: ["sw", "wg"], wg: ["rtr", "sby", "bdg", "smg"],
      sby: ["wg"], bdg: ["wg"], smg: ["wg"],
    };
    links.forEach(l => {
      const a = l.dataset.a, b = l.dataset.b;
      (linked[a] = linked[a] || []).includes(b) || linked[a].push(b);
      (linked[b] = linked[b] || []).includes(a) || linked[b].push(a);
    });

    const show = (id, animate = true) => {
      const data = I18N.topo[id];
      if (!data) return;
      active = id;
      nodeEls.forEach(n => {
        const nid = n.dataset.node;
        n.classList.toggle("is-active", nid === id);
        n.classList.toggle("is-near", (linked[id] || []).includes(nid));
      });
      links.forEach(l => l.classList.toggle("is-hot", l.dataset.a === id || l.dataset.b === id));
      svg.classList.toggle("has-focus", true);
      codeEl.textContent = data.code;
      titleEl.textContent = data.title[lang];
      descEl.textContent = data.desc[lang];
      if (animate && !reduceMotion) {
        $(".topo-info").animate([{ opacity: .3, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
      }
    };

    nodeEls.forEach(n => {
      if (!n.hasAttribute("tabindex")) n.setAttribute("tabindex", "0");
      if (!n.hasAttribute("role")) n.setAttribute("role", "button");
      const data = I18N.topo[n.dataset.node];
      if (data && !n.hasAttribute("aria-label")) n.setAttribute("aria-label", data.title.en);
      n.addEventListener("click", () => show(n.dataset.node));
      n.addEventListener("mouseenter", () => { if (window.matchMedia("(hover: hover)").matches) show(n.dataset.node); });
      n.addEventListener("focus", () => show(n.dataset.node));
      n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(n.dataset.node); } });
    });
    show(active, false);
    onLang(() => show(active, false));

    if (reduceMotion) svg.pauseAnimations && svg.pauseAnimations();
    // Hemat baterai: jeda animasi paket saat tidak terlihat
    new IntersectionObserver(([e]) => {
      if (reduceMotion || !svg.pauseAnimations) return;
      e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations();
    }).observe(svg);
  }

  /* =========================================================
     Galeri: foto otomatis tampil jika file ada
     ========================================================= */
  const lightbox = $("#lightbox");
  const lbImg = $("#lightbox-img");
  const lbCap = $("#lightbox-cap");
  $$(".shot").forEach(shot => {
    const img = $("img", shot);
    const frame = $(".shot-frame", shot);
    const setState = ok => {
      shot.classList.toggle("is-loaded", ok);
      shot.classList.toggle("is-missing", !ok);
      frame.disabled = !ok;
    };
    if (img.complete) setState(img.naturalWidth > 0);
    img.addEventListener("load", () => setState(true));
    img.addEventListener("error", () => setState(false));
    // Pastikan gambar lazy tetap dicek
    img.loading = "eager";

    frame.addEventListener("click", () => {
      if (!shot.classList.contains("is-loaded") || !lightbox) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = $("figcaption", shot).textContent;
      if (typeof lightbox.showModal === "function") lightbox.showModal();
    });
  });
  if (lightbox) {
    lightbox.addEventListener("click", e => { if (e.target === lightbox) lightbox.close(); });
  }

  /* =========================================================
     Rack kompetensi menyala
     ========================================================= */
  const rack = $(".rack");
  if (rack) {
    const leds = $$(".ru-ports li", rack);
    let rackVisible = false;
    new IntersectionObserver(([e]) => {
      rackVisible = e.isIntersecting;
      if (rackVisible && !rack.classList.contains("is-on")) {
        if (reduceMotion) { rack.classList.add("is-on"); return; }
        leds.forEach((li, i) => {
          setTimeout(() => li.classList.add("is-act"), i * 70);
          setTimeout(() => li.classList.remove("is-act"), i * 70 + 160);
        });
        setTimeout(() => rack.classList.add("is-on"), leds.length * 70);
      }
    }, { threshold: 0.3 }).observe(rack);
    if (!reduceMotion) {
      setInterval(() => {
        if (!rackVisible || document.hidden || !rack.classList.contains("is-on")) return;
        const li = leds[Math.floor(Math.random() * leds.length)];
        li.classList.add("is-act");
        setTimeout(() => li.classList.remove("is-act"), 90 + Math.random() * 220);
      }, 260);
    }
  }

  /* =========================================================
     Proyek kode (GitHub)
     ========================================================= */
  const GH_USER = "perdiruhiyat";
  const PROJECTS = window.PROJECTS || [];
  const featWrap = $("#feat");
  const repoList = $("#repos");
  const pick = v => (v && typeof v === "object" && !Array.isArray(v)) ? (v[lang] ?? v.id) : v;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  let ghRepos = null;   // data dari API
  let ghFailed = false;
  let activeFilter = "all";

  // Video: putar otomatis saat terlihat, jeda saat keluar layar
  const videoIO = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (reduceMotion || v.dataset.userPaused === "1") return;
      if (e.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); }
    });
  }, { threshold: 0.45 }) : null;

  const renderFeatured = () => {
    if (!featWrap) return;
    if (videoIO) videoIO.disconnect();
    featWrap.innerHTML = "";
    const df = new Intl.DateTimeFormat(ui().locale, { month: "short", year: "numeric" });
    PROJECTS.forEach((p, i) => {
      const art = el("article", "fp");
      art.dataset.cat = p.cat;
      if (activeFilter !== "all" && p.cat !== activeFilter) art.hidden = true;

      /* Media */
      const media = el("div", "fp-media");
      const barEl = el("div", "fp-bar");
      barEl.append(el("span", "fp-dot"), el("span", "fp-path", `${GH_USER} / ${p.repo}`));
      if (p.media.note) barEl.append(el("span", "fp-note", pick(p.media.note)));
      const screen = el("div", "fp-screen");

      if (p.media.type === "video") {
        const v = document.createElement("video");
        v.muted = true; v.loop = true; v.playsInline = true;
        v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
        v.preload = "none";
        v.poster = p.media.poster;
        v.src = p.media.src;
        v.setAttribute("aria-label", `${pick(p.name)}: ${pick(p.media.note) || "demo"}`);
        if (reduceMotion) v.controls = true;
        screen.append(v);
        const ctrl = el("div", "fp-ctrl");
        const playBtn = el("button", "fp-btn", reduceMotion ? ui().play : ui().pause);
        playBtn.type = "button";
        playBtn.addEventListener("click", () => {
          if (v.paused) { v.dataset.userPaused = "0"; v.play().catch(() => {}); }
          else { v.dataset.userPaused = "1"; v.pause(); }
        });
        v.addEventListener("play", () => { playBtn.textContent = ui().pause; });
        v.addEventListener("pause", () => { playBtn.textContent = ui().play; });
        const fullBtn = el("button", "fp-btn", ui().full);
        fullBtn.type = "button";
        fullBtn.addEventListener("click", () => {
          const req = v.requestFullscreen || v.webkitRequestFullscreen || v.webkitEnterFullscreen;
          if (req) { req.call(v); v.play().catch(() => {}); }
        });
        ctrl.append(playBtn, fullBtn);
        screen.append(ctrl);
        if (videoIO) videoIO.observe(v);
      } else if (p.media.type === "image") {
        const img = document.createElement("img");
        img.src = p.media.src; img.alt = `${pick(p.name)}: ${pick(p.sub)}`;
        img.loading = "lazy"; img.width = 1280; img.height = 800;
        screen.append(img);
      } else {
        screen.classList.add("fp-code");
        const pre = el("pre", "fp-tree");
        pre.textContent = p.media.tree.join("\n");
        screen.append(pre);
      }
      media.append(barEl, screen);

      /* Teks */
      const body = el("div", "fp-body");
      body.append(el("p", "fp-cat", t(`gh.f.${p.cat}`).replace(/&amp;/g, "&")));
      body.append(el("h3", "fp-title", pick(p.name)));
      body.append(el("p", "fp-sub", pick(p.sub)));
      body.append(el("p", "fp-desc", pick(p.desc)));

      const meta = el("dl", "fp-meta");
      const addMeta = (label, value) => {
        if (!value) return;
        const d = el("div");
        d.append(el("dt", null, label), el("dd", null, value));
        meta.append(d);
      };
      addMeta(ui().role, pick(p.role));
      addMeta(ui().context, pick(p.context));
      const live = ghRepos && ghRepos.find(r => r.name === p.repo);
      if (live) addMeta(ui().updatedL, df.format(new Date(live.pushed_at)));
      if (meta.children.length) body.append(meta);

      const stack = el("ul", "fp-stack");
      stack.setAttribute("aria-label", ui().stack);
      p.stack.forEach(s => stack.append(el("li", null, s)));
      body.append(stack);

      const link = el("a", "fp-link", ui().code);
      link.href = `https://github.com/${GH_USER}/${p.repo}`;
      link.target = "_blank"; link.rel = "noopener";
      body.append(link);

      art.append(media, body);
      featWrap.append(art);
    });
  };

  // Filter kategori
  $$(".gh-filter .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filter;
      $$(".gh-filter .chip").forEach(c => c.setAttribute("aria-pressed", String(c === chip)));
      $$(".fp", featWrap).forEach(card => {
        const show = activeFilter === "all" || card.dataset.cat === activeFilter;
        if (show && card.hidden) {
          card.hidden = false;
          if (!reduceMotion) card.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
        } else if (!show) {
          card.hidden = true;
        }
      });
    });
  });

  // Statistik dan bahasa
  const renderStats = () => {
    const box = $("#gh-stats");
    if (!box || !ghRepos || !ghRepos.length) return;
    const own = ghRepos.filter(r => !r.fork);
    $("#gh-repos").textContent = own.length;
    const first = own.reduce((m, r) => Math.min(m, Date.parse(r.created_at)), Infinity);
    $("#gh-since").textContent = isFinite(first) ? new Date(first).getFullYear() : "—";

    const counts = {};
    own.forEach(r => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
    const langs = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const total = langs.reduce((n, [, c]) => n + c, 0);
    const shades = ["#000000", "#3d3d3d", "#6b6b6b", "#959595", "#bdbdbd", "#dcdcdc"];
    const bar = $("#lang-bar");
    const legend = $("#lang-legend");
    bar.innerHTML = ""; legend.innerHTML = "";
    langs.slice(0, 6).forEach(([name, c], i) => {
      const seg = el("span", "lang-seg");
      seg.style.flexGrow = c;
      seg.style.background = shades[i];
      seg.title = `${name}: ${c}`;
      bar.append(seg);
      const li = el("li");
      const sw = el("span", "lang-sw"); sw.style.background = shades[i];
      li.append(sw, el("span", null, name), el("span", "lang-n", String(c)));
      legend.append(li);
    });
    if (langs.length > 6) {
      const rest = langs.slice(6).reduce((n, [, c]) => n + c, 0);
      const seg = el("span", "lang-seg"); seg.style.flexGrow = rest; seg.style.background = "#ececec"; bar.append(seg);
    }
    box.hidden = !total;
  };

  // Repositori lainnya
  const renderOthers = () => {
    if (!repoList) return;
    const empty = msg => {
      repoList.innerHTML = "";
      repoList.append(el("li", "repo-empty", msg));
    };
    if (ghFailed) { empty(ui().repoFail); return; }
    if (!ghRepos) return;
    const featured = new Set(PROJECTS.map(p => p.repo.toLowerCase()));
    const others = ghRepos.filter(r => !r.fork && !featured.has(r.name.toLowerCase()) && r.name.toLowerCase() !== `${GH_USER}.github.io`);
    if (!others.length) { empty(ui().noRepos); return; }
    const df = new Intl.DateTimeFormat(ui().locale, { day: "numeric", month: "short", year: "numeric" });
    repoList.innerHTML = "";
    others.forEach(r => {
      const li = el("li", "repo");
      const a = el("a");
      a.href = r.html_url; a.target = "_blank"; a.rel = "noopener";
      a.append(el("span", "repo-name", r.name.replace(/[-_]+/g, " ")));
      a.append(el("span", "repo-meta", [r.language, `${ui().updated} ${df.format(new Date(r.pushed_at))}`].filter(Boolean).join(", ")));
      if (r.description) a.append(el("span", "repo-desc", r.description));
      li.append(a);
      repoList.append(li);
    });
  };

  renderFeatured();
  fetch(`https://api.github.com/users/${GH_USER}/repos?sort=pushed&per_page=100`, { headers: { Accept: "application/vnd.github+json" } })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => { ghRepos = data; renderStats(); renderOthers(); renderFeatured(); })
    .catch(() => { ghFailed = true; renderOthers(); });
  onLang(() => { renderFeatured(); renderOthers(); });

  /* =========================================================
     Penghitung pengunjung (GoatCounter)
     Tampil hanya jika "Allow adding visitor counts" aktif di GoatCounter.
     ========================================================= */
  const visits = $("#visits");
  if (visits) {
    const showVisits = () => {
      fetch("https://perdiruhiyat.goatcounter.com/counter/TOTAL.json")
        .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(d => {
          const n = Number(String(d.count).replace(/[^0-9]/g, ""));
          if (!n) return;
          $("#visits-n").textContent = new Intl.NumberFormat(ui().locale).format(n);
          visits.hidden = false;
          visits._n = n;
        })
        .catch(() => {});
    };
    showVisits();
    onLang(() => { if (visits._n) $("#visits-n").textContent = new Intl.NumberFormat(ui().locale).format(visits._n); });
  }

  /* Tahun */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Terapkan bahasa awal (tanpa animasi)
  applyLang(false);
})();
