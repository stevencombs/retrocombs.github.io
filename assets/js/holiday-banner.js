/* Annual holiday header: Dec 1 through Jan 6, plus ?holiday=1 / ?holiday=0. */
(function () {
  var script = document.currentScript;
  var header = document.querySelector("header.site");
  if (!header) return;

  function queryFlag() {
    var q = window.location.search || "";
    if (/(?:^|[?&])holiday=0(?:&|$)/.test(q)) return "off";
    if (/(?:^|[?&])holiday=1(?:&|$)/.test(q)) return "on";
    return "";
  }

  function inHolidayWindow(now) {
    var month = now.getMonth();
    var day = now.getDate();
    return (month === 11 && day >= 1) || (month === 0 && day <= 6);
  }

  var flag = queryFlag();
  if (flag === "off") return;
  if (flag !== "on" && !inHolidayWindow(new Date())) return;

  var santaSrc = (script && script.getAttribute("data-santa-src")) || "/assets/images/holiday/steven-8bit-santa.png";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var busy = false;
  var sceneActive = false;
  var colors = ["red", "gold", "green", "cyan"];
  var blinkStates = [];
  var scene = null;

  document.documentElement.classList.add("rc-holiday");

  function bulbCount() {
    var width = header.getBoundingClientRect().width || window.innerWidth;
    return Math.max(14, Math.round(width / 34));
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function randInt(min, max) {
    return Math.floor(rand(min, max + 1));
  }

  function stopBulbBlinks() {
    for (var i = 0; i < blinkStates.length; i++) {
      window.clearTimeout(blinkStates[i].timer);
    }
    blinkStates = [];
  }

  function paintBulb(bulb, mode) {
    bulb.classList.remove("is-dim", "is-bright");
    bulb.style.opacity = "";
    bulb.style.filter = "";
    if (mode === "dim") {
      bulb.classList.add("is-dim");
      bulb.style.opacity = String(0.34 + Math.random() * 0.28);
      bulb.style.filter = "brightness(" + (0.42 + Math.random() * 0.28).toFixed(2) + ")";
    } else if (mode === "bright") {
      bulb.classList.add("is-bright");
      bulb.style.filter = "brightness(" + (1.28 + Math.random() * 0.35).toFixed(2) + ")";
    }
  }

  function startBulbBlinks() {
    stopBulbBlinks();
    if (reduceMotion) return;
    var bulbs = lights.querySelectorAll(".rc-holiday-bulb");
    for (var i = 0; i < bulbs.length; i++) {
      (function (bulb) {
        var state = { bulb: bulb, timer: 0 };
        blinkStates.push(state);

        function later(fn, ms) {
          state.timer = window.setTimeout(fn, ms);
        }

        function tick() {
          var roll = Math.random();
          if (roll < 0.46) {
            paintBulb(bulb, "dim");
            later(function () {
              paintBulb(bulb, Math.random() < 0.28 ? "bright" : "on");
              later(tick, randInt(260, 1700));
            }, randInt(90, 520));
          } else if (roll < 0.68) {
            paintBulb(bulb, "bright");
            later(function () {
              paintBulb(bulb, "on");
              later(tick, randInt(180, 1100));
            }, randInt(70, 240));
          } else {
            paintBulb(bulb, "on");
            later(tick, randInt(220, 1500));
          }
        }

        paintBulb(bulb, Math.random() < 0.22 ? "dim" : "on");
        later(tick, randInt(40, 1600));
      })(bulbs[i]);
    }
  }

  function buildLights() {
    var next = document.createElement("div");
    next.className = "rc-holiday-lights";
    next.setAttribute("aria-hidden", "true");
    var n = bulbCount();
    for (var i = 0; i < n; i++) {
      var bulb = document.createElement("span");
      bulb.className = "rc-holiday-bulb rc-holiday-bulb--" + colors[i % colors.length];
      next.appendChild(bulb);
    }
    return next;
  }

  function buildSanta() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rc-holiday-santa";
    btn.setAttribute("aria-label", "Santa Steven: click for a holiday surprise");
    btn.setAttribute("title", "Holiday surprise");
    var img = document.createElement("img");
    img.src = santaSrc;
    img.alt = "";
    img.width = 160;
    img.height = 176;
    img.decoding = "async";
    btn.appendChild(img);
    return btn;
  }

  var lights = buildLights();
  var santa = buildSanta();
  header.appendChild(lights);
  header.appendChild(santa);
  startBulbBlinks();

  function isShown(el) {
    if (!el) return false;
    var style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  }

  function spriteWidth(height) {
    return Math.max(1, Math.round(height * 160 / 176));
  }

  function controlRects() {
    var headerRect = header.getBoundingClientRect();
    var nodes = [
      header.querySelector("a.logo"),
      header.querySelector(".brand"),
      header.querySelector("nav"),
      header.querySelector(".rss-btn"),
      header.querySelector(".rcs-btn"),
      header.querySelector(".menu-btn")
    ];
    var rects = [];
    for (var i = 0; i < nodes.length; i++) {
      if (!isShown(nodes[i])) continue;
      var r = nodes[i].getBoundingClientRect();
      rects.push({
        left: r.left - headerRect.left,
        right: r.right - headerRect.left,
        top: r.top - headerRect.top,
        bottom: r.bottom - headerRect.top
      });
    }
    rects.sort(function (a, b) { return a.left - b.left; });
    return { headerRect: headerRect, rects: rects };
  }

  function gapSlots(headerRect, rects) {
    var slots = [];
    var cursor = 0;
    for (var i = 0; i < rects.length; i++) {
      if (rects[i].left - cursor >= 18) {
        slots.push({ left: cursor, right: rects[i].left, maxHeight: headerRect.height - 8, kind: "gap" });
      }
      cursor = Math.max(cursor, rects[i].right);
    }
    if (headerRect.width - cursor >= 18) {
      slots.push({ left: cursor, right: headerRect.width, maxHeight: headerRect.height - 8, kind: "gap" });
    }
    return slots;
  }

  function underNavSlot(headerRect) {
    var nav = header.querySelector("nav");
    if (!isShown(nav)) return null;
    var r = nav.getBoundingClientRect();
    var band = headerRect.bottom - r.bottom - 1;
    if (band < 22) return null;
    return {
      left: r.left - headerRect.left,
      right: r.right - headerRect.left,
      maxHeight: band,
      kind: "undernav"
    };
  }

  function fitInSlot(slot, desiredHeight) {
    var slotWidth = slot.right - slot.left;
    var pad = slot.kind === "undernav" ? 8 : (slotWidth >= 40 ? 10 : 4);
    var avail = slotWidth - pad;
    if (avail < 14) return null;
    var height = Math.min(desiredHeight, slot.maxHeight);
    var width = spriteWidth(height);
    if (width > avail) {
      height = Math.max(16, Math.floor(avail * 176 / 160));
      width = spriteWidth(height);
    }
    if (width > avail || height > slot.maxHeight) return null;
    return {
      left: slot.left + (slot.right - slot.left - width) / 2,
      width: width,
      height: height,
      kind: slot.kind
    };
  }

  function placeSanta() {
    var measured = controlRects();
    var headerRect = measured.headerRect;
    var compact = headerRect.height <= 68;
    var desired = compact ? 42 : 58;
    var slots = gapSlots(headerRect, measured.rects);
    var under = underNavSlot(headerRect);
    if (under) slots.push(under);

    var best = null;
    for (var i = 0; i < slots.length; i++) {
      var fitted = fitInSlot(slots[i], desired);
      if (!fitted) continue;
      var area = fitted.height * fitted.width;
      var bestArea = best ? best.height * best.width : 0;
      if (!best || area > bestArea + 1) best = fitted;
    }

    if (!best || best.height < 48) {
      var stripePeek = stripePeekSlot(headerRect, measured.rects);
      if (stripePeek && (!best || stripePeek.height > best.height + 1)) best = stripePeek;
    }

    if (!best) {
      santa.style.visibility = "hidden";
      return;
    }

    santa.style.visibility = "visible";
    santa.style.height = Math.round(best.height) + "px";
    santa.style.width = Math.round(best.width) + "px";
    santa.style.left = Math.round(best.left) + "px";
    santa.style.bottom = Math.round(best.bottom || 0) + "px";
  }

  function stripePeekSlot(headerRect, rects) {
    var lowest = 0;
    for (var i = 0; i < rects.length; i++) lowest = Math.max(lowest, rects[i].bottom);
    var nav = header.querySelector("nav");
    var anchorBottom = lowest;
    if (isShown(nav)) anchorBottom = nav.getBoundingClientRect().bottom - headerRect.top;
    var stripes = document.querySelector("body > .stripes");
    var stripeH = stripes ? stripes.getBoundingClientRect().height : 30;
    var maxHeight = headerRect.height - anchorBottom + stripeH - 2;
    if (maxHeight < 28) return null;

    var height = Math.min(48, maxHeight);
    var width = spriteWidth(height);
    var left;
    if (isShown(nav)) {
      var navRect = nav.getBoundingClientRect();
      left = navRect.left - headerRect.left + 12;
    } else {
      left = (headerRect.width - width) / 2;
    }
    left = Math.max(4, Math.min(left, headerRect.width - width - 4));
    var top = anchorBottom;
    var bottom = headerRect.height - (top + height);
    return { left: left, width: width, height: height, bottom: bottom, kind: "stripe" };
  }

  function refreshLights() {
    var needed = bulbCount();
    if (lights.childNodes.length === needed) return;
    var next = buildLights();
    header.replaceChild(next, lights);
    lights = next;
    startBulbBlinks();
  }

  function layout() {
    refreshLights();
    placeSanta();
  }

  layout();
  window.addEventListener("resize", layout);
  if (window.ResizeObserver) {
    new ResizeObserver(layout).observe(header);
  }

  function clearNode(node) {
    if (node && node.parentNode) node.parentNode.removeChild(node);
  }

  function moundProfile(cols, minH, maxH) {
    var heights = [];
    var value = rand(minH + 1, maxH - 1);
    var i;
    for (i = 0; i < cols; i++) {
      value += rand(-1.35, 1.2);
      if (value < minH) value = minH + rand(0, 0.8);
      if (value > maxH) value = maxH - rand(0, 0.8);
      heights.push(value);
    }
    for (i = 1; i < cols - 1; i++) {
      heights[i] = (heights[i - 1] + heights[i] * 2 + heights[i + 1]) / 4;
    }
    return heights;
  }

  function fitCanvas(canvas) {
    var w = window.innerWidth;
    var h = window.innerHeight;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
  }

  function drawDrift(ctx, heights, pixel, fill, cap) {
    var h = ctx.canvas.height;
    for (var i = 0; i < heights.length; i++) {
      var col = Math.max(0, Math.round(heights[i]));
      if (!col) continue;
      var x = i * pixel;
      var top = h - col * pixel;
      ctx.fillStyle = fill;
      ctx.fillRect(x, top, pixel, col * pixel);
      ctx.fillStyle = cap;
      ctx.fillRect(x, top, pixel, pixel);
      if (col > 2 && i % 3 === 0) {
        ctx.fillStyle = "rgba(186, 220, 236, 0.55)";
        ctx.fillRect(x, top + pixel, pixel, pixel);
      }
    }
  }

  function sampleSpriteTops(img, width, height) {
    var probe = document.createElement("canvas");
    probe.width = width;
    probe.height = height;
    var ctx = probe.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, width, height);
    var data = ctx.getImageData(0, 0, width, height).data;
    var tops = [];
    for (var x = 0; x < width; x++) {
      var found = -1;
      for (var y = 0; y < height; y++) {
        if (data[(y * width + x) * 4 + 3] > 70) {
          found = y;
          break;
        }
      }
      tops.push(found);
    }
    return tops;
  }

  function createScene() {
    var root = document.createElement("div");
    root.className = "rc-holiday-scene";
    root.setAttribute("aria-hidden", "true");

    var back = document.createElement("canvas");
    back.className = "rc-holiday-snow-back";
    var front = document.createElement("canvas");
    front.className = "rc-holiday-snow-front";

    var riser = document.createElement("div");
    riser.className = "rc-holiday-riser";
    var img = document.createElement("img");
    img.src = santaSrc;
    img.alt = "";
    img.width = 160;
    img.height = 176;
    img.decoding = "async";
    var cap = document.createElement("canvas");
    cap.className = "rc-holiday-santa-cap";
    riser.appendChild(img);
    riser.appendChild(cap);

    root.appendChild(back);
    root.appendChild(riser);
    root.appendChild(front);
    document.body.appendChild(root);

    return {
      root: root,
      back: back,
      front: front,
      riser: riser,
      img: img,
      cap: cap,
      raf: 0,
      timers: [],
      flakes: [],
      pixel: 4,
      backTarget: [],
      backNow: [],
      frontTarget: [],
      frontNow: [],
      capTops: [],
      capSnow: [],
      started: 0,
      leaving: false
    };
  }

  function sceneTimeout(fn, ms) {
    if (!scene) return 0;
    var id = window.setTimeout(fn, ms);
    scene.timers.push(id);
    return id;
  }

  function clearSceneTimers() {
    if (!scene) return;
    if (scene.raf) {
      window.cancelAnimationFrame(scene.raf);
      scene.raf = 0;
    }
    for (var i = 0; i < scene.timers.length; i++) window.clearTimeout(scene.timers[i]);
    scene.timers = [];
  }

  function santaMetrics() {
    var mobile = window.innerWidth <= 760;
    var height = mobile ? 132 : 176;
    var width = spriteWidth(height);
    var right = mobile ? 10 : Math.max(18, Math.round(window.innerWidth * 0.07));
    var left = window.innerWidth - right - width;
    return { width: width, height: height, left: left, right: right };
  }

  function seedFlakes(count) {
    var flakes = [];
    var sizes = [2, 3, 4];
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: sizes[i % sizes.length],
        vy: rand(0.55, 1.55),
        vx: rand(-0.28, 0.28),
        wobble: rand(0, Math.PI * 2)
      });
    }
    return flakes;
  }

  function resetDrifts() {
    var pixel = scene.pixel;
    var cols = Math.ceil(window.innerWidth / pixel);
    var metrics = santaMetrics();
    scene.backTarget = moundProfile(cols, 8, window.innerWidth <= 760 ? 17 : 22);
    scene.backNow = [];
    scene.frontTarget = [];
    scene.frontNow = [];
    var i;
    for (i = 0; i < cols; i++) {
      scene.backNow.push(0);
      var x = i * pixel + pixel / 2;
      var inFront = x >= metrics.left - 10 && x <= metrics.left + metrics.width + 10;
      if (inFront) {
        var center = metrics.left + metrics.width * 0.52;
        var dist = Math.abs(x - center) / (metrics.width * 0.72);
        var peak = (window.innerWidth <= 760 ? 13 : 17) * Math.max(0.22, 1 - dist * dist);
        scene.frontTarget.push(peak + rand(-0.8, 1.1));
      } else {
        scene.frontTarget.push(0);
      }
      scene.frontNow.push(0);
    }
  }

  function resetCapSnow() {
    var metrics = santaMetrics();
    scene.cap.width = metrics.width;
    scene.cap.height = metrics.height;
    scene.capTops = sampleSpriteTops(scene.img, metrics.width, metrics.height);
    scene.capSnow = [];
    for (var i = 0; i < metrics.width; i++) scene.capSnow.push(0);
  }

  function drawScene(progress) {
    var backCtx = scene.back.getContext("2d");
    var frontCtx = scene.front.getContext("2d");
    var capCtx = scene.cap.getContext("2d");
    backCtx.imageSmoothingEnabled = false;
    frontCtx.imageSmoothingEnabled = false;
    capCtx.imageSmoothingEnabled = false;
    backCtx.clearRect(0, 0, scene.back.width, scene.back.height);
    frontCtx.clearRect(0, 0, scene.front.width, scene.front.height);
    capCtx.clearRect(0, 0, scene.cap.width, scene.cap.height);

    var i;
    for (i = 0; i < scene.flakes.length; i++) {
      var flake = scene.flakes[i];
      backCtx.fillStyle = flake.size === 4 ? "#ffffff" : "#eef8ff";
      backCtx.fillRect(Math.round(flake.x), Math.round(flake.y), flake.size, flake.size);
    }

    drawDrift(backCtx, scene.backNow, scene.pixel, "#f4fbff", "#ffffff");
    drawDrift(frontCtx, scene.frontNow, scene.pixel, "#ffffff", "#f7fdff");

    var metrics = santaMetrics();
    for (i = 0; i < scene.capSnow.length; i++) {
      var pile = Math.round(scene.capSnow[i]);
      var top = scene.capTops[i];
      if (top < 0 || pile <= 0) continue;
      var hatBand = top < metrics.height * 0.42;
      var shoulderBand = top >= metrics.height * 0.34 && top < metrics.height * 0.62;
      if (!hatBand && !shoulderBand) continue;
      var snowH = hatBand ? pile + 1 : pile;
      capCtx.fillStyle = "#ffffff";
      capCtx.fillRect(i, Math.max(0, top - snowH), 2, snowH + 1);
      capCtx.fillStyle = "#e7f5ff";
      capCtx.fillRect(i, Math.max(0, top - snowH), 2, 1);
    }

  }

  function hatCap(i) {
    var metrics = santaMetrics();
    var top = scene.capTops[i];
    if (top < 0) return 0;
    return top < metrics.height * 0.42 ? 8 : 5;
  }

  function growToward(now, target, amount) {
    for (var i = 0; i < now.length; i++) {
      if (now[i] < target[i]) now[i] = Math.min(target[i], now[i] + amount * (0.55 + Math.random() * 0.7));
    }
  }

  function landFlake(flake) {
    var col = Math.max(0, Math.min(scene.backNow.length - 1, Math.floor(flake.x / scene.pixel)));
    if (scene.backNow[col] < scene.backTarget[col] + 1.4) {
      scene.backNow[col] += 0.18;
      if (col > 0) scene.backNow[col - 1] += 0.06;
      if (col < scene.backNow.length - 1) scene.backNow[col + 1] += 0.06;
    }
    var metrics = santaMetrics();
    if (flake.x >= metrics.left && flake.x <= metrics.left + metrics.width) {
      var sx = Math.max(0, Math.min(scene.capSnow.length - 1, Math.round(flake.x - metrics.left)));
      if (scene.capTops[sx] >= 0) scene.capSnow[sx] = Math.min(8, scene.capSnow[sx] + 0.55);
      if (scene.frontNow[col] < scene.frontTarget[col] + 1.2) scene.frontNow[col] += 0.16;
    }
  }

  function stepSnow() {
    if (!scene || scene.leaving) return;
    var h = window.innerHeight;
    var w = window.innerWidth;
    for (var i = 0; i < scene.flakes.length; i++) {
      var flake = scene.flakes[i];
      flake.wobble += 0.035;
      flake.x += flake.vx + Math.sin(flake.wobble) * 0.18;
      flake.y += flake.vy;
      if (flake.x < -4) flake.x = w + 2;
      if (flake.x > w + 4) flake.x = -2;
      if (flake.y >= h - 6) {
        landFlake(flake);
        flake.y = -rand(4, 40);
        flake.x = Math.random() * w;
        flake.vx = rand(-0.28, 0.28);
      }
    }
    var elapsed = (Date.now() - scene.started) / 1000;
    var grow = elapsed < 1.1 ? 0.035 : 0.055;
    growToward(scene.backNow, scene.backTarget, grow);
    growToward(scene.frontNow, scene.frontTarget, grow * 0.9);
    for (i = 0; i < scene.capSnow.length; i++) {
      if (scene.capTops[i] < 0) continue;
      var metrics = santaMetrics();
      var top = scene.capTops[i];
      if (top < metrics.height * 0.42 || (top >= metrics.height * 0.34 && top < metrics.height * 0.62)) {
        scene.capSnow[i] = Math.min(hatCap(i), scene.capSnow[i] + 0.028);
      }
    }
    drawScene(Math.min(1, elapsed / 7));
    scene.raf = window.requestAnimationFrame(stepSnow);
  }

  function finishSceneCleanup() {
    clearSceneTimers();
    if (scene) {
      window.removeEventListener("resize", onSceneResize);
      clearNode(scene.root);
    }
    scene = null;
    sceneActive = false;
    busy = false;
    santa.classList.remove("is-busy");
    santa.setAttribute("aria-label", "Santa Steven: click for a holiday surprise");
    santa.setAttribute("title", "Holiday surprise");
  }

  function dismissScene() {
    if (!scene || scene.leaving) return;
    scene.leaving = true;
    sceneActive = false;
    clearSceneTimers();
    scene.root.classList.add("is-leaving");
    scene.root.classList.remove("is-up");
    sceneTimeout(finishSceneCleanup, reduceMotion ? 420 : 900);
  }

  function onSceneResize() {
    if (!scene || scene.leaving) return;
    fitCanvas(scene.back);
    fitCanvas(scene.front);
    resetDrifts();
    if (scene.img.complete) resetCapSnow();
    if (reduceMotion) drawStaticCameo();
  }

  function drawStaticCameo() {
    var i;
    for (i = 0; i < scene.backNow.length; i++) {
      scene.backNow[i] = scene.backTarget[i];
      scene.frontNow[i] = scene.frontTarget[i];
    }
    for (i = 0; i < scene.capSnow.length; i++) {
      if (scene.capTops[i] >= 0) scene.capSnow[i] = hatCap(i);
    }
    scene.flakes = seedFlakes(Math.max(18, Math.round(window.innerWidth / 28)));
    for (i = 0; i < scene.flakes.length; i++) {
      scene.flakes[i].y = rand(20, window.innerHeight - 80);
    }
    drawScene(1);
  }

  function startScene() {
    scene = createScene();
    sceneActive = true;
    santa.classList.add("is-busy");
    santa.setAttribute("aria-label", "Santa Steven: click to end the holiday surprise");
    santa.setAttribute("title", "End holiday surprise");
    fitCanvas(scene.back);
    fitCanvas(scene.front);
    resetDrifts();
    scene.flakes = seedFlakes(Math.max(36, Math.round(window.innerWidth / 16)));
    window.addEventListener("resize", onSceneResize);

    function afterSprite() {
      if (!scene) return;
      resetCapSnow();
      if (reduceMotion) {
        scene.root.classList.add("is-up", "is-static");
        drawStaticCameo();
        sceneTimeout(dismissScene, 2800);
        return;
      }
      scene.started = Date.now();
      window.requestAnimationFrame(function () {
        if (scene) scene.root.classList.add("is-up");
      });
      scene.raf = window.requestAnimationFrame(stepSnow);
      sceneTimeout(dismissScene, 9000);
    }

    if (scene.img.complete && scene.img.naturalWidth) afterSprite();
    else scene.img.addEventListener("load", afterSprite);
  }

  santa.addEventListener("click", function () {
    if (sceneActive) {
      dismissScene();
      return;
    }
    if (busy) return;
    busy = true;
    startScene();
  });
})();
