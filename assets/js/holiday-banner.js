/* Annual holiday header.
   Schedule lives in HOLIDAY_SCHEDULE so the dates stay easy to change.
   Christmas: Dec 1 through Dec 30. New Year: Dec 31 through Jan 15.
   Uses the visitor's local date. Preview: ?holiday=christmas | newyear | off.
   Legacy ?holiday=1 / ?holiday=0 still force the dated mode on or off. */
(function () {
  var script = document.currentScript;
  var header = document.querySelector("header.site");
  if (!header) return;

  var HOLIDAY_SCHEDULE = {
    christmas: { startMonth: 12, startDay: 1, endMonth: 12, endDay: 30 },
    newyear: { startMonth: 12, startDay: 31, endMonth: 1, endDay: 15 }
  };

  function monthDayValue(month, day) {
    return month * 100 + day;
  }

  function inScheduleRange(month, day, range) {
    var now = monthDayValue(month, day);
    var start = monthDayValue(range.startMonth, range.startDay);
    var end = monthDayValue(range.endMonth, range.endDay);
    if (start <= end) return now >= start && now <= end;
    return now >= start || now <= end;
  }

  function scheduledMode(now) {
    var month = now.getMonth() + 1;
    var day = now.getDate();
    if (inScheduleRange(month, day, HOLIDAY_SCHEDULE.newyear)) return "newyear";
    if (inScheduleRange(month, day, HOLIDAY_SCHEDULE.christmas)) return "christmas";
    return "off";
  }

  function queryMode() {
    var q = window.location.search || "";
    var match = /(?:^|[?&])holiday=([^&]*)/.exec(q);
    if (!match) return "";
    var value = decodeURIComponent(match[1] || "").toLowerCase();
    if (value === "off" || value === "0") return "off";
    if (value === "newyear") return "newyear";
    if (value === "christmas") return "christmas";
    if (value === "1" || value === "on") {
      var dated = scheduledMode(new Date());
      return dated === "off" ? "christmas" : dated;
    }
    return "";
  }

  function snowSimEnabled() {
    return /(?:^|[?&])snowsim=1(?:&|$)/.test(window.location.search || "");
  }

  var mode = queryMode() || scheduledMode(new Date());
  if (mode !== "christmas" && mode !== "newyear") return;

  var isNewYear = mode === "newyear";
  var santaSrc = isNewYear
    ? ((script && script.getAttribute("data-newyear-src")) || "/assets/images/holiday/new-year-steven-f1.png")
    : ((script && script.getAttribute("data-santa-src")) || "/assets/images/holiday/steven-8bit-santa.png");
  var greetSrc = (script && script.getAttribute("data-newyear-greet-src")) || "/assets/images/holiday/happy-new-year-greeting.png";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var busy = false;
  var sceneActive = false;
  var colors = isNewYear ? ["blue", "white"] : ["red", "gold", "green", "cyan"];
  var blinkStates = [];
  var scene = null;
  var greetEl = null;
  var spriteName = isNewYear ? "New Year Steven" : "Santa Steven";
  var greetText = isNewYear ? "Happy New Year!" : "Ho ho ho!";
  var newYearFrames = [];
  var spriteFrame = 0;
  var spriteTimer = 0;
  var spriteImgs = [];

  document.documentElement.classList.add("rc-holiday");
  if (isNewYear) document.documentElement.classList.add("rc-holiday-newyear");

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

  function newYearFrameSrc(index) {
    return santaSrc.replace(/f1\.png(?=$|\?)/, "f" + (index + 1) + ".png");
  }

  function preloadNewYearFrames() {
    if (!isNewYear) return;
    for (var i = 0; i < 4; i++) {
      var src = newYearFrameSrc(i);
      newYearFrames.push(src);
      var preload = new Image();
      preload.src = src;
    }
  }

  function paintSpriteFrame() {
    if (!isNewYear || !newYearFrames.length) return;
    var src = newYearFrames[spriteFrame];
    for (var i = 0; i < spriteImgs.length; i++) {
      if (spriteImgs[i]) spriteImgs[i].src = src;
    }
  }

  function stopSpriteLoop() {
    if (spriteTimer) {
      window.clearInterval(spriteTimer);
      spriteTimer = 0;
    }
  }

  function startSpriteLoop() {
    stopSpriteLoop();
    if (!isNewYear || reduceMotion || newYearFrames.length < 4) {
      spriteFrame = 0;
      paintSpriteFrame();
      return;
    }
    spriteTimer = window.setInterval(function () {
      if (document.hidden) return;
      spriteFrame = (spriteFrame + 1) % newYearFrames.length;
      paintSpriteFrame();
    }, 150);
  }

  function trackSpriteImg(img) {
    spriteImgs.push(img);
    if (isNewYear) img.src = newYearFrames[spriteFrame] || santaSrc;
  }

  function buildSanta() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rc-holiday-santa";
    btn.setAttribute("aria-label", spriteName + ": click for a holiday surprise");
    btn.setAttribute("title", "Holiday surprise");
    var img = document.createElement("img");
    img.src = santaSrc;
    img.alt = "";
    img.width = 160;
    img.height = 176;
    img.decoding = "async";
    btn.appendChild(img);
    trackSpriteImg(img);
    return btn;
  }

  function clearGreeting() {
    if (greetEl && greetEl.parentNode) greetEl.parentNode.removeChild(greetEl);
    greetEl = null;
  }

  function placeGreeting() {
    if (!greetEl || !scene || !scene.riser) return;
    var riser = scene.riser.getBoundingClientRect();
    var greetW = greetEl.offsetWidth || 168;
    var greetH = greetEl.offsetHeight || 22;
    var left = riser.left + riser.width / 2;
    left = Math.max(greetW / 2 + 8, Math.min(left, window.innerWidth - greetW / 2 - 8));
    var bottom = window.innerHeight - riser.top + 8;
    var maxBottom = window.innerHeight - ((scene.ceilingY || 0) + greetH + 8);
    if (bottom > maxBottom) bottom = Math.max(8, maxBottom);
    greetEl.style.left = Math.round(left) + "px";
    greetEl.style.bottom = Math.round(bottom) + "px";
  }

  function showGreeting() {
    if (!scene || !scene.root) return;
    clearGreeting();
    greetEl = document.createElement("div");
    greetEl.className = "rc-holiday-greet";
    greetEl.setAttribute("role", "status");
    if (isNewYear) {
      var greetImg = document.createElement("img");
      greetImg.src = greetSrc;
      greetImg.alt = "Happy New Year!";
      greetImg.width = 610;
      greetImg.height = 50;
      greetImg.decoding = "async";
      greetEl.appendChild(greetImg);
      greetImg.addEventListener("load", placeGreeting);
    } else {
      greetEl.textContent = greetText;
    }
    scene.root.appendChild(greetEl);
    placeGreeting();
    window.requestAnimationFrame(placeGreeting);
  }

  preloadNewYearFrames();
  var lights = buildLights();
  var santa = buildSanta();
  header.appendChild(lights);
  header.appendChild(santa);
  startBulbBlinks();
  startSpriteLoop();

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
    placeGreeting();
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
    var span = Math.max(0.2, maxH - minH);
    var value = minH + span * 0.5;
    var i;
    for (i = 0; i < cols; i++) {
      value += rand(-span * 0.18, span * 0.16);
      if (value < minH) value = minH + span * rand(0, 0.18);
      if (value > maxH) value = maxH - span * rand(0, 0.18);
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
      var ceiling = scene && scene.ceilingY ? scene.ceilingY : 0;
      if (top < ceiling) {
        col = Math.max(0, Math.round((h - ceiling) / pixel));
        top = h - col * pixel;
        if (!col) continue;
      }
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
    trackSpriteImg(img);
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
      backNow: [],
      frontNow: [],
      capJitter: [],
      riseRate: [],
      dune: [],
      bumps: [],
      level: 0,
      duneAmp: 10,
      capTops: [],
      capSnow: [],
      ceilingY: 0,
      maxUnits: 0,
      santaRide: 0,
      started: 0,
      frame: 0,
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

  function lightsCeilingY() {
    var bar = lights || document.querySelector(".rc-holiday-lights");
    if (bar) {
      var rect = bar.getBoundingClientRect();
      if (rect.height || rect.bottom) return rect.bottom;
    }
    var headerRect = header.getBoundingClientRect();
    return headerRect.bottom;
  }

  function measureCeiling() {
    if (!scene) return;
    scene.ceilingY = lightsCeilingY();
    var avail = Math.max(0, window.innerHeight - scene.ceilingY - 2);
    scene.maxUnits = avail / scene.pixel;
  }

  function columnCap(i) {
    var valley = scene.capJitter[i] || 0;
    return Math.max(0, scene.maxUnits - valley);
  }

  function duneHeight(i) {
    var dune = scene.dune[i] || 0;
    var amp = scene.duneAmp || 0;
    return scene.level + dune * amp;
  }

  function flakeCount() {
    return Math.max(26, Math.round(window.innerWidth / 24));
  }

  function spawnFlakeY() {
    var top = Math.max(0, (scene && scene.ceilingY) || lightsCeilingY());
    return top + rand(2, 28);
  }

  function seedFlakes(count) {
    var flakes = [];
    var sizes = [2, 3, 4];
    var top = Math.max(8, lightsCeilingY());
    var floor = window.innerHeight - 10;
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: rand(top + 4, Math.max(top + 12, floor)),
        size: sizes[i % sizes.length],
        vy: rand(0.16, 0.38),
        vx: rand(-0.12, 0.12),
        wobble: rand(0, Math.PI * 2)
      });
    }
    return flakes;
  }

  function resampleHeights(prev, cols) {
    var next = [];
    var i;
    if (!prev || !prev.length) {
      for (i = 0; i < cols; i++) next.push(0);
      return next;
    }
    if (prev.length === cols) return prev.slice();
    for (i = 0; i < cols; i++) {
      var src = (i + 0.5) * prev.length / cols - 0.5;
      var left = Math.max(0, Math.min(prev.length - 1, Math.floor(src)));
      var right = Math.max(0, Math.min(prev.length - 1, left + 1));
      var t = src - left;
      next.push(prev[left] * (1 - t) + prev[right] * t);
    }
    return next;
  }

  function resetDrifts(preserve) {
    var pixel = scene.pixel;
    var cols = Math.ceil(window.innerWidth / pixel);
    var prevBack = preserve ? scene.backNow : null;
    var prevFront = preserve ? scene.frontNow : null;
    var prevDune = preserve ? scene.dune : null;
    var prevBumps = preserve ? scene.bumps : null;
    var i;
    measureCeiling();
    scene.backNow = resampleHeights(prevBack, cols);
    scene.frontNow = resampleHeights(prevFront, cols);
    scene.dune = resampleHeights(prevDune, cols);
    scene.bumps = resampleHeights(prevBumps, cols);
    scene.capJitter = [];
    scene.riseRate = [];
    if (!preserve) {
      scene.level = 1.6;
      scene.duneAmp = window.innerWidth <= 760 ? 8 : 11;
      scene.dune = moundProfile(cols, 0.08, 1);
      var peak = 0.08;
      for (i = 0; i < cols; i++) peak = Math.max(peak, scene.dune[i]);
      for (i = 0; i < cols; i++) {
        scene.dune[i] = scene.dune[i] / peak;
        scene.bumps[i] = 0;
        scene.backNow[i] = duneHeight(i);
      }
    } else if (!scene.dune.length) {
      scene.dune = moundProfile(cols, 0.08, 1);
    }
    var maxValley = window.innerWidth <= 760 ? 14 : 18;
    for (i = 0; i < cols; i++) {
      var dune = scene.dune[i] || 0;
      scene.capJitter.push((1 - dune) * maxValley);
      scene.riseRate.push(rand(0.0032, 0.0074));
      if (!preserve) scene.backNow[i] = Math.min(columnCap(i), duneHeight(i) + (scene.bumps[i] || 0));
      else scene.backNow[i] = Math.min(scene.backNow[i], columnCap(i));
      scene.frontNow[i] = Math.min(scene.frontNow[i] || 0, columnCap(i));
    }
    syncFrontDrift();
  }

  function santaColumnRange() {
    var metrics = santaMetrics();
    var pixel = scene.pixel;
    return {
      metrics: metrics,
      start: Math.max(0, Math.floor((metrics.left - 10) / pixel)),
      end: Math.min(scene.backNow.length - 1, Math.ceil((metrics.left + metrics.width + 10) / pixel))
    };
  }

  function syncFrontDrift() {
    if (!scene) return;
    var range = santaColumnRange();
    var metrics = range.metrics;
    var pixel = scene.pixel;
    var i;
    for (i = 0; i < scene.frontNow.length; i++) {
      if (i < range.start || i > range.end) {
        scene.frontNow[i] = 0;
        continue;
      }
      var x = i * pixel + pixel / 2;
      var center = metrics.left + metrics.width * 0.52;
      var dist = Math.abs(x - center) / (metrics.width * 0.72);
      var peak = (window.innerWidth <= 760 ? 8 : 11) * Math.max(0.18, 1 - dist * dist);
      var rideUnits = (scene.santaRide || 0) / pixel;
      var cover = 5.5 + peak * 0.42;
      scene.frontNow[i] = Math.min(columnCap(i), rideUnits + cover);
    }
  }

  function rideSanta() {
    if (!scene || !scene.riser) return;
    var range = santaColumnRange();
    var mid = Math.max(0, Math.min(scene.backNow.length - 1, Math.round((range.metrics.left + range.metrics.width * 0.5) / scene.pixel)));
    var driftPx = (scene.backNow[mid] || 0) * scene.pixel;
    var maxBottom = Math.max(0, window.innerHeight - scene.ceilingY - range.metrics.height - 16);
    var bottom = Math.min(Math.max(0, driftPx - 10), maxBottom);
    scene.santaRide = bottom;
    scene.riser.style.bottom = Math.round(bottom) + "px";
    syncFrontDrift();
    placeGreeting();
  }

  function fillTallDrift() {
    if (!scene) return;
    measureCeiling();
    scene.duneAmp = window.innerWidth <= 760 ? 16 : 22;
    scene.level = Math.max(0, scene.maxUnits - scene.duneAmp);
    var i;
    for (i = 0; i < scene.backNow.length; i++) {
      scene.bumps[i] = rand(0, 1.6);
      scene.backNow[i] = Math.min(columnCap(i), duneHeight(i) + scene.bumps[i]);
    }
    syncFrontDrift();
    rideSanta();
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
    drawDrift(frontCtx, scene.frontNow, scene.pixel, "#f4fbff", "#ffffff");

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

  function addSnow(col, amount) {
    if (col < 0 || col >= scene.backNow.length) return;
    scene.bumps[col] = Math.min(4.5, (scene.bumps[col] || 0) + amount);
  }

  function landFlake(flake) {
    var col = Math.max(0, Math.min(scene.backNow.length - 1, Math.floor(flake.x / scene.pixel)));
    addSnow(col, 0.07);
    addSnow(col - 1, 0.028);
    addSnow(col + 1, 0.028);
    addSnow(col - 2, 0.01);
    addSnow(col + 2, 0.01);
    var metrics = santaMetrics();
    if (flake.x >= metrics.left && flake.x <= metrics.left + metrics.width) {
      var sx = Math.max(0, Math.min(scene.capSnow.length - 1, Math.round(flake.x - metrics.left)));
      if (scene.capTops[sx] >= 0) scene.capSnow[sx] = Math.min(8, scene.capSnow[sx] + 0.22);
    }
  }

  function surfaceY(flake) {
    var col = Math.max(0, Math.min(scene.backNow.length - 1, Math.floor(flake.x / scene.pixel)));
    return window.innerHeight - scene.backNow[col] * scene.pixel;
  }

  function settleDrifts() {
    var i;
    var cols = scene.backNow.length;
    var peakCap = scene.maxUnits;
    if (scene.level < peakCap) {
      scene.level = Math.min(peakCap, scene.level + 0.0046);
      scene.duneAmp = Math.min(window.innerWidth <= 760 ? 16 : 22, scene.duneAmp + 0.0038);
    }
    for (i = 0; i < cols; i++) {
      scene.bumps[i] = Math.max(0, (scene.bumps[i] || 0) - 0.004);
      var target = Math.min(columnCap(i), duneHeight(i) + scene.bumps[i]);
      if (scene.backNow[i] < target) scene.backNow[i] = Math.min(target, scene.backNow[i] + 0.045);
      else scene.backNow[i] = Math.max(target, scene.backNow[i] - 0.01);
      scene.backNow[i] = Math.min(columnCap(i), scene.backNow[i]);
    }
    syncFrontDrift();
  }

  function recycleFlake(flake, w) {
    flake.y = spawnFlakeY();
    flake.x = Math.random() * w;
    flake.vx = rand(-0.12, 0.12);
    flake.vy = rand(0.16, 0.38);
  }

  function stepSnow() {
    if (!scene || scene.leaving) return;
    if (document.hidden) {
      scene.raf = 0;
      return;
    }
    var h = window.innerHeight;
    var w = window.innerWidth;
    var i;
    scene.frame += 1;
    if (scene.frame % 30 === 1) measureCeiling();
    for (i = 0; i < scene.flakes.length; i++) {
      var flake = scene.flakes[i];
      flake.wobble += 0.016;
      flake.x += flake.vx + Math.sin(flake.wobble) * 0.09;
      flake.y += flake.vy;
      if (flake.x < -4) flake.x = w + 2;
      if (flake.x > w + 4) flake.x = -2;
      if (flake.y < scene.ceilingY) flake.y = scene.ceilingY + 1;
      if (flake.y + flake.size >= surfaceY(flake) || flake.y >= h - 2) {
        landFlake(flake);
        recycleFlake(flake, w);
      }
    }
    settleDrifts();
    rideSanta();
    for (i = 0; i < scene.capSnow.length; i++) {
      if (scene.capTops[i] < 0) continue;
      var metrics = santaMetrics();
      var top = scene.capTops[i];
      if (top < metrics.height * 0.42 || (top >= metrics.height * 0.34 && top < metrics.height * 0.62)) {
        scene.capSnow[i] = Math.min(hatCap(i), scene.capSnow[i] + 0.008);
      }
    }
    drawScene(1);
    scene.raf = window.requestAnimationFrame(stepSnow);
  }

  function onSceneVisibility() {
    if (!scene || scene.leaving || reduceMotion) return;
    if (document.hidden) {
      if (scene.raf) {
        window.cancelAnimationFrame(scene.raf);
        scene.raf = 0;
      }
      return;
    }
    if (!scene.raf) scene.raf = window.requestAnimationFrame(stepSnow);
  }

  function finishSceneCleanup() {
    clearSceneTimers();
    if (scene) {
      window.removeEventListener("resize", onSceneResize);
      document.removeEventListener("visibilitychange", onSceneVisibility);
      spriteImgs = spriteImgs.filter(function (img) { return img !== scene.img; });
      clearNode(scene.root);
    }
    scene = null;
    sceneActive = false;
    busy = false;
    santa.classList.remove("is-busy");
    santa.setAttribute("aria-label", spriteName + ": click for a holiday surprise");
    santa.setAttribute("title", "Holiday surprise");
    clearGreeting();
  }

  function dismissScene() {
    if (!scene || scene.leaving) return;
    scene.leaving = true;
    sceneActive = false;
    clearSceneTimers();
    if (scene.riser) scene.riser.style.bottom = "0px";
    scene.root.classList.add("is-leaving");
    scene.root.classList.remove("is-up");
    sceneTimeout(finishSceneCleanup, reduceMotion ? 420 : 900);
  }

  function onSceneResize() {
    if (!scene || scene.leaving) return;
    fitCanvas(scene.back);
    fitCanvas(scene.front);
    resetDrifts(true);
    if (scene.img.complete) resetCapSnow();
    rideSanta();
    if (reduceMotion) drawStaticCameo();
    else drawScene(1);
  }

  function drawStaticCameo() {
    var i;
    measureCeiling();
    scene.level = 7;
    scene.duneAmp = window.innerWidth <= 760 ? 8 : 11;
    for (i = 0; i < scene.backNow.length; i++) {
      scene.backNow[i] = Math.min(columnCap(i), duneHeight(i));
    }
    syncFrontDrift();
    for (i = 0; i < scene.capSnow.length; i++) {
      if (scene.capTops[i] >= 0) scene.capSnow[i] = hatCap(i);
    }
    scene.flakes = seedFlakes(Math.max(16, Math.round(window.innerWidth / 32)));
    for (i = 0; i < scene.flakes.length; i++) {
      scene.flakes[i].y = rand(scene.ceilingY + 12, window.innerHeight - 80);
    }
    rideSanta();
    drawScene(1);
  }

  function startScene() {
    scene = createScene();
    sceneActive = true;
    santa.classList.add("is-busy");
    santa.setAttribute("aria-label", spriteName + ": click to end the holiday surprise");
    santa.setAttribute("title", "End holiday surprise");
    showGreeting();
    fitCanvas(scene.back);
    fitCanvas(scene.front);
    resetDrifts(false);
    scene.flakes = seedFlakes(flakeCount());
    window.addEventListener("resize", onSceneResize);
    document.addEventListener("visibilitychange", onSceneVisibility);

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
      if (snowSimEnabled()) fillTallDrift();
      rideSanta();
      scene.raf = window.requestAnimationFrame(stepSnow);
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
