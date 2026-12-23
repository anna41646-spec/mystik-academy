/* Ignarion • cauldron layers in the original 1254 px coordinate system */
(() => {
  "use strict";
  const base = new URL(".",document.currentScript?.src || location.href);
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
      i.src = url.startsWith("./") ? new URL(url,base).href : url;
    });
  }
  function load(id) {
    if (!jobs.has(id)) {
      const p =
        id === "splash"
          ? image(id, "./SPLASH-009-approved.png?v=31")
          : fetch(new URL("./cauldron-art-" + id + ".json?v=0973",base))
              .then((r) => r.json())
              .then((data) =>
                Promise.all(Object.entries(data).map(([k, v]) => image(k, v))),
              );
      jobs.set(id, p);
      p.catch(() => jobs.delete(id));
    }
    return jobs.get(id);
  }
  // Clean negligible matte noise only in decoded frames. Never rewrite the atlas.
  let foam;
  function prepareFoam() {
    if (!foam) foam = load("005").then(() => Array.from({length:16}, (_, i) => {
      const img = assets["005-" + String(i).padStart(2,"0")];
      if (img.naturalWidth !== 320 || img.naturalHeight !== 320) throw Error("005");
      const tile = document.createElement("canvas");
      tile.width = tile.height = 320;
      const ctx = tile.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const pixels = ctx.getImageData(0,0,320,320);
      for (let j=3; j<pixels.data.length; j+=4)
        if (pixels.data[j] <= 4) pixels.data[j]=0;
      ctx.putImageData(pixels,0,0);
      return tile;
    })).catch(() => { foam = null; return null; });
    return foam;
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
    let flame = state().done ? 0 : 1,
      wake = [],
      lastWake = -100,
      lastSurface = -100,
      pixels;
    // Warp the approved texture in liquid-plane coordinates. Precompute radial
    // bins once, then use a shared angle for each annulus and bilinear sampling.
    const N = size > 600 ? 300 : 226,
      R = N / 2,
      surface = document.createElement("canvas");
    surface.width = surface.height = N;
    const ctx = surface.getContext("2d", { willReadFrequently: true }),
      out = ctx.createImageData(N, N);
    const bins = new Uint16Array(N * N),
      cs = new Float32Array(512),
      sn = new Float32Array(512),
      depth = new Float32Array(512),
      depression = new Float32Array(512),
      rim = new Float32Array(512),
      lighting = new Float32Array(512);
    for (let i = 0; i < bins.length; i++)
      bins[i] = Math.round(
        (384 * Math.hypot((i % N) + 0.5 - R, Math.floor(i / N) + 0.5 - R)) / R,
      );
    function water(h, swirl, time) {
      if (!pixels) {
        ctx.drawImage(assets["002-liquid"], 0, 0, N, N);
        pixels = ctx.getImageData(0, 0, N, N).data;
      }
      if (t - lastSurface > (swirl > 0.03 ? 14 : 32)) {
        lastSurface = t;
        const dst = out.data,
          turn = speed * 0.74;
        for (let i = 0; i <= 400; i++) {
          const r = i / 384,
            fall = Math.exp(-r * r * 5),
            th =
              spin * 0.43 +
              turn * (fall + 0.36 * (1 - r)) +
              0.024 * Math.sin(time * 0.6 + r * 4);
          const lens =
            0.91 * (1 + swirl * (0.59 * Math.exp(-r * r * 23) - 0.055 * fall));
          cs[i] = Math.cos(th) * lens;
          sn[i] = Math.sin(th) * lens;
          depression[i] = swirl * 9.5 * Math.exp(-i * i * 0.00028);
          rim[i] = 22 * (i / 391) ** 6;
          lighting[i] = swirl * Math.exp(-i * i * 0.000056);
          depth[i] =
            swirl *
            (Math.exp(-r * r * 54) * -33 +
              23 * Math.exp(-((r - 0.235) ** 2) * 100));
        }
        for (let row = 0; row < N; row++) {
          const y = row + 0.5 - R,
            dy = (1.1 + h * 1.35) * Math.sin(time * 1.12 + y * 0.078);
          for (let col = 0; col < N; col++) {
            const k = row * N + col,
              b = bins[k];
            if (b > 391) continue;
            const x = col + 0.5 - R,
              v = x * sn[b],
              u = y * cs[b];
            const sx = R + x * cs[b] + y * sn[b] + dy,
              sy = R + u - v + depression[b];
            const ix = sx | 0,
              iy = sy | 0,
              j = (iy * N + ix) * 4,
              fx = sx - ix,
              fy = sy - iy;
            // Reflections follow the same angular flow as the sampled water.
            const along = (sx - R) / R,
              across = (sy - R) / R;
            const glint = (along * along - across * across) * (1 - b / 392);
            const light =
              depth[b] +
              lighting[b] * (x * 0.52 - y * 0.81) +
              swirl * glint * 105 -
              rim[b];
            for (let c = 0; c < 3; c++) {
              const a = j + c,
                z = a + 4 * N;
              const p = pixels[a] + fx * (pixels[a + 4] - pixels[a]),
                q = pixels[z] + fx * (pixels[z + 4] - pixels[z]);
              dst[4 * k + c] =
                45 +
                (0.53 + 0.18 * swirl) * (p + fy * (q - p)) -
                31 * swirl +
                light;
            }
            dst[4 * k + 3] = 255;
          }
        }
        ctx.putImageData(out, 0, 0);
      }
      g.drawImage(surface, 282, 276, 690, 456);
    }
    function ripples() {
      wake = wake.filter((w) => t - w.birth < 620);
      for (const w of wake) {
        const u = (t - w.birth) / 620,
          r = 24 + 88 * u;
        g.save();
        g.translate(w.x, w.y);
        g.scale(1, 0.66);
        g.rotate(w.a);
        g.globalAlpha = w.strength * (1 - u) ** 1.5;
        for (let side of [-1, 1]) {
          g.beginPath();
          g.ellipse(0, 0, r * 0.86, r, 0, side * 0.56, side * 2.35, side < 0);
          g.lineWidth = 4;
          g.strokeStyle = "#23494e50";
          g.stroke();
          g.beginPath();
          g.ellipse(
            0,
            0,
            r * 0.86 + 3,
            r + 3,
            0,
            side * 0.64,
            side * 2.26,
            side < 0,
          );
          g.strokeStyle = "#fff9dcaa";
          g.lineWidth = 2.8;
          g.stroke();
        }
        g.restore();
      }
    }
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
      g.globalAlpha = opacity * (under ? 0.34 : 1);
      g.beginPath();
      g.rect(-64, under ? -49 : -395, 128, under ? 104 : 346);
      g.clip();
      draw("004-ladle", -55, -365, 110, 400);
      g.restore();
    }
    // Blend drifting plumes before compositing once.
    const mist = document.createElement("canvas");
    mist.width = 400;
    mist.height = 272;
    const vapor = mist.getContext("2d");
    let boilTime = 0,
      mistTime = 0,
      wasDone = state().done,
      finish = -5000;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function steam(hot, rolling, time) {
      vapor.clearRect(0, 0, 400, 272);
      vapor.globalCompositeOperation = "lighter";
      function plume(f, x, y, w, h, alpha) {
        for (let i = 0; i < 2; i++) {
          const frame =
            assets["006-" + String((Math.floor(f) + i) % 16).padStart(2, "0")];
          if (!frame) continue;
          vapor.globalAlpha = alpha * (i ? f % 1 : 1 - (f % 1));
          vapor.drawImage(frame, x, y, w, h);
        }
      }
      const drift = 12 * Math.sin(time * 0.85);
      plume(mistTime, 17 + drift, 2, 302, 257, 1);
      plume(
        mistTime * 0.81 + 6,
        125 - drift,
        54 - 45 * rolling,
        248,
        210 + 45 * rolling,
        0.35 + 0.58 * rolling,
      );
      if (hot>.42) plume(mistTime*.63+11, 42-drift, 50, 180, 214, (hot-.42)*1.3);
      vapor.globalCompositeOperation = "source-atop";
      vapor.globalAlpha = 0.24 + 0.12 * rolling;
      vapor.fillStyle = "#fff8e7";
      vapor.fillRect(0, 0, 400, 272);
      g.globalAlpha = (.54 + .25 * rolling) * Math.min(1, Math.sqrt(hot * 3.25));
      g.drawImage(mist, 227, 0, 800, 544);
      g.globalAlpha = 1;
    }
    function finishWave() {
      const u = (t - finish) / 1600;
      if (u >= 1 || reduced.matches) return;
      g.save();
      g.translate(627, 504);
      g.scale(1, 0.66);
      const grad = g.createRadialGradient(0, 0, 0, 0, 0, 430);
      const front = 0.1 + 0.78 * (1 - (1 - u) ** 1.6);
      grad.addColorStop(front - 0.1, "#fff4bf00");
      grad.addColorStop(front - 0.025, "#fff4bf52");
      grad.addColorStop(front, "#fffbe4b0");
      grad.addColorStop(front + 0.035, "#fff4bf30");
      grad.addColorStop(front + 0.12, "#fff4bf00");
      g.globalAlpha = Math.sin(Math.PI * u) * 0.656; // READY-010 · approved, 20% softer
      g.fillStyle = grad;
      g.fillRect(-350, -350, 700, 700);
      g.restore();
    }
    const bubbles = Array.from({ length: 48 }, (_, i) => ({
      a: i * 2.39996,
      r: 0.9 * Math.sqrt((((i * 17) % 48) + 0.5) / 48),
      period: 840 + ((i * 237) % 810),
      sz: 13 + ((i * 7) % 13),
    }));
    let frames;
    function boil(h, rolling) {
      if (!h) return;
      if (frames && rolling && !reduced.matches) {
        g.save();
        g.globalCompositeOperation = "screen";
        for (let j=0;j<5;j++) {
          const u = (boilTime/1950+j*.37)%1;
          const a = j*2.094 + spin*.45 + t*.00014;
          const size = 125 + 55*rolling;
          g.globalAlpha = .67*clamp(5*rolling-j)*Math.sin(Math.PI*u);
          g.drawImage(frames[Math.floor(16*u)],627+170*Math.cos(a)-size*.5,
            504+96*Math.sin(a)-size*.71,size,size);
        }
        g.restore();
      }
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i],
          power = clamp(Math.min(29, h * 41) + rolling * 19 - ((i * 13) % 48));
        if (!power) continue;
        const u = (boilTime / b.period + i * 0.618) % 1,
          burst = clamp((u - 0.8) / 0.2),
          r =
            b.sz * (1.14 + 0.64 * rolling) * (0.36 + 0.86 * u) * (1 + burst * 0.8);
        const x =
            627 + 320 * b.r * Math.cos(b.a + spin * (0.76 - 0.32*b.r)) + 5 * Math.sin(5 * u),
          y = 504 + 210 * b.r * Math.sin(b.a + spin * (0.76 - 0.32*b.r)) - 7 * u;
        g.save();
        g.translate(x, y);
        g.scale(1, 0.8 - 0.32 * burst);
        g.globalAlpha = power * clamp(u * 4) * (1 - burst) * 0.93;
        const c = g.createRadialGradient(-r * 0.34, -r * 0.45, 0, 0, 0, r);
        c.addColorStop(0, "#fffff5");
        c.addColorStop(0.29, "#edfaff55");
        c.addColorStop(0.64, "#24303312");
        c.addColorStop(0.88, "#24303399");
        c.addColorStop(1, "#e7ebd34d");
        g.fillStyle = c;
        g.beginPath();
        g.arc(0, 0, r, 0, tau);
        g.fill();
        g.strokeStyle = "#fff9dcaa";
        g.lineWidth = 2.4;
        g.beginPath();
        g.arc(0, 0, r * 0.91, 0.38, 1.56);
        g.stroke();
        if (burst && rolling) {
          g.globalAlpha = rolling * power * Math.sin(burst * Math.PI) * 0.56;
          g.beginPath();
          g.ellipse(0, 0, r * 1.35, r * 1.35, 0, 0, tau);
          g.stroke();
        }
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
      flame = s.done ? Math.max(0, flame - dt / 1.85) : 1;
      const h = clamp((s.temp - 20) / 100),
        hot = clamp((s.temp - 35) / 72),
        time = t * 0.001;
      const rolling = clamp((s.temp - 72) / 38);
      boilTime += dt * 1000 * (1 + rolling * 1.15);
      mistTime += dt * (9.4 + rolling * 2.7);
      if (s.done && !wasDone) finish = t;
      wasDone = s.done;
      speed += (drag - speed) * (1 - Math.exp(-dt * 5));
      drag *= Math.exp(-dt * 3.4);
      spin += speed * dt;
      const swirl = clamp(Math.abs(speed) / 2.55);
      opacity += ((aim ? 1 : 0) - opacity) * (1 - Math.exp(-dt * (aim?14:4)));
      if (aim) {
        if (!tip) tip = { ...aim };
        const prevX = tip.x,
          prevY = tip.y;
        tip.x = aim.x;
        tip.y = aim.y;
        const dx = tip.x - prevX,
          dy = (tip.y - prevY) / 0.66;
        if (t - lastWake > 83 && Math.hypot(dx, dy) > 1.5) {
          wake.push({
            x: tip.x,
            y: tip.y,
            birth: t,
            a: Math.atan2(dy, dx),
            strength: 0.52 + 0.42 * swirl,
          });
          lastWake = t;
        }
        const handle =
          -0.47 -
          0.00056 * (tip.x - 627) +
          0.00034 * (tip.y - 504) +
          Math.max(-0.06, Math.min(0.06, dx * 0.003));
        tilt += (handle - tilt) * (1 - Math.exp(-dt * 13));
      }
      g.setTransform(size / 1254, 0, 0, size / 1254, 0, 0);
      g.clearRect(0, 0, 1254, 1254);
      const fire = clamp(h*.8+clamp(((s.goal??s.temp)-20)/100)*.8)
      if (fire * flame > 0.005) {
        g.globalAlpha = flame * fire;
        layer("008", Math.floor(t / 82) % 16, 277, 813 + (1-fire)*96, 700, 397 - (1-fire)*96);
        g.globalAlpha = 1;
      }
      draw("001-cauldron", 0, 0, 1254, 1254);
      if (flame * h > 0.005) {
        // Warm reflection on the bronze directly above the flames.
        g.save();
        g.globalCompositeOperation = "source-atop";
        g.globalAlpha =
          flame * fire * (0.42 + 0.04 * Math.sin(time * 13));
        g.translate(627, 1082);
        g.scale(1, 0.52);
        const firelight = g.createRadialGradient(0, 0, 0, 0, 0, 375);
        firelight.addColorStop(0, "#ffaf48");
        firelight.addColorStop(1, "#ec681000");
        g.fillStyle = firelight;
        g.fillRect(-375, -375, 750, 750);
        g.restore();
      }
      g.save();
      clip();
      water(h, swirl, time);
      impacts = impacts.filter((p) => t - p.t < Math.max(1300,p.life));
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
      while (dyes.length && t - dyes[0].start >= 1900)
        color = dyes.shift().color;
      g.globalCompositeOperation = "source-over";
      const blend = dyes.length ? clamp((t - dyes[0].start - 920) / 980) : 0;
      g.globalAlpha = 0.38 * (1 - blend);
      g.fillStyle = color;
      g.fillRect(275, 273, 704, 462);
      if (blend) {
        g.globalAlpha = 0.38 * blend;
        g.fillStyle = dyes[0].color;
        g.fillRect(275, 273, 704, 462);
      }
      for (const d of dyes) {
        const u = clamp((t - d.start) / 1900),
          r = 14 + 860 * u * (0.55 + 0.45 * u);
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
        g.globalAlpha = 0.45 * (1 - u * u);
        g.fillStyle = c;
        g.fillRect(-380, -380, 760, 760);
        g.restore();
      }
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      spoon(true);
      ripples();
      boil(hot * flame, rolling * flame);
      finishWave();
      for (const p of impacts) {
        const age = t - p.t,
          u = clamp(age / p.life);
        if (u < 1 && p.icon?.naturalWidth) {
          g.save();
          g.translate(p.x + Math.sin(u * 3 + spin) * p.float, p.y + u * 14 + Math.cos(spin)*u*9);
          g.rotate(p.angle + u * 0.44);
          g.globalAlpha = (1 - u) ** 1.4 * 0.88;
          const w = p.w * (1 - u * 0.36);
          g.drawImage(p.icon, -w / 2, -w * 0.46, w, w * 0.85);
          g.restore();
        }
        if (age < 1240 && p.tint) {
          const v=age/1240;
          g.save();g.globalAlpha=(1-v)*.58;
          const cloud=g.createRadialGradient(p.x,p.y,0,p.x,p.y,32+140*v);
          cloud.addColorStop(0,p.tint);cloud.addColorStop(1,p.tint+"00");
          g.fillStyle=cloud;g.fillRect(p.x-180,p.y-180,360,360);
          g.strokeStyle="#fff6cd";g.lineWidth=2;g.beginPath();
          g.ellipse(p.x,p.y,p.size*v*.42,p.size*v*.27,0,0,tau);g.stroke();g.restore();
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
      if (hot > 0) steam(hot*(.3+.7*flame), rolling*flame, time);
    }
    const ready = Promise.all(
      ["001", "002", "003", "004", "splash"].map(load),
    ).then(() => {
      if (!alive) return;
      frame(performance.now());
      if (!reduced.matches) prepareFoam().then(list => { if (alive) frames=list; });
      Promise.all(["006", "008"].map(load)).catch(() => {
        if (alive) state().warn?.();
      });
    });
    return {
      reset() {
        wake = [];
        flame = 1;
        wasDone = false;
        finish = -5000;
        impacts = [];
        dyes = [];
        color = state().color;
        spin = speed = drag = opacity = 0;
        aim = tip = null;
      },
      ready,
      get ladle(){return assets["004-ladle"]},
      point,
      inside,
      drop(p, info) {
        impacts.push({ ...p, ...info, t });
      },
      move(p, d = 0) {
        if (!aim) {
          tip = { ...p };
          opacity = 1;
          tilt = -0.47 - 0.00056 * (p.x - 627) + 0.00034 * (p.y - 504);
        }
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
