(() => {
  "use strict";
  const D = window.ADC;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem("adc:" + k);
        return v === null ? d : JSON.parse(v);
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("adc:" + k, JSON.stringify(v));
      } catch {}
    },
  };

  const STATES = { ahead: "Ganando", even: "Igualado", behind: "Perdiendo" };
  const S = {
    champ: store.get("champ", "jinx"),
    state: store.get("state", "even"),
    enemy: store.get("enemy", []),
    support: store.get("support", "unknown"),
    ourLane: store.get("ourLane", "peel"),
    theirLane: store.get("theirLane", "engage"),
    problem: store.get("problem", "none"),
    pen: store.get("pen", 0),
    go: store.get("go", []),
    checks: store.get("checks", {}),
  };
  if (!D.champions[S.champ]) S.champ = "jinx";

  const chip = (attrs, label, sub) =>
    `<button class="chip" ${attrs}>${label}${sub ? `<small>${sub}</small>` : ""}</button>`;

  /* ---------- Header: champion + state ---------- */
  function renderHeader() {
    $("#champSeg").innerHTML = Object.entries(D.champions)
      .map(([id, c]) => `<button data-champ="${id}" aria-pressed="${id === S.champ}">${c.name}</button>`)
      .join("");
    $$("#stateSeg button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.state === S.state));
  }
  $("#champSeg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-champ]");
    if (b) setChamp(b.dataset.champ);
  });
  $("#stateSeg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-state]");
    if (!b) return;
    S.state = b.dataset.state;
    store.set("state", S.state);
    renderHeader();
    renderChamp();
  });
  function setChamp(id) {
    S.champ = id;
    store.set("champ", id);
    renderHeader();
    renderChamp();
    renderBuild();
  }

  /* ---------- 1 · Champion selector ---------- */
  function renderChips() {
    $("#enemyChips").innerHTML = D.picks.enemy
      .map(([k, l]) => chip(`data-enemy="${k}" aria-pressed="${S.enemy.includes(k)}"`, l))
      .join("");
    $("#supportChips").innerHTML = D.picks.support
      .map(([k, l, s]) => chip(`data-support="${k}" aria-pressed="${S.support === k}"`, l, s))
      .join("");
  }
  function renderRanking() {
    const score = { ...D.baseScore };
    const notes = Object.fromEntries(Object.keys(score).map((id) => [id, []]));
    for (const r of D.rules) {
      const hit = (r.e && S.enemy.includes(r.e)) || (r.s && S.support === r.s);
      if (!hit) continue;
      score[r.c] += r.d;
      notes[r.c].push(r);
    }
    const ids = Object.keys(score).sort((a, b) => score[b] - score[a]);
    const max = Math.max(...Object.values(score), 1);
    $("#ranking").innerHTML = ids
      .map((id, i) => {
        const c = D.champions[id];
        const why = notes[id]
          .sort((a, b) => Math.abs(b.d) - Math.abs(a.d))
          .slice(0, 2)
          .map((r) => r.t)
          .join(" ");
        const pct = Math.max(8, Math.round((Math.max(score[id], 0) / max) * 100));
        return `<div class="rank ${i === 0 ? "top" : ""}">
          <div><b>${c.name}</b><div class="meter"><i style="width:${pct}%"></i></div></div>
          <div class="why">${why || c.role}</div>
          <button data-pick="${id}" aria-pressed="${id === S.champ}">${id === S.champ ? "Elegido" : "Elegir"}</button>
        </div>`;
      })
      .join("");
  }
  $("#enemyChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-enemy]");
    if (!b) return;
    const k = b.dataset.enemy;
    S.enemy = S.enemy.includes(k) ? S.enemy.filter((x) => x !== k) : [...S.enemy, k];
    store.set("enemy", S.enemy);
    renderChips();
    renderRanking();
  });
  $("#supportChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-support]");
    if (!b) return;
    S.support = b.dataset.support;
    store.set("support", S.support);
    renderChips();
    renderRanking();
  });
  $("#ranking").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pick]");
    if (b) {
      setChamp(b.dataset.pick);
      renderRanking();
    }
  });

  function renderChamp() {
    const c = D.champions[S.champ];
    const [title, text] = c.plans[S.state];
    $("#champCard").innerHTML = `
      <div class="champ-head">
        <h2>${c.name}</h2>
        <span class="tag">${c.role} · ${c.share} de tus partidas</span>
      </div>
      <p>${c.win}</p>
      <div class="plan">
        <span class="tag">${STATES[S.state]}</span>
        <h3>${title}</h3>
        <p>${text}</p>
      </div>
      <h3>Habilidades</h3>
      <dl class="defs">${c.abilities.map(([k, t]) => `<dt>${k}</dt><dd>${t}</dd>`).join("")}</dl>
      <h3>Supports</h3>
      <dl class="defs">${c.supports.map(([k, t]) => `<dt>${k}</dt><dd>${t}</dd>`).join("")}</dl>
      <div class="warn">
        <p><b>Tu error probable:</b> ${c.risk}</p>
        <p><b>Regla:</b> ${c.rule}</p>
        <p class="muted">${c.weak}</p>
        <p class="muted">${c.stats}</p>
      </div>`;
  }

  /* ---------- 2 · Lane ---------- */
  function renderLane() {
    const mk = (id, cur) =>
      D.laneTypes
        .map(([k, l, s]) => chip(`data-${id}="${k}" aria-pressed="${cur === k}"`, l, s))
        .join("");
    $("#ourLane").innerHTML = mk("our", S.ourLane);
    $("#theirLane").innerHTML = mk("their", S.theirLane);
    const [t, p] = D.lane[S.ourLane][S.theirLane];
    $("#laneResult").innerHTML = `<h3>${t}</h3><p>${p}</p>`;
  }
  $("#ourLane").addEventListener("click", (e) => {
    const b = e.target.closest("[data-our]");
    if (!b) return;
    S.ourLane = b.dataset.our;
    store.set("ourLane", S.ourLane);
    renderLane();
  });
  $("#theirLane").addEventListener("click", (e) => {
    const b = e.target.closest("[data-their]");
    if (!b) return;
    S.theirLane = b.dataset.their;
    store.set("theirLane", S.theirLane);
    renderLane();
  });

  /* ---------- 3 · Go to the fight? ---------- */
  const GO = [
    ["near", "Estoy cerca"],
    ["fav", "Ventaja numérica o de amenazas"],
    ["key", "Es decisiva (nexo, Nashor, alma)"],
    ["buy", "Tengo una compra pendiente"],
    ["blind", "Sin visión o con flancos abiertos"],
  ];
  function renderGo() {
    $("#goChips").innerHTML = GO.map(([k, l]) => chip(`data-go="${k}" aria-pressed="${S.go.includes(k)}"`, l)).join("");
    const g = (k) => S.go.includes(k);
    let t, p;
    if (g("key")) {
      [t, p] = ["Ve", "En una pelea decisiva no puedes exigir condiciones perfectas. Entra por el lado más seguro y pega al objetivo accesible."];
    } else if (g("near") && g("fav") && !g("blind")) {
      [t, p] = ["Ve", "Está cerca y es favorable: tu tendencia debe ser participar, no llegar tarde."];
    } else if (g("near") && g("fav")) {
      [t, p] = ["Ve con cuidado", "Es favorable, pero falta información. Entra por detrás de tu frontline."];
    } else if (g("buy") && !g("near")) {
      [t, p] = ["Compra primero", "Llegar con oro sin gastar pierde más daño que llegar 10 s tarde. Compra y vuelve."];
    } else if (!g("near")) {
      [t, p] = ["No vayas", "Si estás lejos y no es decisiva, recoge o empuja la oleada y prepara el siguiente objetivo."];
    } else {
      [t, p] = ["Espera ventana", "Estás cerca pero no es favorable. Mantén la posición y entra cuando el rival gaste amenazas."];
    }
    $("#goResult").innerHTML = `<h3>${t}</h3><p>${p}</p>`;
  }
  $("#goChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (!b) return;
    const k = b.dataset.go;
    S.go = S.go.includes(k) ? S.go.filter((x) => x !== k) : [...S.go, k];
    store.set("go", S.go);
    renderGo();
  });

  /* ---------- 5 · Build, problems, penetration, items ---------- */
  function renderBuild() {
    const c = D.champions[S.champ];
    const b = c.build;
    $("#buildFor").textContent = c.name;
    $("#buildCard").innerHTML = `
      <div class="build-row"><span class="k">Core</span><div class="core">${b.core
        .map((x) => `<span>${x}</span>`)
        .join("<i>→</i>")}</div></div>
      ${b.later.map(([k, t]) => `<div class="build-row"><span class="k">${k}</span><div>${t}</div></div>`).join("")}
      <div class="build-row"><span class="k">Inicio</span><div>${b.start}</div></div>
      <div class="build-row"><span class="k">Runas</span><div>${b.runes}</div></div>
      <div class="build-row"><span class="k">Hechizos</span><div>${b.summs}</div></div>
      <div class="build-row"><span class="k">Habilidades</span><div>${b.skill}</div></div>`;
  }
  function renderProblems() {
    $("#problemChips").innerHTML = D.problems
      .map((p) => chip(`data-problem="${p.k}" aria-pressed="${S.problem === p.k}"`, p.q))
      .join("");
    const p = D.problems.find((x) => x.k === S.problem) || D.problems[D.problems.length - 1];
    $("#problemResult").innerHTML = `<h3>${p.items.length ? p.items.join(" · ") : "Continúa tu core"}</h3><p>${p.t}</p>`;
    $("#examples").innerHTML = D.examples.map((x) => `<li>${x}</li>`).join("");
  }
  $("#problemChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-problem]");
    if (!b) return;
    S.problem = b.dataset.problem;
    store.set("problem", S.problem);
    renderProblems();
  });

  const PEN = [
    ["Ninguna", 0],
    ["Recordatorio letal 30 %", 30],
    ["Dominik 35 %", 35],
    ["Ambas (se multiplican)", 54.5],
  ];
  function renderPen() {
    $("#penChips").innerHTML = PEN.map(([l, v]) => chip(`data-pen="${v}" aria-pressed="${S.pen === v}"`, l)).join("");
    const a = +$("#armor").value;
    const p = S.pen / 100;
    const d0 = 10000 / (100 + a);
    const d1 = 10000 / (100 + a * (1 - p));
    $("#armorVal").textContent = a;
    $("#dmg0").textContent = d0.toFixed(0) + " %";
    $("#dmg1").textContent = d1.toFixed(0) + " %";
    $("#bar0").style.width = Math.min(d0, 100) + "%";
    $("#bar1").style.width = Math.min(d1, 100) + "%";
    $("#penText").textContent = p
      ? `Armadura efectiva: ${(a * (1 - p)).toFixed(0)}. Tu daño físico sube un ${((d1 / d0 - 1) * 100).toFixed(1)} % frente a este objetivo (100 % = daño sin armadura).`
      : "Elige una penetración para compararla.";
  }
  $("#penChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pen]");
    if (!b) return;
    S.pen = +b.dataset.pen;
    store.set("pen", S.pen);
    renderPen();
  });
  $("#armor").addEventListener("input", renderPen);

  function renderItems() {
    $("#itemTable").innerHTML =
      `<thead><tr><th>Objeto</th><th>Coste</th><th>Estadísticas</th><th>Cuándo</th></tr></thead><tbody>` +
      D.items
        .map(([en, es, g, st, when]) => `<tr><td>${es}<span class="sub">${en}</span></td><td>${g}</td><td>${st}</td><td>${when}</td></tr>`)
        .join("") +
      `</tbody>`;
  }

  /* ---------- 6 · Rules + checklist ---------- */
  function renderRules() {
    $("#rules20").innerHTML = D.rules20.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join("");
    const total = D.checklist.reduce((n, [, l]) => n + l.length, 0);
    $("#checkTotal").textContent = total;
    $("#checklist").innerHTML = D.checklist
      .map(
        ([g, list]) =>
          `<div class="group">${g}</div>` +
          list
            .map((t) => {
              const on = !!S.checks[t];
              return `<label class="check ${on ? "done" : ""}"><input type="checkbox" data-check="${t}" ${on ? "checked" : ""} /><span>${t}</span></label>`;
            })
            .join(""),
      )
      .join("");
    $("#checkCount").textContent = Object.values(S.checks).filter(Boolean).length;
  }
  $("#checklist").addEventListener("change", (e) => {
    const k = e.target.dataset.check;
    if (!k) return;
    S.checks[k] = e.target.checked;
    store.set("checks", S.checks);
    e.target.closest(".check").classList.toggle("done", e.target.checked);
    $("#checkCount").textContent = Object.values(S.checks).filter(Boolean).length;
  });
  $("#checkReset").addEventListener("click", () => {
    S.checks = {};
    store.set("checks", S.checks);
    renderRules();
  });

  /* ---------- 7 · Training ---------- */
  function renderCs() {
    const m = +$("#csMin").value;
    const c = +$("#csTotal").value;
    if (!(m > 0)) return;
    const r = c / m;
    $("#csRate").textContent = r.toFixed(2) + " CS/min";
    $("#csTargets").textContent = `A 7 CS/min: ${Math.round(m * 7)} CS · a 8 CS/min: ${Math.round(m * 8)} CS.`;
  }
  function renderLp() {
    const need = +$("#lpNeed").value;
    const wr = +$("#wr").value / 100;
    const w = +$("#lpWin").value;
    const l = +$("#lpLoss").value;
    $("#wrVal").textContent = Math.round(wr * 100);
    const ev = wr * w - (1 - wr) * l;
    if (ev <= 0) {
      $("#lpGames").textContent = "No sube";
      $("#lpText").textContent = `Con estas cifras pierdes ${Math.abs(ev).toFixed(1)} LP por partida de media.`;
      return;
    }
    $("#lpGames").textContent = "≈ " + Math.ceil(need / ev) + " partidas";
    $("#lpText").textContent = `Ganas ${ev >= 0 ? "+" : ""}${ev.toFixed(1)} LP por partida de media.`;
  }
  ["csMin", "csTotal"].forEach((id) => $("#" + id).addEventListener("input", renderCs));
  ["lpNeed", "wr", "lpWin", "lpLoss"].forEach((id) => $("#" + id).addEventListener("input", renderLp));

  function renderStatic() {
    $("#plan60").innerHTML = D.trainingPlan
      .map(([n, t, d]) => `<tr><td>${n}</td><td><b>${t}</b></td><td>${d}</td></tr>`)
      .join("");
    $("#deaths").innerHTML = D.deathTypes.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("");
    $("#links").innerHTML = D.links
      .map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`)
      .join("");
    $$(".patch").forEach((e) => (e.textContent = D.meta.patch));
    $("#reviewed").textContent = D.meta.reviewed;
    $("#nextPatch").textContent = "Próximo parche: " + D.meta.next;
  }

  /* ---------- Router, theme, keyboard ---------- */
  const IDS = $$(".view").map((v) => v.id);
  function route() {
    const id = IDS.includes(location.hash.slice(1)) ? location.hash.slice(1) : IDS[0];
    $$(".view").forEach((v) => (v.hidden = v.id !== id));
    $$("#nav a").forEach((a) => a.setAttribute("aria-current", a.hash === "#" + id ? "page" : "false"));
    store.set("view", id);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t.matches && t.matches("input, textarea, select")) return;
    const n = +e.key;
    if (n >= 1 && n <= IDS.length) location.hash = IDS[n - 1];
  });
  $("#themeBtn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    store.set("theme", next);
  });

  /* ---------- Init ---------- */
  renderHeader();
  renderChips();
  renderRanking();
  renderChamp();
  renderLane();
  renderGo();
  renderBuild();
  renderProblems();
  renderPen();
  renderItems();
  renderRules();
  renderCs();
  renderLp();
  renderStatic();
  if (!location.hash) {
    const v = store.get("view", IDS[0]);
    if (IDS.includes(v)) history.replaceState(null, "", "#" + v);
  }
  route();
})();
