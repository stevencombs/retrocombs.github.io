(function () {
  var STORAGE_KEY = "rc-adblock-notice-dismissed";
  var WAIT_MS = 2500;
  var notice = document.getElementById("rc-adblock-notice");
  var bait = document.getElementById("rc-adblock-bait");
  if (!notice) return;

  function adsenseScript() {
    return document.querySelector(
      'script[src*="pagead2.googlesyndication.com"], script[src*="adsbygoogle.js"]'
    );
  }

  function wasDismissed() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function persistDismissed() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch (e) {}
  }

  function hideNotice() {
    notice.hidden = true;
  }

  function dismiss() {
    persistDismissed();
    hideNotice();
  }

  function baitHidden() {
    if (!bait) return false;
    if (!bait.isConnected) return true;
    var st = window.getComputedStyle(bait);
    if (!st || st.display === "none" || st.visibility === "hidden" || st.opacity === "0") {
      return true;
    }
    if (bait.offsetWidth === 0 || bait.offsetHeight === 0) return true;
    return false;
  }

  /* The page's own theme.js does (window.adsbygoogle = window.adsbygoogle || []).push({}),
     so the queue existing is not proof the official AdSense script loaded.
     Trust a load event, adsbygoogle.loaded, or treat a missing/failed script as blocked. */
  function officialLoaded(scriptLoaded) {
    if (scriptLoaded) return true;
    try {
      if (window.adsbygoogle && window.adsbygoogle.loaded === true) return true;
    } catch (e) {}
    return false;
  }

  function adsBlocked(scriptLoaded, scriptErrored) {
    if (scriptErrored) return true;
    if (!officialLoaded(scriptLoaded)) return true;
    if (baitHidden()) return true;
    return false;
  }

  function showNotice() {
    notice.hidden = false;
  }

  notice.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-rc-adblock-dismiss], .window-close");
    if (!btn || !notice.contains(btn)) return;
    event.preventDefault();
    dismiss();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || notice.hidden) return;
    dismiss();
  });

  if (wasDismissed()) return;
  if (!adsenseScript()) return;

  var scriptLoaded = false;
  var scriptErrored = false;
  var script = adsenseScript();
  if (script) {
    script.addEventListener("load", function () {
      scriptLoaded = true;
    });
    script.addEventListener("error", function () {
      scriptErrored = true;
    });
  }

  function check() {
    if (wasDismissed()) return;
    if (!adsenseScript()) return;
    if (adsBlocked(scriptLoaded, scriptErrored)) showNotice();
  }

  if (document.readyState === "complete") {
    setTimeout(check, WAIT_MS);
  } else {
    window.addEventListener("load", function () {
      setTimeout(check, WAIT_MS);
    });
  }
})();
