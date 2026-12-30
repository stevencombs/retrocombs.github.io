(function () {
  var DESKTOP = "(min-width: 1024px)";
  var prose = document.querySelector("article.post-window .prose");
  var rail = document.querySelector(".post-main aside.rail");
  var card = document.getElementById("post-links-card");
  var cardBody = document.getElementById("post-links-card-body");
  if (!prose || !rail || !card || !cardBody) return;

  var slots = [];
  var movedIds = [];
  var desktopQuery = window.matchMedia(DESKTOP);

  function headingText(el) {
    return (el.textContent || "")
      .replace(/\s+/g, " ")
      .replace(/[:#]+$/g, "")
      .trim()
      .toLowerCase();
  }

  function isLinksHeading(el) {
    if (!el || !/^H[23]$/.test(el.tagName)) return false;
    var text = headingText(el);
    if (!text) return false;
    if (
      text === "links" ||
      text === "additional links" ||
      text === "affiliate links" ||
      text === "related links" ||
      text === "recommended links" ||
      text === "video mention links"
    ) {
      return true;
    }
    return (
      text.indexOf("links mentioned") === 0 ||
      text.indexOf("links in this") === 0 ||
      text.indexOf("links from") === 0 ||
      text.indexOf("links for this") === 0
    );
  }

  function isDisclosure(node) {
    if (!node || node.nodeType !== 1) return false;
    if (node.tagName !== "P" && node.tagName !== "BLOCKQUOTE") return false;
    var text = (node.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    if (text.indexOf("disclosure") === -1) return false;
    return (
      text.indexOf("commission") !== -1 ||
      text.indexOf("amazon associate") !== -1 ||
      text.indexOf("affiliate") !== -1
    );
  }

  function isStopHeading(node, startLevel) {
    if (!node || node.nodeType !== 1 || !/^H[1-6]$/.test(node.tagName)) return false;
    var level = Number(node.tagName.charAt(1));
    return level <= startLevel;
  }

  function collectSection(heading) {
    var startLevel = Number(heading.tagName.charAt(1));
    var nodes = [heading];
    var next = heading.nextElementSibling;
    while (next && !isStopHeading(next, startLevel)) {
      nodes.push(next);
      next = next.nextElementSibling;
    }
    return nodes;
  }

  function collectMovable() {
    var headings = prose.querySelectorAll("h2, h3");
    var claimed = [];
    var movable = [];
    var i;
    var j;

    function alreadyClaimed(node) {
      return claimed.indexOf(node) !== -1;
    }

    for (i = 0; i < headings.length; i++) {
      var heading = headings[i];
      if (!isLinksHeading(heading) || alreadyClaimed(heading)) continue;
      var section = collectSection(heading);
      for (j = 0; j < section.length; j++) claimed.push(section[j]);
      for (j = 0; j < section.length; j++) {
        var node = section[j];
        if (node.tagName === "HR") continue;
        if (node.classList && node.classList.contains("rc-ad")) continue;
        if (isDisclosure(node)) continue;
        movable.push(node);
      }
    }
    return movable;
  }

  function tocItems() {
    var items = [];
    var blocks = prose.querySelectorAll("h2, p, strong");
    var i;
    for (i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      var label = headingText(block);
      if (label !== "table of contents" && label.indexOf("table of contents") !== 0) continue;
      var list = block.tagName === "STRONG" ? block.parentNode.nextElementSibling : block.nextElementSibling;
      while (list && list.tagName !== "UL" && list.tagName !== "OL") {
        if (/^H[1-6]$/.test(list.tagName)) {
          list = null;
          break;
        }
        list = list.nextElementSibling;
      }
      if (!list) continue;
      var links = list.querySelectorAll("a[href^='#']");
      var j;
      for (j = 0; j < links.length; j++) items.push(links[j].parentNode);
    }
    return items;
  }

  function setTocHidden(hidden) {
    var items = tocItems();
    var i;
    for (i = 0; i < items.length; i++) {
      var item = items[i];
      var link = item.querySelector("a[href^='#']");
      if (!link) continue;
      var id = (link.getAttribute("href") || "").slice(1);
      if (movedIds.indexOf(id) === -1) continue;
      if (hidden) item.setAttribute("hidden", "");
      else item.removeAttribute("hidden");
    }
  }

  function rememberIds(nodes) {
    var ids = [];
    var i;
    for (i = 0; i < nodes.length; i++) {
      if (nodes[i].id) ids.push(nodes[i].id);
      var nested = nodes[i].querySelectorAll("[id]");
      var j;
      for (j = 0; j < nested.length; j++) ids.push(nested[j].id);
    }
    return ids;
  }

  function hideBareLinksHeadings() {
    var headings = cardBody.querySelectorAll("h2");
    var i;
    for (i = 0; i < headings.length; i++) {
      if (headingText(headings[i]) === "links") headings[i].classList.add("post-links-card-parent");
    }
  }

  function cardHasAffiliateLinks() {
    var headings = cardBody.querySelectorAll("h2, h3");
    var i;
    for (i = 0; i < headings.length; i++) {
      if (headingText(headings[i]) === "affiliate links") return true;
    }
    var links = cardBody.querySelectorAll("a[href]");
    for (i = 0; i < links.length; i++) {
      var rel = (links[i].getAttribute("rel") || "").toLowerCase();
      var href = (links[i].getAttribute("href") || "").toLowerCase();
      if (rel.indexOf("sponsored") !== -1) return true;
      if (
        href.indexOf("amzn.to") !== -1 ||
        href.indexOf("link.amazon") !== -1 ||
        href.indexOf("tag=") !== -1 ||
        href.indexOf("ebay.us") !== -1 ||
        href.indexOf("utm_medium=affiliate") !== -1 ||
        href.indexOf("referral_code=") !== -1
      ) {
        return true;
      }
    }
    return false;
  }

  function addAffiliateNote() {
    var existing = cardBody.querySelector(".post-links-card-note");
    if (existing) existing.parentNode.removeChild(existing);
    if (!cardHasAffiliateLinks()) return;
    var note = document.createElement("p");
    note.className = "post-links-card-note";
    note.textContent = "I may earn a commission from these links.";
    var affiliateHeading = null;
    var headings = cardBody.querySelectorAll("h2, h3");
    var i;
    for (i = 0; i < headings.length; i++) {
      if (headingText(headings[i]) === "affiliate links") {
        affiliateHeading = headings[i];
        break;
      }
    }
    if (affiliateHeading && affiliateHeading.nextSibling) {
      affiliateHeading.parentNode.insertBefore(note, affiliateHeading.nextSibling);
    } else if (affiliateHeading) {
      affiliateHeading.parentNode.appendChild(note);
    } else {
      cardBody.insertBefore(note, cardBody.firstChild);
    }
  }

  function moveToCard() {
    if (slots.length) return;
    var nodes = collectMovable();
    if (!nodes.length) return;
    movedIds = rememberIds(nodes);
    var i;
    for (i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var slot = document.createComment("post-links-slot");
      node.parentNode.insertBefore(slot, node);
      slots.push({ slot: slot, node: node });
      cardBody.appendChild(node);
    }
    hideBareLinksHeadings();
    addAffiliateNote();
    card.hidden = false;
    card.classList.add("is-ready");
    setTocHidden(true);
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target && card.contains(target)) target.scrollIntoView();
    }
  }

  function restoreToBody() {
    var i;
    for (i = 0; i < slots.length; i++) {
      var slot = slots[i].slot;
      var node = slots[i].node;
      if (slot.parentNode) slot.parentNode.insertBefore(node, slot);
      if (slot.parentNode) slot.parentNode.removeChild(slot);
      if (node.classList) node.classList.remove("post-links-card-parent");
    }
    setTocHidden(false);
    slots = [];
    movedIds = [];
    cardBody.innerHTML = "";
    card.classList.remove("is-ready");
    card.hidden = true;
  }

  function sync() {
    if (desktopQuery.matches) moveToCard();
    else restoreToBody();
  }

  sync();
  if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", sync);
  else if (desktopQuery.addListener) desktopQuery.addListener(sync);
})();
