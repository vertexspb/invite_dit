(function () {
  "use strict";

  var C = window.NY_CONFIG || {};
  var GOOGLE = C.mode === "google";
  var API = GOOGLE ? String(C.googleUrl || "")
    : C.mode === "proxy" ? String(C.proxyUrl || "").replace(/\/+$/, "") + "/results"
    : "api/results"; // режим server.py
  var STORE = "vertex-ny-admin";
  var LABEL = { yes: "✅ Приду", maybe: "🤔 Думает", no: "❌ Не сможет" };
  var CSV_LABEL = { yes: "Приду", maybe: "Пока не знаю", no: "Не смогу" };

  var $ = function (id) { return document.getElementById(id); };
  var state = { key: "", rows: [], filter: "all", q: "", history: false, timer: null };

  // гирлянда — как на главной
  (function () {
    var g = document.querySelector(".garland"); if (!g) return;
    var colors = ["var(--red)", "var(--gold)", "var(--brand-hi)", "var(--snow)"];
    for (var i = 0, n = Math.max(10, Math.round(innerWidth / 70)); i < n; i++) {
      var b = document.createElement("i");
      b.style.setProperty("--c", colors[i % 4]); b.style.setProperty("--d", (i % 4) * 0.4 + "s");
      g.appendChild(b);
    }
  })();

  // ---------- вход ----------
  try {
    var qa = new URLSearchParams(location.search).get("a");
    if (qa) { localStorage.setItem(STORE, qa); history.replaceState(null, "", location.pathname); }
    state.key = localStorage.getItem(STORE) || sessionStorage.getItem(STORE) || "";
  } catch (e) {}

  $("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var k = $("admin-key").value.trim();
    if (!k) return;
    state.key = k;
    load(true).then(function (ok) {
      if (!ok) return;
      try {
        if ($("remember").checked) localStorage.setItem(STORE, k); else sessionStorage.setItem(STORE, k);
      } catch (e2) {}
    });
  });

  $("logout-btn").addEventListener("click", function () {
    try { localStorage.removeItem(STORE); sessionStorage.removeItem(STORE); } catch (e) {}
    state.key = ""; state.rows = [];
    clearInterval(state.timer);
    $("app").hidden = true; $("login").hidden = false; $("admin-key").value = "";
  });

  // ---------- загрузка ----------
  function api(method, path) {
    if (GOOGLE) {
      var req = method === "GET"
        ? fetch(API + "?action=results&admin=" + encodeURIComponent(state.key), { cache: "no-store", redirect: "follow" })
        : fetch(API, { method: "POST", redirect: "follow",
            body: JSON.stringify({ action: "delete", admin: state.key, id: decodeURIComponent(String(path).slice(1)) }) });
      return req.then(function (r) { return r.json(); }).then(function (j) {
        if (!j.ok) { var e = new Error(j.error || "ошибка"); e.status = j.code || 500; throw e; }
        return j;
      });
    }
    return fetch(API + (path || ""), {
      method: method,
      headers: { Authorization: "Bearer " + state.key },
      cache: "no-store"
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || !j.ok) { var e = new Error(j.error || "HTTP " + r.status); e.status = r.status; throw e; }
        return j;
      });
    });
  }

  function load(fromLogin) {
    if (!API || API === "/results" || /ВАШ/.test(API)) { showLoginError("В config.js не указан адрес (" + (GOOGLE ? "googleUrl" : "proxyUrl") + ")"); return Promise.resolve(false); }
    return api("GET").then(function (j) {
      state.rows = j.rows || [];
      $("login").hidden = true; $("app").hidden = false; $("app-error").hidden = true;
      $("updated").textContent = "обновлено " + new Date().toLocaleTimeString("ru-RU");
      render();
      if (!state.timer) state.timer = setInterval(function () { if (!document.hidden) load(); }, 30000);
      return true;
    }).catch(function (e) {
      if (e.status === 401) {
        try { localStorage.removeItem(STORE); sessionStorage.removeItem(STORE); } catch (e2) {}
        clearInterval(state.timer); state.timer = null;
        $("app").hidden = true; $("login").hidden = false;
        showLoginError(fromLogin ? "Неверный пароль" : "Пароль больше не подходит — войди заново");
      } else if (!$("app").hidden) {
        $("app-error").textContent = "Не удалось обновить: " + e.message;
        $("app-error").hidden = false;
      } else {
        showLoginError("Ошибка: " + e.message);
      }
      return false;
    });
  }
  function showLoginError(t) { $("login-error").textContent = t; }

  $("refresh-btn").addEventListener("click", function () { load(); });

  // ---------- данные ----------
  function personKey(n) { return String(n).toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim(); }

  function latestMap(rows) {
    var m = {}, count = {}, pretty = {};
    rows.forEach(function (r) {
      var k = personKey(r.name); m[k] = r; count[k] = (count[k] || 0) + 1;
      if (!pretty[k] || /[А-ЯЁA-Z]/.test(r.name)) pretty[k] = r.name; // красивое написание (с заглавными)
    });
    // последний ответ, но имя — в аккуратном написании
    Object.keys(m).forEach(function (k) { if (m[k].name !== pretty[k]) m[k] = Object.assign({}, m[k], { name: pretty[k], _orig: m[k] }); });
    return { latest: m, count: count };
  }

  function render() {
    var rows = state.rows;
    var lm = latestMap(rows);
    var people = Object.keys(lm.latest).map(function (k) { return lm.latest[k]; });

    var s = { yes: 0, maybe: 0, no: 0 };
    people.forEach(function (r) { s[r.attend]++; });
    $("k-yes").textContent = s.yes; $("k-maybe").textContent = s.maybe; $("k-no").textContent = s.no;
    $("k-people").textContent = people.length;
    $("k-subs").textContent = rows.length !== people.length ? "отправок: " + rows.length : "";
    var tot = people.length || 1;
    $("bar-yes").style.width = (s.yes / tot * 100) + "%";
    $("bar-maybe").style.width = (s.maybe / tot * 100) + "%";
    $("bar-no").style.width = (s.no / tot * 100) + "%";

    // таблица
    var list = (state.history ? rows.slice() : people).sort(function (a, b) { return b.ts - a.ts; });
    var q = personKey(state.q);
    list = list.filter(function (r) {
      if (state.filter !== "all" && r.attend !== state.filter) return false;
      if (!q) return true;
      return personKey([r.name, r.dept, r.comment].join(" ")).indexOf(q) !== -1;
    });

    var tb = $("rows");
    tb.textContent = "";
    list.forEach(function (r) {
      var k = personKey(r.name);
      var cur = lm.latest[k];
      var isOld = state.history && cur !== r && cur._orig !== r;
      var tr = document.createElement("tr");
      if (isOld) tr.className = "is-old";

      td(tr, r.time, "t-time");
      var n = td(tr, r.name, "t-name");
      if (isOld) tag(n, "старый", "tag-old");
      else if (lm.count[k] > 1) tag(n, "менял ×" + lm.count[k], "tag-changed");
      td(tr, r.dept || "", "", "Отдел: ");
      var a = td(tr, "", "");
      var b = document.createElement("span");
      b.className = "badge badge-" + r.attend; b.textContent = LABEL[r.attend] || r.attend;
      a.appendChild(b);
      td(tr, r.comment || "", "t-comment", "💬 ");
      var d = td(tr, "", "t-del");
      var del = document.createElement("button");
      del.type = "button"; del.className = "del"; del.title = "Удалить ответ"; del.textContent = "🗑";
      del.addEventListener("click", function () { remove(r); });
      d.appendChild(del);
      tb.appendChild(tr);
    });
    $("empty").hidden = list.length > 0;
    $("empty").textContent = rows.length
      ? "Ничего не найдено по фильтру."
      : "Пока пусто. Ответы появятся здесь после отправки (иногда с задержкой до минуты).";

  }

  // ячейка: всегда через textContent — данные от пользователей не исполняются как HTML
  function td(tr, text, cls, label) {
    var c = document.createElement("td");
    if (cls) c.className = cls;
    if (label && text) c.setAttribute("data-l", label);
    c.textContent = text;
    tr.appendChild(c);
    return c;
  }
  function tag(el, text, cls) {
    var t = document.createElement("span"); t.className = cls; t.textContent = text; el.appendChild(t);
  }

  function remove(r) {
    if (!confirm("Удалить ответ «" + r.name + "» от " + r.time + "?\nЭто нельзя отменить.")) return;
    api("DELETE", "/" + encodeURIComponent(r.id)).then(function () {
      state.rows = state.rows.filter(function (x) { return x.id !== r.id; });
      render();
    }).catch(function (e) { alert("Не удалось удалить: " + e.message); });
  }

  // ---------- фильтры ----------
  document.querySelectorAll(".chip").forEach(function (ch) {
    ch.addEventListener("click", function () {
      document.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("is-on"); });
      ch.classList.add("is-on"); state.filter = ch.getAttribute("data-f"); render();
    });
  });
  $("search").addEventListener("input", function (e) { state.q = e.target.value; render(); });
  $("history").addEventListener("change", function (e) { state.history = e.target.checked; render(); });

  // ---------- выгрузка в Excel ----------
  $("csv-btn").addEventListener("click", function () {
    var lm = latestMap(state.rows);
    var src = state.history ? state.rows : Object.keys(lm.latest).map(function (k) { return lm.latest[k]; });
    var head = ["Время", "Фамилия и имя", "Отдел", "Ответ", "Комментарий"];
    var lines = [head].concat(src.sort(function (a, b) { return a.ts - b.ts; }).map(function (r) {
      return [r.time, r.name, r.dept, CSV_LABEL[r.attend], r.comment];
    })).map(function (cols) {
      return cols.map(function (v) {
        v = String(v == null ? "" : v);
        if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;        // защита от формул в Excel
        return '"' + v.replace(/"/g, '""') + '"';
      }).join(";");
    });
    var blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ny-dit-otvety-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  // старт
  if (state.key) load(); else $("login").hidden = false;
})();
