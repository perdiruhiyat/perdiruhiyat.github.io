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
  const photo = $(".hero-photo");
  if (photo) {
    photo.addEventListener("click", () => photo.classList.toggle("is-real"));
    photo.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); photo.classList.toggle("is-real"); } });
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
     Repositori GitHub
     ========================================================= */
  const repoList = $("#repos");
  if (repoList) {
    let repos = null;
    let failed = false;
    const empty = msg => {
      repoList.innerHTML = "";
      const li = document.createElement("li");
      li.className = "repo-empty";
      li.textContent = msg;
      repoList.appendChild(li);
    };
    const render = () => {
      if (failed) { empty(ui().repoFail); return; }
      if (!repos) return;
      if (!repos.length) { empty(ui().noRepos); return; }
      const df = new Intl.DateTimeFormat(ui().locale, { day: "numeric", month: "short", year: "numeric" });
      repoList.innerHTML = "";
      repos.forEach(r => {
        const li = document.createElement("li");
        li.className = "repo";
        const a = document.createElement("a");
        a.href = r.html_url; a.target = "_blank"; a.rel = "noopener";
        const name = document.createElement("span");
        name.className = "repo-name";
        name.textContent = r.name.replace(/[-_]+/g, " ");
        const meta = document.createElement("span");
        meta.className = "repo-meta";
        meta.textContent = [r.language, `${ui().updated} ${df.format(new Date(r.pushed_at))}`].filter(Boolean).join(", ");
        a.append(name, meta);
        if (r.description) {
          const desc = document.createElement("span");
          desc.className = "repo-desc";
          desc.textContent = r.description;
          a.append(desc);
        }
        li.append(a);
        repoList.append(li);
      });
    };
    fetch("https://api.github.com/users/perdiruhiyat/repos?sort=pushed&per_page=20", { headers: { Accept: "application/vnd.github+json" } })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => {
        repos = data.filter(r => !r.fork && r.name.toLowerCase() !== "perdiruhiyat.github.io").slice(0, 6);
        render();
      })
      .catch(() => { failed = true; render(); });
    onLang(render);
  }

  /* Tahun */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Terapkan bahasa awal (tanpa animasi)
  applyLang(false);
})();
