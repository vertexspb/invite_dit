(function () {
  "use strict";

  // ===== Настройки =====
  // основные настройки — в config.js
  var C = window.NY_CONFIG || {};
  var CONFIG = {
    eventStart: C.eventStart || "2026-12-25T14:00:00+03:00",
    mode: C.mode || "server",
    apiUrl: (C.mode === "proxy" ? C.proxyUrl : C.mode === "google" ? C.googleUrl : C.apiUrl) || "api/rsvp",
    webhook: C.mattermostWebhook || "",
    channel: C.mattermostChannel || "",
    dmLink: C.organizerChatLink || C.mattermostDmLink || "",
    organizer: C.organizerName || "организатору"
  };

  // ключ из ссылки в письме (?k=...) — запоминаем и убираем из адресной строки
  var ACCESS_KEY = "";
  try {
    var qk = new URLSearchParams(location.search).get("k");
    if (qk) {
      localStorage.setItem("vertex-ny-key", qk);
      history.replaceState(null, "", location.pathname + location.hash);
    }
    ACCESS_KEY = qk || localStorage.getItem("vertex-ny-key") || "";
  } catch (e) {}

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ===== Гирлянда =====
  (function garland() {
    var g = document.querySelector(".garland");
    if (!g) return;
    var colors = ["var(--red)", "var(--gold)", "var(--brand-hi)", "var(--snow)"];
    var n = Math.max(10, Math.round(window.innerWidth / 70));
    for (var i = 0; i < n; i++) {
      var b = document.createElement("i");
      b.style.setProperty("--c", colors[i % colors.length]);
      b.style.setProperty("--d", (i % 4) * 0.4 + "s");
      g.appendChild(b);
    }
  })();

  // ===== Снег из снежинок и битов =====
  (function snow() {
    if (reduceMotion) return;
    var c = document.getElementById("snow");
    if (!c || !c.getContext) return;
    var ctx = c.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H, flakes = [];
    var glyphs = ["❄", "❅", "❆", "·", "•", "•", "0", "1"];
    var BRAND_RGB = (getComputedStyle(document.documentElement).getPropertyValue("--brand-rgb") || "31,160,85").replace(/\s/g, "");

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var target = Math.round(Math.min(110, W * H / 14000));
      while (flakes.length < target) flakes.push(make(true));
      flakes.length = target;
    }
    function make(anyY) {
      var g = glyphs[Math.floor(Math.random() * glyphs.length)];
      var isBit = g === "0" || g === "1";
      return {
        x: Math.random() * W,
        y: anyY ? Math.random() * H : -20,
        s: isBit ? 9 + Math.random() * 4 : 8 + Math.random() * 12,
        v: 0.3 + Math.random() * 0.9,
        w: Math.random() * Math.PI * 2,
        a: 0.25 + Math.random() * 0.55,
        g: g,
        col: isBit ? BRAND_RGB : "244,248,255"
      };
    }
    var running = true;
    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v; f.w += 0.01; f.x += Math.sin(f.w) * 0.35;
        if (f.y > H + 20) flakes[i] = f = make(false);
        ctx.font = f.s + "px " + (f.col === BRAND_RGB ? "Consolas, monospace" : "sans-serif");
        ctx.fillStyle = "rgba(" + f.col + "," + f.a + ")";
        ctx.fillText(f.g, f.x, f.y);
      }
      requestAnimationFrame(tick);
    }
    document.addEventListener("visibilitychange", function () {
      var was = running; running = !document.hidden;
      if (running && !was) requestAnimationFrame(tick);
    });
    window.addEventListener("resize", resize);
    resize(); tick();
  })();

  // ===== Терминал =====
  (function terminal() {
    var el = document.getElementById("term");
    if (!el) return;
    var lines = [
      [["t-prompt", "dit@vertex.spb.ru:~$ "], ["", "sudo ./celebrate --year 2027"]],
      [["t-dim", "→ наряжаем ёлку... 🎄 гирлянда подключена"]],
      [["t-dim", "→ загрузка праздничного настроения... 100%"]],
      [["t-ok", "[ OK ] "], ["", "Дата:   25.12.2026, пятница"]],
      [["t-ok", "[ OK ] "], ["", "Старт:  14:00"]],
      [["t-warn", "[WARN] "], ["", "Дресс-код: НОВОГОДНИЙ КОСТЮМ"]],
      [["t-ok", "[ OK ] "], ["", "Лотерея: беспроигрышная 🎁"]],
      [["t-info", "🎅 "], ["", "Ждём каждого. Ctrl+C не принимается."]]
    ];
    function span(cls, text) {
      var s = document.createElement("span");
      if (cls) s.className = cls;
      s.textContent = text;
      return s;
    }
    var caret = span("caret", "");
    if (reduceMotion) {
      lines.forEach(function (ln) {
        ln.forEach(function (p) { el.appendChild(span(p[0], p[1])); });
        el.appendChild(document.createTextNode("\n"));
      });
      el.appendChild(caret);
      return;
    }
    var li = 0, pi = 0, ci = 0, cur = null;
    el.appendChild(caret);
    function step() {
      if (li >= lines.length) return;
      var part = lines[li][pi];
      if (!cur) { cur = span(part[0], ""); el.insertBefore(cur, caret); }
      var isCommand = li === 0 && pi === 1;
      if (isCommand) {
        cur.textContent += part[1].charAt(ci++);
        if (ci < part[1].length) return setTimeout(step, 45 + Math.random() * 50);
      } else {
        cur.textContent = part[1]; ci = part[1].length;
      }
      cur = null; ci = 0; pi++;
      if (pi >= lines[li].length) {
        el.insertBefore(document.createTextNode("\n"), caret);
        li++; pi = 0;
        return setTimeout(step, li === 1 ? 350 : 260);
      }
      setTimeout(step, 20);
    }
    setTimeout(step, 500);
  })();

  // ===== Обратный отсчёт =====
  (function countdown() {
    var target = new Date(CONFIG.eventStart).getTime();
    var box = document.getElementById("countdown");
    var d = document.getElementById("cd-d"), h = document.getElementById("cd-h"),
        m = document.getElementById("cd-m"), s = document.getElementById("cd-s");
    if (!box) return;
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function upd() {
      var diff = target - Date.now();
      if (diff <= 0) {
        box.classList.add("is-live");
        d.textContent = "🎉"; h.textContent = "ON"; m.textContent = "AIR"; s.textContent = "!";
        return;
      }
      var t = Math.floor(diff / 1000);
      d.textContent = Math.floor(t / 86400);
      h.textContent = pad(Math.floor(t % 86400 / 3600));
      m.textContent = pad(Math.floor(t % 3600 / 60));
      s.textContent = pad(t % 60);
      setTimeout(upd, 1000 - (Date.now() % 1000));
    }
    upd();
  })();

  // ===== Форма RSVP =====
  (function rsvp() {
    var form = document.getElementById("rsvp-form");
    if (!form) return;
    var err = document.getElementById("form-error");
    var btn = document.getElementById("submit-btn");
    var done = document.getElementById("done");
    var KEY = "vertex-ny-2027-rsvp";
    function F(n) { return form.elements.namedItem(n); }

    // подставляем ранее введённое (если человек меняет ответ)
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) {
        ["name"].forEach(function (k) {
          if (saved[k] && F(k)) F(k).value = saved[k];
        });
        if (saved.attend) {
          var r = form.querySelector('input[name="attend"][value="' + saved.attend + '"]');
          if (r) r.checked = true;
        }
      }
    } catch (e) { /* localStorage может быть недоступен */ }


    function clearInvalid() {
      form.querySelectorAll(".invalid").forEach(function (x) { x.classList.remove("invalid"); });
      err.textContent = "";
    }
    form.addEventListener("input", function (e) { e.target.classList.remove("invalid"); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearInvalid();
      var data = {
        name: F("name").value.trim().replace(/\s+/g, " "),
        attend: (form.querySelector('input[name="attend"]:checked') || {}).value || "",
        website: F("website").value,
        key: ACCESS_KEY
      };

      if (data.name.length < 2) {
        F("name").classList.add("invalid");
        F("name").focus();
        err.textContent = "Укажи, пожалуйста, фамилию и имя.";
        return;
      }
      if (!data.attend) {
        form.querySelector(".seg").classList.add("invalid");
        err.textContent = "Выбери вариант: приду / не знаю / не смогу.";
        return;
      }

      btn.disabled = true;
      btn.firstElementChild.textContent = "pushing...";

      var ctrl = "AbortController" in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);

      var sending = ((CONFIG.mode === "proxy" || CONFIG.mode === "google") && /ВАШ|^\s*$/.test(CONFIG.apiUrl || ""))
        ? Promise.reject(new Error("в config.js не указан адрес " + (CONFIG.mode === "google" ? "скрипта (googleUrl)" : "воркера (proxyUrl)")))
        : CONFIG.mode === "google"
        ? fetch(CONFIG.apiUrl, {           // text/plain — «простой» запрос, Google его принимает без CORS-проверки
            method: "POST", body: JSON.stringify(data), redirect: "follow",
            signal: ctrl ? ctrl.signal : undefined
          }).then(function (res) {
            return res.json().catch(function () { throw new Error("скрипт Google ответил не JSON — проверь доступ «Все»"); });
          }).then(function (j) {
            if (j.code === 403) { var g403 = new Error("no-key"); g403.code = 403; throw g403; }
            if (!j.ok) throw new Error(j.error || "ошибка скрипта");
            return j;
          })
        : CONFIG.mode === "direct"
        ? sendDirect(data, ctrl)
        : fetch(CONFIG.apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
            signal: ctrl ? ctrl.signal : undefined
          }).then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (j) {
              if (res.status === 403) {
                var e403 = new Error("no-key"); e403.code = 403; throw e403;
              }
              if (!res.ok || !j.ok) throw new Error(j.error || ("HTTP " + res.status));
              return j;
            });
          });

      sending
        .then(function (j) {
          try {
            delete data.website; delete data.key;
            localStorage.setItem(KEY, JSON.stringify(data));
          } catch (e2) {}
          showDone(data, j);
        })
        .catch(function (ex) {
          if (!(ex && ex.code === 403)) showFallback(data);
          err.textContent = (ex && ex.code === 403)
            ? "Открой эту страницу по кнопке из письма-приглашения: в ссылке твой ключ доступа."
            : (ex && ex.name === "AbortError")
            ? "Не дождались ответа. Отправь вручную — ниже готовое сообщение."
            : "Автоматически не отправилось (" + (ex && ex.message ? ex.message : "ошибка сети") + "). Отправь вручную — ниже готовое сообщение.";
        })
        .then(function () {
          clearTimeout(timer);
          btn.disabled = false;
          btn.firstElementChild.textContent = "git push --rsvp";
        });
    });

    // ---- прямая отправка из браузера во вебхук Mattermost (режим без своего сервера) ----
    var LABEL = { yes: "✅ Приду", maybe: "🤔 Пока не знаю", no: "❌ Не смогу" };
    function md(v) {
      return v ? String(v).replace(/([\\`*_~|#\[\]()<>!])/g, "\\$1").replace(/@/g, "@\u200b") : "—";
    }
    function buildMessage(d) {
      var rows = [
        "#### 🎄 Новый ответ на приглашение · НГ-корпоратив ДИТ",
        "| | |", "|:--|:--|",
        "| **Кто** | " + md(d.name) + " |",
        "| **Ответ** | " + LABEL[d.attend] + " |"
      ];
      return rows.join("\n");
    }
    function plainMessage(d) {
      return "🎄 НГ-корпоратив ДИТ\n" + d.name + ": " + LABEL[d.attend];
    }
    function sendDirect(d, ctrl) {
      if (d.website) return Promise.resolve({});               // бот — молча «успех»
      if (!CONFIG.webhook || CONFIG.webhook.indexOf("ВСТАВЬ") !== -1) return Promise.reject(new Error("вебхук не настроен"));
      if (location.protocol === "https:" && CONFIG.webhook.indexOf("http:") === 0)
        return Promise.reject(new Error("Mattermost работает по http, а страница по https"));
      var payload = { text: buildMessage(d), username: "НГ-бот ДИТ", icon_emoji: "christmas_tree" };
      if (CONFIG.channel) payload.channel = CONFIG.channel;
      // form-urlencoded + no-cors: «простой» запрос, Mattermost его принимает, CORS не мешает
      return fetch(CONFIG.webhook, {
        method: "POST", mode: "no-cors", credentials: "omit",
        body: new URLSearchParams({ payload: JSON.stringify(payload) }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function () { return {}; }, function () {
        throw new Error("нет связи с Mattermost — проверь интернет или блокировщик рекламы");
      });
    }

    // ---- запасной путь: готовый текст + кнопка «написать в Mattermost» ----
    function showFallback(d) {
      var box = document.getElementById("fallback");
      if (!box) return;
      document.getElementById("fallback-text").textContent = plainMessage(d);
      var dm = document.getElementById("fallback-dm");
      if (CONFIG.dmLink && !/КОМАНДА|ЛОГИН|ВАШ/.test(CONFIG.dmLink)) { dm.href = CONFIG.dmLink; dm.hidden = false; } else { dm.hidden = true; }
      box.hidden = false;
    }
    var copyBtn = document.getElementById("fallback-copy");
    if (copyBtn) copyBtn.addEventListener("click", function () {
      var t = document.getElementById("fallback-text").textContent;
      var ok = function () { copyBtn.textContent = "Скопировано ✓"; setTimeout(function () { copyBtn.textContent = "Скопировать текст"; }, 2000); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, selectText);
      else selectText();
      function selectText() {
        var r = document.createRange(); r.selectNodeContents(document.getElementById("fallback-text"));
        var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        try { document.execCommand("copy"); ok(); } catch (e) {}
      }
    });

    function showDone(data, j) {
      var fb = document.getElementById("fallback"); if (fb) fb.hidden = true;
      var texts = {
        yes: ["Ура, ждём тебя! 🎉", "Не забудь костюм — он же билет в беспроигрышную лотерею."],
        maybe: ["Принято, держим место 🤞", "Как определишься — зайди сюда ещё раз и обнови ответ."],
        no: ["Жаль, будем скучать ❄", "Если планы поменяются — просто отправь ответ заново."]
      };
      document.getElementById("done-title").textContent = texts[data.attend][0];
      document.getElementById("done-text").textContent = texts[data.attend][1];
      document.getElementById("done-log").textContent =
        "$ git push --rsvp\n" +
        "Enumerating guests: done.\n" +
        "To git@vertex.spb.ru:dit/new-year-2027.git\n" +
        " * [new answer]  " + data.attend + " -> " + CONFIG.organizer + (j && /^\d+$/.test(String(j.id)) ? "  (#" + j.id + ")" : "");
      form.hidden = true;
      done.hidden = false;
      done.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      if (data.attend === "yes") confetti();
    }

    document.getElementById("again-btn").addEventListener("click", function () {
      done.hidden = true; form.hidden = false;
      F("name").focus();
    });
  })();

  // ===== Конфетти =====
  function confetti() {
    if (reduceMotion) return;
    var c = document.createElement("canvas");
    c.className = "confetti";
    c.setAttribute("aria-hidden", "true");
    c.style.position = "fixed"; c.style.inset = "0"; c.style.pointerEvents = "none"; c.style.zIndex = "50";
    document.body.appendChild(c);
    var ctx = c.getContext("2d");
    var W = c.width = window.innerWidth, H = c.height = window.innerHeight;
    var colors = ["#e5484d", "#f5c04a", "#43d17f", "#1fa055", "#f4f8ff"];
    var ps = [];
    for (var i = 0; i < 160; i++) {
      ps.push({
        x: W / 2, y: H * 0.55,
        vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 4,
        r: Math.random() * 6 + 3, c: colors[i % colors.length],
        t: Math.random() * Math.PI, vt: (Math.random() - 0.5) * 0.3
      });
    }
    var start = performance.now();
    (function frame(now) {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(function (p) {
        p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.t += p.vt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t);
        ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        ctx.restore();
      });
      if (now - start < 3500) requestAnimationFrame(frame); else c.remove();
    })(start);
  }
})();

/* ---------- пошаговый режим: 1 Когда → 2 Дресс-код → 3 Лотерея → 4 Ответ ---------- */
(function () {
  var steps = [].slice.call(document.querySelectorAll(".step"));
  var nav = document.getElementById("steps"), bar = document.getElementById("step-nav");
  if (steps.length < 2 || !nav || !bar) return;
  // если загрузился старый styles.css без стилей шагов — остаёмся в обычном режиме (длинная страница)
  var probe = document.createElement("div"); probe.className = "steps"; probe.style.position = "absolute";
  document.body.appendChild(probe);
  var cssOk = getComputedStyle(probe).display === "none"; probe.remove();
  if (!cssOk) return;
  var dots = [].slice.call(nav.querySelectorAll("[data-go]"));
  var prev = document.getElementById("step-prev"), next = document.getElementById("step-next");
  var count = document.getElementById("step-count"), fill = document.getElementById("steps-fill");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SEEN = "vertex-ny-steps-seen";
  var cur = -1, maxSeen = 0;

  // кто уже отвечал или всё просмотрел — может сразу прыгать по шагам
  try {
    if (localStorage.getItem("vertex-ny-2027-rsvp")) maxSeen = steps.length - 1;
    maxSeen = Math.max(maxSeen, Number(localStorage.getItem(SEEN)) || 0);
  } catch (e) {}

  document.documentElement.classList.add("has-steps");
  nav.hidden = false; bar.hidden = false;
  document.body.appendChild(bar); // поверх сугробов и подвала (вне слоя main)

  function go(i, fromUser) {
    i = Math.max(0, Math.min(steps.length - 1, i));
    if (i === cur) return;
    var back = i < cur;
    steps.forEach(function (s, k) {
      s.classList.toggle("is-active", k === i);
      s.classList.toggle("is-back", k === i && back);
    });
    cur = i;
    if (i > maxSeen) { maxSeen = i; try { localStorage.setItem(SEEN, String(maxSeen)); } catch (e) {} }
    dots.forEach(function (d, k) {
      d.disabled = k > maxSeen;
      d.classList.toggle("is-done", k !== i && k <= maxSeen && k < steps.length - 1);
      if (k === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
    });
    fill.style.width = ((i + 1) / steps.length * 100) + "%";
    count.textContent = (i + 1) + " / " + steps.length;
    prev.hidden = i === 0;
    var last = i === steps.length - 1;
    next.style.display = last ? "none" : "";
    if (!last) next.textContent = (steps[i].getAttribute("data-next") || "Далее") + " →";
    if (fromUser) {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      if (last) setTimeout(function () { var n = document.getElementById("f-name"); if (n && !n.value && matchMedia("(min-width: 700px)").matches) n.focus({ preventScroll: true }); }, 450);
    }
  }

  next.addEventListener("click", function () { go(cur + 1, true); });
  prev.addEventListener("click", function () { go(cur - 1, true); });
  dots.forEach(function (d, k) { d.addEventListener("click", function () { if (k <= maxSeen) go(k, true); }); });

  // клавиши ← →
  document.addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "")) return;
    if (e.key === "ArrowRight" && cur < steps.length - 1) go(cur + 1, true);
    if (e.key === "ArrowLeft" && cur > 0) go(cur - 1, true);
  });

  // свайп влево/вправо на телефоне
  var sx = null, sy = 0;
  document.addEventListener("touchstart", function (e) {
    var t = e.target;
    if (t.closest && t.closest("input, textarea, .term-body, .fallback")) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    if (dx < 0 && cur < steps.length - 1) go(cur + 1, true);
    if (dx > 0 && cur > 0) go(cur - 1, true);
  }, { passive: true });

  // кто уже отвечал — сразу к форме (там подставлен прошлый ответ); остальные — с начала
  var answered = false;
  try { answered = !!localStorage.getItem("vertex-ny-2027-rsvp"); } catch (e) {}
  go(answered ? steps.length - 1 : 0, false);
})();
