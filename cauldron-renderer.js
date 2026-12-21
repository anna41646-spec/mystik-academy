/* Ignarion • cauldron layers in the original 1254 px coordinate system */
(() => {
  "use strict";
  const assets = {},
    jobs = new Map(),
    tau = Math.PI * 2;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  function image(name, url) {
    return new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => {
        assets[name] = i;
        ok();
      };
      i.onerror = no;
      i.src = url;
    });
  }
  function load(id) {
    if (!jobs.has(id)) {
      const p =
        id === "splash"
          ? image(id, "./SPLASH-009-approved.png?v=31")
          : fetch("./cauldron-art-" + id + ".json?v=0973")
              .then((r) => r.json())
              .then((data) =>
                Promise.all(Object.entries(data).map(([k, v]) => image(k, v))),
              );
      jobs.set(id, p);
      p.catch(() => jobs.delete(id));
    }
    return jobs.get(id);
  }
  window.mountIgnarionCauldron = function (canvas, state) {
    const g = canvas.getContext("2d"),
      size = navigator.hardwareConcurrency <= 2 ? 560 : 760;
    canvas.width = canvas.height = size;
    const inside = (p) => Math.hypot((p.x - 627) / 341, (p.y - 504) / 221) <= 1;
    function point(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) * 1254) / r.width,
        y: ((e.clientY - r.top) * 1254) / r.height,
      };
    }
    let t = 0,
      last = 0,
      raf,
      alive = true,
      tip = null,
      aim = null,
      opacity = 0,
      spin = 0,
      speed = 0,
      drag = 0,
      tilt = 0;
    let color = state().color,
      dyes = [],
      impacts = [];
    const draw = (name, ...args) => {
      if (assets[name]) g.drawImage(assets[name], ...args);
    };
    function clip() {
      g.beginPath();
      g.ellipse(627, 504, 343, 226, 0, 0, tau);
      g.clip();
    }
    function layer(n, f, x, y, w, h) {
      draw(n + "-" + String(f).padStart(2, "0"), x, y, w, h);
    }
    function spoon(under) {
      if (!tip || opacity < 0.01) return;
      g.save();
      g.translate(tip.x, tip.y);
      g.rotate(tilt);
      g.globalAlpha = opacity * (under ? 0.32 : 1);
      g.beginPath();
      g.rect(-64, under ? -30 : -395, 128, under ? 84 : 365);
      g.clip();
      draw("004-ladle", -55, -365, 110, 400);
      g.restore();
    }
    const bubbles = Array.from({ length: 29 }, (_, i) => ({
      a: i * 2.39996,
      r: 0.9 * Math.sqrt((i + 0.5) / 29),
      period: 840 + ((i * 237) % 810),
      sz: 5 + ((i * 7) % 11),
    }));
    function boil(h) {
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i],
          power = clamp(h * 30 - ((i * 13) % 29));
        if (!power) continue;
        const u = (t / b.period + i * 0.618) % 1,
          burst = clamp((u - 0.76) / 0.24),
          r = b.sz * (0.25 + u) * (1 + burst * 0.8);
        const x =
            627 + 320 * b.r * Math.cos(b.a + spin * 0.6) + 5 * Math.sin(5 * u),
          y = 504 + 210 * b.r * Math.sin(b.a + spin * 0.6) - 7 * u;
        g.save();
        g.translate(x, y);
        g.scale(1, 0.8 - 0.32 * burst);
        g.globalAlpha = power * clamp(u * 4) * (1 - burst) * 0.76;
        const c = g.createRadialGradient(-r * 0.34, -r * 0.45, 0, 0, 0, r);
        c.addColorStop(0, "#fffff5");
        c.addColorStop(0.24, "#edfaff44");
        c.addColorStop(0.64, "#24303312");
        c.addColorStop(0.88, "#24303399");
        c.addColorStop(1, "#e7ebd34d");
        g.fillStyle = c;
        g.beginPath();
        g.arc(0, 0, r, 0, tau);
        g.fill();
        g.strokeStyle = "#fff9dcaa";
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(0, 0, r * 0.91, 0.38, 1.56);
        g.stroke();
        g.restore();
      }
    }
    function frame(now) {
      if (!alive || !canvas.isConnected) return;
      raf = requestAnimationFrame(frame);
      const s = state(),
        dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if ((s.paused && t > 0) || document.hidden) return;
      t += dt * 1000;
      const h = clamp((s.temp - 20) / 100),
        hot = clamp((s.temp - 42) / 74),
        time = t * 0.001;
      speed += (drag - speed) * (1 - Math.exp(-dt * 5));
      drag *= Math.exp(-dt * 7);
      spin += speed * dt;
      const swirl = clamp(Math.abs(speed) / 3);
      opacity += ((aim ? 1 : 0) - opacity) * (1 - Math.exp(-dt * 14));
      if (aim) {
        if (!tip || opacity < 0.02) tip = { ...aim };
        const a = 1 - Math.exp(-dt * 32);
        tip.x += (aim.x - tip.x) * a;
        tip.y += (aim.y - tip.y) * a;
        tilt += (-0.22 + 0.0007 * (tip.x - 627) + speed * 0.04 - tilt) * a;
      }
      g.setTransform(size / 1254, 0, 0, size / 1254, 0, 0);
      g.clearRect(0, 0, 1254, 1254);
      if (h > 0.005) {
        g.globalAlpha = clamp(h * 1.6);
        layer("008", Math.floor(t / 82) % 16, 327, 920, 600, 330);
        g.globalAlpha = 1;
      }
      draw("001-cauldron", 0, 0, 1254, 1254);
      g.save();
      clip();
      g.save();
      g.translate(627, 504);
      g.scale(1, 0.66);
      g.rotate(0.026 * Math.sin(time * 0.7) + spin * 0.43);
      g.scale(1, 1 / 0.66);
      const amplitude = 1.8 + h * 4 + swirl * 13;
      // Overlapping texture strips prevent seams when the current changes direction.
      const tex = assets["002-liquid"],
        bands = swirl > 0.05 ? 54 : 24;
      for (let j = 0; j < bands; j++) {
        const y = j / bands,
          d =
            amplitude *
            Math.sin(y * 11 + time * (1 + h) + spin) *
            Math.sin(Math.PI * y);
        g.drawImage(
          tex,
          0,
          y * tex.height,
          tex.width,
          tex.height / bands,
          d - 369,
          -244 + y * 488,
          738,
          488 / bands + 1.5,
        );
      }
      g.restore();
      impacts = impacts.filter((p) => t - p.t < 1100);
      if (
        dyes.at(-1)?.color !== s.color &&
        (!dyes.length ? color !== s.color : true)
      ) {
        const hit = impacts.findLast((p) => !p.used);
        if (hit) hit.used = true;
        dyes.push({
          color: s.color,
          x: hit?.x ?? 627,
          y: hit?.y ?? 504,
          start: t,
          angle: spin,
        });
      }
      while (dyes.length && t - dyes[0].start >= 1250)
        color = dyes.shift().color;
      g.globalCompositeOperation = "source-over";
      const blend = dyes.length ? clamp((t - dyes[0].start - 700) / 550) : 0;
      g.globalAlpha = 0.38 * (1 - blend);
      g.fillStyle = color;
      g.fillRect(275, 273, 704, 462);
      if (blend) {
        g.globalAlpha = 0.38 * blend;
        g.fillStyle = dyes[0].color;
        g.fillRect(275, 273, 704, 462);
      }
      for (const d of dyes) {
        const u = clamp((t - d.start) / 1250),
          r = 18 + u * 970;
        g.save();
        g.translate(627, 504);
        g.scale(1, 0.66);
        g.rotate((spin - d.angle) * 0.57);
        const x = d.x - 627,
          y = (d.y - 504) / 0.66,
          c = g.createRadialGradient(x, y, 0, x, y, r);
        c.addColorStop(0, d.color);
        c.addColorStop(0.32 + 0.45 * u, d.color);
        c.addColorStop(1, d.color + "00");
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 0.49 * (1 - u * u);
        g.fillStyle = c;
        g.fillRect(-380, -380, 760, 760);
        g.restore();
      }
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      if (swirl > 0.01) {
        g.save();
        g.translate(627, 504);
        g.scale(1, 0.66);
        g.rotate(spin);
        g.scale(speed < 0 ? -1 : 1, 1);
        const shade = g.createRadialGradient(0, 0, 4, 0, 0, 226);
        shade.addColorStop(0, "#142d39a8");
        shade.addColorStop(0.61, "#17343328");
        shade.addColorStop(1, "#14343300");
        g.globalAlpha = swirl;
        g.fillStyle = shade;
        g.fillRect(-230, -230, 460, 460);
        for (let j = 0; j < 5; j++) {
          g.rotate(tau / 5);
          const c = g.createLinearGradient(-230, 0, 100, 0);
          c.addColorStop(0, "#fffdec00");
          c.addColorStop(0.5, "#fffdec48");
          c.addColorStop(1, "#fffdec00");
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(-265, 10);
          g.bezierCurveTo(-190, -235, 165, -150, 12, 10);
          g.bezierCurveTo(120, -132, -155, -224, -265, 10);
          g.fill();
        }
        g.restore();
      }
      spoon(true);
      boil(hot);
      for (const p of impacts) {
        const age = t - p.t,
          u = clamp(age / p.life);
        if (u < 1 && p.icon?.naturalWidth) {
          g.save();
          g.translate(p.x + Math.sin(u * 3) * p.float, p.y + u * 14);
          g.rotate(p.angle + u * 0.44);
          g.globalAlpha = (1 - u) ** 1.4 * 0.88;
          const w = p.w * (1 - u * 0.36);
          g.drawImage(p.icon, -w / 2, -w * 0.46, w, w * 0.85);
          g.restore();
        }
        if (age < 960 && assets.splash) {
          const sheet = assets.splash,
            w = sheet.width / 4,
            hh = sheet.height / 4,
            f = Math.floor(age / 60);
          g.drawImage(
            sheet,
            (f % 4) * w,
            Math.floor(f / 4) * hh,
            w,
            hh,
            p.x - p.size / 2,
            p.y - p.size / 2,
            p.size,
            p.size,
          );
        }
      }
      g.restore();
      spoon(false);
      draw("003-aligned-front", 0, 0, 1254, 1254);
      if (hot > 0) {
        const f = t / 106;
        for (let i = 0; i < 2; i++) {
          g.globalAlpha = 0.3 * hot * (i ? f % 1 : 1 - (f % 1));
          layer(
            "006",
            (Math.floor(f) + i) % 16,
            426 + 9 * Math.sin(time),
            28,
            396,
            462,
          );
        }
        g.globalAlpha = 1;
      }
    }
    const ready = Promise.all(
      ["001", "002", "003", "004", "splash"].map(load),
    ).then(() => {
      if (!alive) return;
      frame(performance.now());
      Promise.all(["006", "008"].map(load)).catch(() => {
        if (alive) state().warn?.();
      });
    });
    return {
      reset() {
        impacts = [];
        dyes = [];
        color = state().color;
        spin = speed = drag = opacity = 0;
        aim = tip = null;
      },
      ready,
      point,
      inside,
      drop(p, info) {
        impacts.push({ ...p, ...info, t });
      },
      move(p, d = 0) {
        aim = p;
        drag = Math.max(-5, Math.min(5, d));
      },
      end() {
        aim = null;
        drag = 0;
      },
      destroy() {
        alive = false;
        cancelAnimationFrame(raf);
      },
    };
  };
})();
