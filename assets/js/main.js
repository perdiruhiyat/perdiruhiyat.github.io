/* Perdi Ruhiyat — interaksi portofolio */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* ---------- Load sequence ---------- */
  const start = () => requestAnimationFrame(() => document.body.classList.add("is-loaded"));
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(start);
  } else {
    start();
  }

  /* ---------- Switch 48 port ---------- */
  const portWrap = $("#ports");
  const ports = [];
  if (portWrap) {
    // Urutan port seperti switch asli: baris atas ganjil, baris bawah genap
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
      // Link-up wave dari kiri ke kanan
      const cols = 24;
      ports.forEach((p, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        setTimeout(() => p.classList.add("is-up"), 700 + col * 38 + row * 90);
      });

      // Aktivitas lalu lintas acak
      let heroVisible = true;
      const hero = $(".hero");
      new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);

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

  /* ---------- Uptime karier (sejak 1 Sep 2021, WIB) ---------- */
  const uptimeEl = $("#uptime");
  if (uptimeEl) {
    const since = Date.parse("2021-09-01T00:00:00+07:00");
    const pad = n => String(n).padStart(2, "0");
    const nf = new Intl.NumberFormat("id-ID");
    const tick = () => {
      let s = Math.max(0, Math.floor((Date.now() - since) / 1000));
      const d = Math.floor(s / 86400); s %= 86400;
      const h = Math.floor(s / 3600); s %= 3600;
      const m = Math.floor(s / 60); s %= 60;
      uptimeEl.textContent = `${nf.format(d)} hari ${pad(h)}:${pad(m)}:${pad(s)}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Bar, kabel navigasi, warna sesuai seksi ---------- */
  const bar = $(".bar");
  const cable = $(".cable");
  const cableFill = $(".cable-fill");
  const darkSections = $$(".hero, .sec-skill, .contact");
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
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Menu mobile ---------- */
  const toggle = $(".bar-toggle");
  const menu = $("#menu");
  if (toggle && menu) {
    const setMenu = open => {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Tutup" : "Menu";
    };
    toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
    $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------- Daftar tugas yang bisa dibuka ---------- */
  $$("[data-collapsible]").forEach(list => {
    const visible = Number(list.dataset.visible || 4);
    const extra = $$("li", list).slice(visible);
    if (!extra.length) return;
    extra.forEach(li => li.classList.add("is-hidden"));
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "duties-toggle";
    btn.setAttribute("aria-expanded", "false");
    const label = open => open ? "Sembunyikan tugas lainnya" : `Tampilkan ${extra.length} tugas lainnya`;
    btn.textContent = label(false);
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = label(open);
      extra.forEach((li, i) => {
        li.classList.toggle("is-hidden", !open);
        if (open && !reduceMotion) {
          li.animate(
            [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
            { duration: 380, delay: i * 45, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
          );
        }
      });
    });
    list.after(btn);
  });

  /* ---------- Penghitung angka ---------- */
  const countUp = el => {
    const target = Number(el.dataset.count);
    if (reduceMotion || !target) { el.textContent = target; return; }
    const dur = 1100;
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(step);
    };
    el.textContent = "0";
    requestAnimationFrame(step);
  };
  const countIn = scope => $$("[data-count]", scope).forEach(countUp);

  /* ---------- Akordeon proyek ---------- */
  const projects = $$(".proj");
  const openProj = (proj, open) => {
    const head = $(".proj-head", proj);
    const panel = $(".proj-panel", proj);
    head.setAttribute("aria-expanded", String(open));
    proj.classList.toggle("is-open", open);

    if (open) {
      panel.hidden = false;
      countIn(panel);
      if (!reduceMotion) {
        const h = panel.scrollHeight;
        panel.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }],
          { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    } else if (reduceMotion) {
      panel.hidden = true;
    } else {
      const h = panel.scrollHeight;
      const a = panel.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
        { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
      a.onfinish = () => { if (!proj.classList.contains("is-open")) panel.hidden = true; };
    }
  };
  projects.forEach((proj, i) => {
    const head = $(".proj-head", proj);
    const panel = $(".proj-panel", proj);
    const id = `proj-panel-${i + 1}`;
    panel.id = id;
    head.setAttribute("aria-controls", id);
    head.addEventListener("click", () => openProj(proj, !proj.classList.contains("is-open")));
  });

  // Hitung angka proyek pertama saat pertama terlihat
  const firstOpen = $(".proj.is-open .proj-panel");
  if (firstOpen && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { countIn(firstOpen); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(firstOpen);
  }

  /* ---------- Rack kompetensi menyala ---------- */
  const rack = $(".rack");
  if (rack) {
    const leds = $$(".ru-ports li", rack);
    let rackVisible = false;
    const io = new IntersectionObserver(([e]) => {
      rackVisible = e.isIntersecting;
      if (rackVisible && !rack.classList.contains("is-on")) {
        if (reduceMotion) { rack.classList.add("is-on"); return; }
        // Nyalakan satu per satu
        leds.forEach((li, i) => {
          li.style.setProperty("--d", i);
          setTimeout(() => li.classList.add("is-act"), i * 70);
          setTimeout(() => li.classList.remove("is-act"), i * 70 + 160);
        });
        setTimeout(() => rack.classList.add("is-on"), leds.length * 70);
      }
    }, { threshold: 0.3 });
    io.observe(rack);

    if (!reduceMotion) {
      setInterval(() => {
        if (!rackVisible || document.hidden || !rack.classList.contains("is-on")) return;
        const li = leds[Math.floor(Math.random() * leds.length)];
        li.classList.add("is-act");
        setTimeout(() => li.classList.remove("is-act"), 90 + Math.random() * 220);
      }, 260);
    }
  }

  /* ---------- Repositori GitHub ---------- */
  const repoList = $("#repos");
  if (repoList) {
    const df = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });
    const empty = msg => {
      repoList.innerHTML = "";
      const li = document.createElement("li");
      li.className = "repo-empty";
      li.textContent = msg;
      repoList.appendChild(li);
    };

    fetch("https://api.github.com/users/perdiruhiyat/repos?sort=pushed&per_page=20", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => {
        const repos = data
          .filter(r => !r.fork && r.name.toLowerCase() !== "perdiruhiyat.github.io")
          .slice(0, 6);
        if (!repos.length) { empty("Belum ada repositori publik."); return; }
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
          meta.textContent = [r.language, `diperbarui ${df.format(new Date(r.pushed_at))}`].filter(Boolean).join(", ");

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
      })
      .catch(() => empty("Repositori belum bisa dimuat sekarang. Buka langsung di GitHub lewat tautan di bawah."));
  }

  /* ---------- Tahun ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
