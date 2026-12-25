/* Ignarion • recipe definitions, inventory transactions and touch controls */
(() => {
  "use strict";
  const recipes = {
    health: {
      title: "Зілля відновлення",
      id: "restoration_training_potion",
      items: ["dew", "flower", "essence"],
      range: [60, 80],
      turns: 3,
      dir: 1,
      colors: ["#89afab", "#82bbee", "#be92ee", "#77d3ae", "#ffd574"],
    },
    magic: {
      title: "Зілля магічної енергії",
      id: "magic_energy_potion",
      items: ["flower", "dew", "mist"],
      range: [80, 100],
      turns: 4,
      dir: -1,
      colors: ["#89afab", "#c58fe5", "#76dcee", "#9584da", "#739afa"],
      phases: [
        [40, 55, 5, 20],
        [60, 75, 20, 40],
        [80, 100, 40, 65],
      ],
    },
  };
  const kinds = {
    dew: ["crystal-dew", 200, 285, 240, 0, 6],
    flower: ["moon-flower", 320, 335, 1060, 25, 48],
    essence: ["light-essence", 240, 270, 440, 4, 0],
    mist: ["mist-crystal", 170, 380, 550, 2, -28],
  };
  const tau = Math.PI * 2,
    clamp = (x) => Math.min(1, Math.max(0, x)),
    id = (k) => "training_" + k;
  const item = (k) => window.IGNARION_INGREDIENTS[id(k)];
  const initial = (key) => ({
    key,
    step: 0,
    rounds: 0,
    partial: 0,
    mid: 0,
    rest: 0,
    elapsed: 0,
    temp: 20,
    heat: 0,
    quality: 100,
    done: false,
  });
  const styleURL = "./brewing.css?v=09110";
  function soundBank() {
    let ac,
      master,
      noise,
      enabled = player.brewSound !== false;
    function unlock() {
      if (!enabled) return;
      try {
        if (!ac) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return;
          ac = new Context();
          master = ac.createGain();
          master.gain.value = (settings.sound ?? 80) / 100;
          master.connect(ac.destination);
          noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
          const data = noise.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        }
        if (ac.state === "suspended") ac.resume().catch(() => {});
      } catch {}
    }
    function play(freq, end, duration, volume, delay = 0, hiss = false) {
      if (!enabled || !ac || !master || ac.state !== "running") return;
      const t = ac.currentTime + delay,
        g = ac.createGain(),
        o = hiss ? ac.createBufferSource() : ac.createOscillator();
      let src = o;
      if (hiss) {
        o.buffer = noise;
        src = ac.createBiquadFilter();
        src.type = "bandpass";
        o.connect(src);
      }
      src.frequency.setValueAtTime(freq, t);
      src.frequency.exponentialRampToValueAtTime(end, t + duration);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(volume, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      src.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + duration + 0.01);
    }
    return {
      unlock,
      get on() {
        return enabled;
      },
      toggle() {
        enabled = !enabled;
        player.brewSound = enabled;
        if (enabled) unlock();
        else ac?.suspend().catch(() => {});
        saveGame();
      },
      drop() {
        play(480, 165, 0.16, 0.063);
        play(1600, 370, 0.28, 0.09, 0.015, true);
        play(420, 820, 0.16, 0.024, 0.1);
        play(800, 320, 0.49, 0.032, 0.18, true);
      },
      stir() {
        play(780, 330, 0.3, 0.042, 0, true);
      },
      heat(h) {
        if (Math.random() < h * 0.53) play(270, 540, 0.14, 0.017 * h);
        if (Math.random() < h * 0.38) play(3200, 670, 0.06, 0.021, 0, true);
        if (h > 0.24) play(480, 280, 0.46, 0.022 * h, 0, true);
      },
      pour() {
        for (let i = 0; i < 8; i++)
          play(380 + 30 * i, 740 + i * 34, 0.18, 0.019, i * 0.082);
        play(1650, 630, 0.8, 0.046, 0, true);
      },
      success() {
        play(210, 82, 0.095, 0.07);
        [440, 554, 659].forEach((n, i) =>
          play(n, n, 0.52, 0.028, i * 0.11 + 0.08),
        );
      },
      close() {
        ac?.close().catch(() => {});
      },
    };
  }
  window.openIgnarionBrew = function (host, onExit) {
    const root = host.attachShadow({ mode: "open" }),
      audio = soundBank(),
      abort = new AbortController();
    const stored = player.brewSession;
    let s =
      stored && Object.hasOwn(recipes, stored.key) && !stored.claimed
        ? { ...stored }
        : initial("health");
    s.sectors ??= 0;
    let r = recipes[s.key],
      paused = false,
      ready = false,
      closed = false,
      drag = null,
      stir = null,
      wrong = 0,
      busy = false,
      claimed = false,
      epoch = 0;
    let message = "",
      until = 0,
      last = performance.now(),
      lastSave = 0,
      lastPenalty = -2000,
      lastSound = -400,
      lastStir = -300;
    const count = (k) =>
      player.inventory.reduce(
        (n, e) => n + (e.id === id(k) ? e.quantity : 0),
        0,
      );
    function give(name, quality) {
      const found = player.inventory.find(
        (e) => e.id === name && e.quality === quality,
      );
      if (found) found.quantity++;
      else
        player.inventory.push({
          id: name,
          quantity: 1,
          ...(quality === undefined ? {} : { quality }),
        });
    }
    function use(k) {
      const idx = player.inventory.findIndex(
        (e) => e.id === id(k) && e.quantity > 0,
      );
      if (idx < 0) return false;
      if (!--player.inventory[idx].quantity) player.inventory.splice(idx, 1);
      return true;
    }
    function save() {
      if (!claimed) player.brewSession = { ...s };
      else delete player.brewSession;
      lastSave = s.elapsed;
      return saveGame();
    }
    if (!player.trainingSuppliesIssued) {
      for (const k of [...recipes.health.items, "vial"])
        for (let i = 0; i < 3; i++) give(id(k));
      player.trainingSuppliesIssued = true;
      save();
    }
    root.innerHTML = `<div id="intro" style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;padding:24px;text-align:center;color:#ffe0a6;font:19px Georgia,serif;background:radial-gradient(ellipse,#294238,#10221f)"><span role="status">Готуємо казан…</span><button style="background:#243c32;color:#ffe0a6;border:1px solid #97764e;border-radius:12px;padding:12px 20px;font:16px Georgia,serif">До кабінету</button></div><main style="display:none">
 <header><button id="leave" aria-label="До кабінету">‹</button><div><small>АЛХІМІЯ</small><h1></h1></div><button id="book">Рецепт</button></header>
 <div id="steps"></div><div id="tray"></div>
 <div id="stage"><canvas aria-label="Казан. Перемішуй пальцем по колу"></canvas><img id="pipette" src="./lab/art/dropper.png" alt="Піпетка" draggable="false" hidden><div id="loading">Готуємо казан…</div></div>
 <section><div class="temp"><strong id="degrees"></strong><span id="target"></span></div>
 <input id="heat" type="range" min="0" max="100" step="1" value="${s.heat}" aria-label="Нагрівання">
 <div class="marks"><span>20°</span><span>45°</span><span>70°</span><span>95°</span><span>120°</span></div></section>
 <div id="action"><div id="tip" role="status"></div><button id="claim" hidden>Наповнити флакон</button><div class="meter"><i></i></div></div>
 <footer><button id="shop">Крамниця</button><div><div id="vials"></div><div id="score"></div></div><button id="pause">Пауза</button></footer>
 <aside hidden><article></article></aside>
 </main>`;
    const q = (sel) => root.querySelector(sel),
      canvas = q("canvas"),
      tray = q("#tray"),
      overlay = q("aside"),
      card = q("article"),
      heat = q("#heat");
    q("#intro button").onclick = close;
    const icons = Array.from(Object.values(kinds), ([name]) => { const i = new Image(); i.src = "./"+name+".webp"; return i.decode().catch(()=>{}); });
    const styled = new Promise((resolve, reject) => {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.onload = resolve;
      css.onerror = reject;
      css.href = styleURL;
      root.prepend(css);
    });
    const magic = () => s.key === "magic",
      mid = () => magic() && s.step > 0 && s.step < 3 && s.mid < s.step;
    const rest = () => magic() && s.step === 2 && s.mid === 2 && s.rest < 8000;
    const cooling = () => magic() && s.rounds === r.turns && !s.done;
    const range = () =>
      cooling()
        ? [20, 50]
        : rest()
          ? [60, 75]
          : magic() && s.step < 3
            ? r.phases[s.step - (mid() ? 1 : 0)]
            : r.range;
    const inRange = () =>
      Math.round(s.temp) >= range()[0] && Math.round(s.temp) <= range()[1];
    const dir = () => (mid() ? (s.step === 1 ? 1 : -1) : r.dir);
    const frozen = () =>
      paused ||
      !overlay.hidden ||
      document.hidden ||
      closed ||
      !ready ||
      claimed;
    const art = window.mountIgnarionCauldron(canvas, () => ({
      paused: frozen(),
      color: r.colors[s.done ? 4 : s.step],
      temp: s.temp, goal: s.heat+20,
      done: s.done,
      warn: () => tell("Пару чи вогонь не завантажено"),
    }));
    function tell(text) {
      message = text;
      until = s.elapsed + 1800;
      render();
    }
    function clearHands() {
      drag?.node.remove();
      drag = null;
      stir = null;
      art.end();
    }
    function cancel() {
      epoch++;
      busy = false;
      clearHands();
      root.querySelectorAll(".ghost").forEach((el) => el.remove());
    }
    function close() {
      if (closed) return;
      closed = true;
      cancel();
      save();
      clearInterval(timer);
      abort.abort();
      art.destroy();
      audio.close();
      host.remove();
      onExit();
    }
    host.cleanup = close;
    function hide() {
      overlay.hidden = true;
      card.replaceChildren();
      last = performance.now();
      render();
    }
    function button(label, fn, disabled = false) {
      const el = document.createElement("button");
      el.textContent = label;
      el.disabled = disabled;
      el.onclick = fn;
      card.append(el);
      return el;
    }
    function show(title, description) {
      cancel();
      card.classList.remove("store");
      card.scrollTop = 0;
      overlay.hidden = false;
      card.innerHTML = "<h2></h2><p></p>";
      q("h2").textContent = title;
      q("p").textContent = description;
    }
    function ask(title, text, yes, fn) {
      show(title, text);
      button(yes, () => {
        hide();
        fn();
      });
      button("Скасувати", hide);
    }
    function restart(key) {
      function reset() {
        cancel();
        s = initial(key);
        q("#steps").classList.remove("finished");
        r = recipes[key];
        claimed = paused = false;
        wrong = until = 0;
        lastPenalty = lastSound = lastStir = -2000;
        heat.value = 0;
        art.reset?.();
        hide();
        build();
        save();
        render();
      }
      if (s.step && !claimed)
        ask(
          "Почати спочатку?",
          "Використані компоненти не повернуться.",
          "Почати",
          reset,
        );
      else reset();
    }
    function book() {
      const rules = magic()
        ? "40–55 °C · 5–20 с · квітка, 2 кола за годинниковою стрілкою.\n60–75 °C · 20–40 с · роса, 2 кола проти. Витримай 8 с без руху.\n80–100 °C · 40–65 с · кристал, 4 кола проти. Охолоди до 50 °C. Час рахується від початку варіння. Понад 105 °C протягом 3 с під час варіння знижує якість на 5 пунктів один раз."
        : "Додай компоненти по черзі. Нагрій до 60–80 °C і зроби 3 кола за годинниковою стрілкою.";
      show(
        r.title,
        r.items.map((k) => item(k).name).join(" → ") +
          "\n\n" +
          rules +
          "\n\nФлакони · " +
          count("vial") +
          "   Майстерність · " +
          (player.brewingXP || 0) +
          " XP",
      );
      const lock = (player.brewingXP || 0) < 100;
      button(
        magic()
          ? "Зілля відновлення"
          : "Магічна енергія" + (lock ? " · від 100 XP" : ""),
        () => restart(magic() ? "health" : "magic"),
        !magic() && lock,
      );
      button("Практикум · 10 рівнів", () => {
        save();
        openAlchemy({backLabel:"До казана",signal:abort.signal,onClose:hide});
      });
      button(audio.on ? "Вимкнути звуки" : "Увімкнути звуки", () => {
        audio.toggle();
        book();
      });
      button("Почати спочатку", () => restart(s.key));
      button("До казана", hide);
    }
    function shop(notice = "") {
      const stock = [...r.items, "vial"];
      // Consumed ingredients are already in the cauldron.
      const missing = [...r.items.slice(s.step), "vial"].filter(
        (k) => !count(k),
      );
      const total = (keys) => keys.reduce((n, k) => n + item(k).price, 0);
      show(
        "Крамниця",
        aurinBalance() +
          " аурінів у гаманці" +
          "\n" +
          (notice ||
            (missing.length
              ? "Підсвічено те, чого бракує для рецепта"
              : "Усе для рецепта є в сумці")),
      );
      card.classList.add("store");
      function offer(keys, title, cost, needed = false) {
        const el = button(
          title + " · " + cost + " аур.",
          () => {
            const details =
              keys?.length > 1
                ? keys.map((k) => item(k).name + " ×1").join("\n") + "\n\n"
                : "";
            show(
              title,
              details +
                "Вартість · " +
                cost +
                " аур.\nЗалишиться · " +
                aurinBalance(cost) +
                " аур.",
            );
            const buy = button("Придбати", () => {
              if (
                !buy.isConnected ||
                claimed ||
                closed ||
                !spendAurins(cost)
              )
                return;
              buy.disabled = true;
              if (keys) keys.forEach((k) => give(id(k)));
              else give(recipes.health.id, 90);
              save();
              updateHeader();
              until = 0;
              render();
              shop("Покупку додано до сумки");
            });
            button("Скасувати", () => shop());
          },
          !canAffordAurins(cost),
        );
        if (needed) el.classList.add("shortage");
        return el;
      }
      if (missing.length) {
        offer(missing, "Купити все необхідне", total(missing)).id =
          "buyMissing";
      }
      for (const k of stock) {
        const el = offer(
          [k],
          item(k).name + " ×1",
          item(k).price,
          missing.includes(k),
        );
        el.dataset.product = k;
        const qty = document.createElement("small");
        qty.textContent = "У сумці · " + count(k);
        el.append(qty);
      }
      if (missing.length !== stock.length)
        offer(stock, "Повний набір", total(stock));
      offer(null, "Готове відновлення · 90%", 60);
      button("До казана", hide).id = "returnBrew";
    }
    function build() {
      q("h1").textContent = r.title;
      tray.replaceChildren();
      for (const k of Object.keys(kinds)) {
        const el = document.createElement("button");
        el.dataset.key = k;
        el.title = item(k).name;
        el.innerHTML =
          '<img draggable="false" alt="" src="./' +
          kinds[k][0] +
          '.webp"><b></b><small>' +
          item(k).name +
          "</small>";
        tray.append(el);
        bind(el, k);
      }
    }
    function render() {
      const [lo, hi] = range(),
        temp = Math.round(s.temp),
        mix = mid() || (s.step === 3 && !s.done && !cooling());
      const needed = !mid() && !rest() && r.items[s.step];
      q("#pipette").hidden = needed!=="essence" || !count("essence") || !ready || paused;
      const missing = needed && !count(needed) ? needed : null;
      const vials = count("vial"),
        needsVial = s.done && !vials;
      q("#vials").textContent = "Флакони · " + vials;
      q("#claim").textContent = needsVial
        ? "Купити флакон · " + item("vial").price + " аур."
        : "Наповнити флакон";
      q("#shop").classList.toggle(
        "restock",
        Boolean(missing || needsVial) && !paused,
      );
      for (const el of tray.children) {
        const k = el.dataset.key,
          idx = r.items.indexOf(k),
          used = idx >= 0 && idx < s.step;
        const cls = used ? "used" : needed === k ? "needed" : "";
        if (el.className !== cls) el.className = cls;
        el.disabled = !ready || paused || claimed || used || !needed;
        el.querySelector("b").textContent = used ? "✓" : count(k);
        el.setAttribute("aria-label", item(k).name + " · " + count(k));
      }
      q("#steps").textContent = s.done
        ? "Зілля готове"
        : cooling()
          ? "Охолодження"
          : rest()
            ? "Настоювання"
            : mix
              ? !inRange()
                ? temp < lo
                  ? "Нагрівання"
                  : "Охолодження"
                : "Перемішування"
              : "Інгредієнти   " + s.step + " / 3";
      q("#degrees").textContent =
        temp +
        " °C" +
        (Math.abs(s.heat + 20 - temp) > 1 && !s.done
          ? " → " + (s.heat + 20) + "°"
          : "");
      q("#target").textContent = s.done
        ? "Нагрів вимкнено"
        : (temp > hi ? "Зменш нагрів · " : "Ціль · ") + lo + "–" + hi + " °C";
      q("section").classList.toggle("over", !s.done && temp > hi);
      heat.style.setProperty("--low", lo - 20 + "%");
      heat.style.setProperty("--high", hi - 20 + "%");
      heat.setAttribute(
        "aria-valuetext",
        "Ціль нагрівача " + (+heat.value + 20) + " °C",
      );
      heat.disabled = paused || !ready || s.done;
      let tip = "",
        fraction = s.step / 3;
      if (s.hotMs && !s.overheated && temp > 105 && !cooling())
        tip = "Зменш нагрів · ризик перегріву";
      else if (cooling()) tip = "Охолоди до 50 °C";
      else if (rest()) {
        tip = "Не перемішуй · " + Math.ceil((8000 - s.rest) / 1000) + " с";
        fraction = s.rest / 8000;
      } else if (mix) {
        const total = mid() ? 2 : r.turns;
        fraction = (s.rounds + s.partial / tau) / total;
        tip = !inRange()
          ? (temp < lo ? "Нагрій" : "Охолоди") + " до " + lo + "–" + hi + " °C"
          : (dir() > 0 ? "За годинниковою" : "Проти годинникової") +
            " · " +
            s.rounds +
            "/" +
            total;
      } else if (missing) {
        tip =
          "Купити · " +
          item(missing).name +
          " · " +
          item(missing).price +
          " аур.";
      } else if (needed) {
        const phase = magic() ? r.phases[s.step] : null;
        tip =
          (needed==="essence"?"Натисни на піпетку · ":"Перетягни · ") +
          item(needed).name +
          (phase ? " · " + phase[2] + "–" + phase[3] + " с" : "");
      }
      q("#tip").textContent = paused
        ? "На паузі"
        : s.elapsed < until
          ? message
          : tip;
      q("#claim").hidden = !s.done || paused || claimed;
      q("#tip").hidden = !q("#claim").hidden;
      q(".meter i").style.width = 100 * clamp(fraction) + "%";
      q("#pause").textContent = paused ? "Продовжити" : "Пауза";
      q("#score").textContent =
        Math.floor(s.elapsed / 60000) +
        ":" +
        String(Math.floor(s.elapsed / 1000) % 60).padStart(2, "0") +
        " · " +
        s.quality +
        "%";
    }
    function bind(el, k) {
      const icon = el.querySelector("img");
      function start(e) {
        if (busy || drag || frozen() || el.disabled) return;
        if (!icon.naturalWidth) {
          if (icon.complete) icon.src = icon.src;
          tell("Інгредієнт завантажується");
          return;
        }
        if (!count(k)) {
          if (!r.items.includes(k))
            tell("Цей компонент потрібен в іншому рецепті");
          else shop();
          return;
        }
        const node = icon.cloneNode();
        node.className = "ghost";
        root.append(node);
        drag = { node, key: k, pointer: e.pointerId };
        move(e);
      }
      function move(e) {
        if (drag?.key === k && drag.pointer === e.pointerId) {
          drag.node.style.left = e.clientX + "px";
          drag.node.style.top = e.clientY - 54 + "px";
        }
      }
      function end(e) {
        if (drag?.key !== k || drag.pointer !== e.pointerId) return;
        const { node } = drag;
        drag = null;
        if (e.type !== "pointerup" || frozen()) {
          node.remove();
          return;
        }
        const p = art.point(e);
        if (!art.inside(p) || r.items[s.step] !== k) {
          node.remove();
          tell(
            !art.inside(p)
              ? "Відпусти над поверхнею зілля"
              : "Наступний компонент · " + item(r.items[s.step]).name,
          );
          return;
        }
        const [, ms, size, life, float, deg] = kinds[k],
          stamp = epoch;
        busy = true;
        node.style.left = e.clientX + "px";
        node.style.top = e.clientY + "px";
        const liquid = k === "essence" || k === "dew",
          angle = (deg * Math.PI) / 180;
        const frames = [0, 0.25, 0.5, 0.75, 1].map((u) => ({
          transform:
            "translate(-50%,-50%) translate(" +
            (k === "flower" ? Math.sin(u * Math.PI) * 9 : 0) +
            "px," +
            (-54 + 46 * u * u) +
            "px) rotate(" +
            deg * u +
            "deg) scale(" +
            (1 - 0.57 * u * u) +
            "," +
            (liquid
              ? 1 + 0.27 * Math.sin(u * Math.PI) - 0.48 * u * u
              : 1 - 0.57 * u * u) +
            ")",
        }));
        if (liquid && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          const stream = document.createElement("span");
          stream.className = "ghost stream";
          stream.style.left = e.clientX + "px";
          stream.style.top = e.clientY - 45 + "px";
          stream.style.background =
            k === "essence"
              ? "linear-gradient(90deg,#d89132,#fff4ae,#edb049)"
              : "linear-gradient(90deg,#76b2c5,#f5fffe,#81cbd4)";
          root.append(stream);
          const thread = stream.animate(
            [
              { transform: "scaleY(0)", opacity: 0 },
              { offset: 0.56, transform: "scaleY(.10)", opacity: 0 },
              { offset: 0.8, transform: "scaleY(1)", opacity: 0.78 },
              { transform: "translateY(45px) scaleY(0)", opacity: 0 },
            ],
            { duration: ms * 1.25 },
          );
          thread.finished.then(
            () => stream.remove(),
            () => stream.remove(),
          );
          node.style.filter = "drop-shadow(0 -5px 3px #f7ebbe4f)";
        }
        const fall = node.animate(frames, {
          duration: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? 1
            : ms,
          fill: "forwards",
        });
        fall.finished.then(
          () => {
            node.remove();
            if (stamp !== epoch) return;
            busy = false;
            if (frozen() || s.step >= 3 || r.items[s.step] !== k || !use(k))
              return;
            if (magic()) {
              const [, , from, to] = range();
              s.quality = Math.max(
                0,
                s.quality -
                  (inRange() ? 0 : 10) -
                  (s.elapsed < from * 1000 ? 5 : s.elapsed > to * 1000 ? 3 : 0),
              );
            }
            s.step++;
            until = 0;
            wrong = 0;
            art.drop(p, {
              icon,
              life,
              float,
              size: size * 1.2,
              angle,
              w: Math.min(126, (26 * 1254) / canvas.clientWidth),
            });
            audio.drop();
            save();
            render();
          },
          () => {
            node.remove();
            if (stamp === epoch) busy = false;
          },
        );
      }
      el.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        start(e);
      };
      el.onpointermove = move;
      el.onpointercancel = el.onlostpointercapture = el.onpointerup = end;
      el.onclick = (e) => {
        if (e.detail !== 0) return;
        const b = canvas.getBoundingClientRect(),
          v = {
            clientX: b.left + b.width * 0.5,
            clientY: b.top + b.height * 0.4,
            type: "pointerup",
            pointerId: -1,
          };
        start(v);
        end(v);
      };
    }
    const pipette=q("#pipette");
    pipette.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0 || frozen() || busy || drag || pipette.hidden)return;
      e.preventDefault();
      const stamp=epoch,drop=document.createElement("i");
      drop.className="ghost bead";
      const rect=canvas.getBoundingClientRect();
      drop.style.left=rect.left+rect.width*.5+"px";
      drop.style.top=rect.top+rect.height*.402+"px";
      root.append(drop);
      busy=true;
      pipette.animate([{scale:"1"},{scale:".93 .89"},{scale:"1"}],{duration:420});
      drop.animate([{transform:"translate(-50%,-"+rect.height*.10+"px) scale(0)"},{offset:.48,transform:"translate(-50%,-"+rect.height*.09+"px)"},{transform:"translate(-50%,0)"}],{duration:650,easing:"ease-in"}).finished.then(()=>{
        drop.remove();
        if(stamp!==epoch)return;
        busy=false;
        if(frozen()||r.items[s.step]!=="essence"||!use("essence"))return;
        s.step++;until=0;wrong=0;
        art.drop({x:627,y:504},{life:450,float:0,w:40,angle:0,size:204,tint:"#efc96a"});
        audio.drop();save();render();
      });
    };
    function readyPotion() {
      s.done = true;
      q("#steps").classList.add("finished");
      s.heat = 0;
      heat.value = 0;
      s.partial = 0;
      s.sectors = 0;
      clearHands();
      until = 0;
      save();
      render();
    }
    function track(e) {
      if (!stir || e.pointerId !== stir.id || frozen()) return;
      const p = art.point(e),
        x = p.x - 627,
        y = (p.y - 504) / 0.66,
        radius = Math.hypot(x, y);
      if (radius > 450 || radius < 44) {
        stir.a = null;
        art.end();
        return;
      }
      // Follow a thumb beyond the rim while keeping the bowl of the spoon submerged.
      const scale = Math.min(1, 289 / radius);
      p.x = 627 + x * scale;
      p.y = 504 + y * scale * 0.66;
      const a = Math.atan2(y, x),
        prev = stir.a,
        dt = Math.max(4, e.timeStamp - stir.time);
      stir.a = a;
      stir.time = e.timeStamp;
      if (prev === null) {
        art.move(p);
        return;
      }
      const delta = Math.atan2(Math.sin(a - prev), Math.cos(a - prev));
      if (Math.abs(delta) > 1.45 || dt > 650) {
        art.move(p);
        return;
      }
      art.move(p, (delta * 1000) / dt);
      if (s.elapsed - lastStir > 270 && Math.abs(delta) > 0.025) {
        lastStir = s.elapsed;
        audio.stir();
      }
      if (!inRange()) {
        return;
      }
      if (
        magic() &&
        Math.abs(delta) / dt > 0.012 &&
        s.elapsed - lastPenalty > 1000
      ) {
        s.quality = Math.max(0, s.quality - 5);
        lastPenalty = s.elapsed;
        tell("Рухай ложкою повільніше");
      }
      const d = delta * dir();
      wrong = Math.max(0, wrong - d);
      // A new contact has no angular delta. Short repeated arcs cannot count as a circle.
      if (d > 0) {
        const steps = Math.ceil((d * 16) / tau);
        for (let i = 0; i <= steps; i++) {
          const sector =
            Math.floor(((prev + (delta * i) / steps + tau) * 8) / tau) % 8;
          s.sectors |= 1 << sector;
        }
      }
      const covered = s.sectors.toString(2).split("1").length - 1;
      s.partial = Math.min(
        covered < 7 ? (tau * covered) / 8 : tau + 0.35,
        Math.max(0, s.partial + d),
      );
      if (wrong >= Math.PI / 2) {
        wrong = 0;
        s.quality = Math.max(0, s.quality - 5);
        tell("Зміни напрямок перемішування");
      }
      if (s.partial < tau - 0.085) return;
      s.partial = Math.max(0, s.partial - tau);
      s.rounds++;
      s.sectors = 0;
      until = 0;
      if (mid() && s.rounds === 2) {
        s.mid = s.step;
        s.rounds = 0;
        s.partial = 0;
        clearHands();
      } else if (!mid() && s.rounds === r.turns) {
        clearHands();
        if (!magic()) readyPotion();
      }
      save();
      render();
    }
    canvas.onpointerdown = (e) => {
      if (
        frozen() ||
        busy ||
        drag ||
        !e.isPrimary ||
        Math.hypot(art.point(e).x - 627, (art.point(e).y - 504) / 0.66) > 395 ||
        s.done ||
        cooling()
      )
        return;
      if (rest()) {
        s.rest = 0;
        s.quality = Math.max(0, s.quality - 10);
        tell("Дай зіллю настоятися");
        return;
      }
      if (!mid() && s.step !== 3) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      stir = { id: e.pointerId, a: null, time: e.timeStamp };
      track(e);
    };
    canvas.onpointermove = track;
    canvas.onpointerup =
      canvas.onpointercancel =
      canvas.onlostpointercapture =
        (e) => {
          if (stir?.id === e.pointerId) {
            stir = null;
            art.end();
          }
        };
    function bottle() {
      if (!s.done || frozen() || busy || claimed) return;
      if (!count("vial")) {
        shop();
        return;
      }
      show("Розлив", "Обери спосіб наповнення флакона.");
      button("Розлити вручну · 50 мл", () => {
        save();
        openAlchemy({backLabel:"До казана",pourId:r.id,signal:abort.signal,onClose:result=>{
          if(closed||claimed)return;
          if(!result){hide();return}
          show("Зілля у флаконі", "");
          // Keep the original tutorial forgiving. Later recipes use the pour criterion.
          const loss=magic()?Math.round(5*result.loss):0;
          finishBottle(epoch,loss);
        }});
      });
      button("Швидкий розлив", quickBottle);
      button("До казана",hide);
    }
    function quickBottle(){
      show("Наповнення флакона", "");
      busy = true;
      const flask = document.createElement("div");
      flask.className = "flask";
      flask.style.setProperty("--color", r.colors[4]);
      flask.innerHTML =
        '<div class="well"><div></div></div><img src="./vial.webp" alt="Флакон"><img class="cork" src="./stopper.webp" alt="">';
      card.append(flask);
      audio.pour();
      const stamp = epoch;
      const seal = flask.querySelector(".cork").animate(
        [
          { transform: "translateY(-42px)", opacity: 0 },
          { offset: 0.78, transform: "translateY(-35px)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 1390, fill: "forwards" },
      );
      seal.finished.then(()=>finishBottle(stamp,0),()=>{if(!closed&&stamp===epoch){busy=false;hide()}});
    }
    function finishBottle(stamp,loss){
          if (stamp !== epoch || closed || claimed) return;
          busy = false;
          if (!use("vial")) {
            hide();
            shop();
            return;
          }
          claimed = true;
          s.quality=Math.max(0,s.quality-loss);
          give(r.id, s.quality);
          const mastery =
            s.quality >= 95
              ? 15
              : s.quality >= 80
                ? 12
                : s.quality >= 60
                  ? 8
                  : s.quality >= 40
                    ? 4
                    : 0;
          player.brewingXP = (Number(player.brewingXP) || 0) + mastery;
          const xp =
            !player.trainingPotionCompleted && player.level < GAME_DATA.maxLevel
              ? 25
              : 0;
          player.trainingPotionCompleted = true;
          delete player.brewSession;
          if (xp) addXP(xp);
          const saved = save();
          window.dispatchEvent(new CustomEvent('ignarion-potion-result',{detail:{score:s.quality,spoiled:false}}));
          updateHeader();
          audio.success();
          q("h2").textContent = r.title;
          q("p").textContent =
            potionGrade(s.quality)[0] + " · " + s.quality + "%";
          const result = document.createElement("p");
          result.textContent =
            (saved ? "У сумці · 1 флакон" : "Не вдалося записати збереження") +
            "\nМайстерність +" +
            mastery +
            " XP" +
            (xp ? " · Досвід +" + xp + " XP" : "");
          card.append(result);
          button("Зварити ще", () => restart(s.key));
          if(loss)card.append("Точність розливу · −"+loss+"%");
          button("До кабінету", close);
    }
    for (const src of ["./vial.webp", "./stopper.webp"]) {
      const preload = new Image();
      preload.src = src;
    }
    const timer = setInterval(() => {
      if (!host.isConnected) {
        close();
        return;
      }
      const now = performance.now(),
        dt = Math.min(300, now - last);
      last = now;
      if (frozen()) return;
      if (s.done) {
        if (s.temp > 20.1) {
          s.temp = 20 + (s.temp - 20) * Math.exp(-dt / 9500);
          render();
        }
        return;
      }
      s.elapsed += dt;
      s.temp += (20 + s.heat - s.temp) * (1 - Math.exp(-dt / 1800));

      // Penalize a sustained overshoot once per batch in both recipes.
      if (!s.done && !cooling() && !s.overheated) {
        const tooHot = Math.round(s.temp) > range()[1]+5;
        s.hotMs = tooHot ? (s.hotMs || 0) + dt : 0;
        if (s.hotMs >= (s.temp>105?700:2400)) {
          s.overheated = true;
          s.quality = Math.max(0, s.quality - 5);
          tell("Перегрів · якість −5");
          save();
        }
      }
      if (rest()) s.rest = inRange() ? Math.min(8000, s.rest + dt) : 0;
      if (cooling() && Math.round(s.temp) <= 50) readyPotion();
      if (s.elapsed - lastSound >= 350) {
        lastSound = s.elapsed;
        audio.heat(clamp((s.temp - 28) / 80));
      }
      if (s.elapsed - lastSave > 5000 && s.step) save();
      render();
    }, 100);
    heat.oninput = () => {
      s.heat = +heat.value;
      until = 0;
    };
    q("#pause").onclick = () => {
      cancel();
      paused = !paused;
      save();
      render();
    };
    q("#book").onclick = book;
    q("#shop").onclick = () => shop();
    q("#leave").onclick = close;
    q("#claim").onclick = bottle;
    root.addEventListener("pointerdown", audio.unlock, { capture: true });
    const checkpoint = () => {
      if (!overlay.hidden && busy) return;
      cancel();
      save();
      last = performance.now();
    };
    document.addEventListener("visibilitychange", checkpoint, {
      signal: abort.signal,
    });
    window.addEventListener("pagehide", checkpoint, { signal: abort.signal });
    window.addEventListener(
      "resize",
      () => {
        if (overlay.hidden) cancel();
      },
      { signal: abort.signal },
    );
    host.oncontextmenu = (e) => e.preventDefault();
    build();
    render();
    Promise.all([styled, art.ready, ...icons])
      .then(() => {
        if (closed) return;
        ready = true;
        last = performance.now();
        q("#loading").hidden = true;
        q("#intro").remove();
        q("main").style.removeProperty("display");
        render();
      })
      .catch(() => {
        if (closed) return;
        q("#intro span").textContent =
          "Казан не завантажився. Перевір з’єднання й відкрий його знову.";
      });
  };
})();
