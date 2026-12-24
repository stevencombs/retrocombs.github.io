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
  var colors = ["red", "gold", "green", "cyan"];

  document.documentElement.classList.add("rc-holiday");

  function bulbCount() {
    var width = header.getBoundingClientRect().width || window.innerWidth;
    return Math.max(14, Math.round(width / 34));
  }

  function buildLights() {
    var lights = document.createElement("div");
    lights.className = "rc-holiday-lights";
    lights.setAttribute("aria-hidden", "true");
    var n = bulbCount();
    for (var i = 0; i < n; i++) {
      var bulb = document.createElement("span");
      bulb.className = "rc-holiday-bulb rc-holiday-bulb--" + colors[i % colors.length];
      lights.appendChild(bulb);
    }
    return lights;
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

  function sparkleGreeting() {
    var greet = document.createElement("div");
    greet.className = "rc-holiday-greet";
    greet.setAttribute("role", "status");
    greet.textContent = "Ho ho ho!";
    header.appendChild(greet);
    var santaRect = santa.getBoundingClientRect();
    var headerRect = header.getBoundingClientRect();
    greet.style.left = Math.round(santaRect.left - headerRect.left + santaRect.width / 2) + "px";
    window.setTimeout(function () {
      clearNode(greet);
      busy = false;
      santa.classList.remove("is-busy");
    }, 1400);
  }

  function burstSnow(layer) {
    var flakes = [];
    for (var i = 0; i < 22; i++) {
      var flake = document.createElement("span");
      flake.className = "rc-holiday-flake";
      flake.style.left = 8 + Math.random() * 84 + "%";
      flake.style.top = 10 + Math.random() * 50 + "%";
      flake.style.setProperty("--dx", Math.round((Math.random() - 0.5) * 70) + "px");
      flake.style.setProperty("--dy", Math.round(18 + Math.random() * 36) + "px");
      flake.style.animationDelay = Math.round(Math.random() * 180) + "ms";
      layer.appendChild(flake);
      flakes.push(flake);
    }
    return flakes;
  }

  function flyBy() {
    var layer = document.createElement("div");
    layer.className = "rc-holiday-flyby";
    layer.setAttribute("aria-hidden", "true");
    var flyer = document.createElement("img");
    flyer.src = santaSrc;
    flyer.alt = "";
    flyer.className = "rc-holiday-flyer";
    layer.appendChild(flyer);
    burstSnow(layer);
    header.appendChild(layer);
    santa.classList.add("is-flying");

    var done = false;
    function finish() {
      if (done) return;
      done = true;
      clearNode(layer);
      santa.classList.remove("is-flying");
      santa.classList.remove("is-busy");
      busy = false;
    }

    flyer.addEventListener("animationend", finish);
    window.setTimeout(finish, 1800);
  }

  santa.addEventListener("click", function () {
    if (busy) return;
    busy = true;
    santa.classList.add("is-busy");
    if (reduceMotion) sparkleGreeting();
    else flyBy();
  });
})();
