(() => {
  "use strict";

  const menu = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-nav");
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menu.setAttribute("aria-expanded", String(isOpen));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        menu.setAttribute("aria-expanded", "false");
        menu.focus();
      }
    });
  }

  const page = document.body;

  function loadScript(url, crossOrigin) {
    const script = document.createElement("script");
    script.async = true;
    script.src = url;
    if (crossOrigin) script.crossOrigin = crossOrigin;
    document.head.append(script);
  }

  const tagManager = page.dataset.tagManager;
  if (tagManager) {
    const events = ["pointerdown", "keydown", "scroll"];
    let started = false;
    let fallback;
    function loadAnalytics() {
      if (started) return;
      started = true;
      clearTimeout(fallback);
      for (const event of events) window.removeEventListener(event, loadAnalytics);
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      loadScript("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(tagManager));
    }

    for (const event of events) window.addEventListener(event, loadAnalytics, { passive: true });
    fallback = window.setTimeout(loadAnalytics, 8000);
  }

  const adsClient = page.dataset.adsClient;
  if (adsClient) {
    const loadAds = () => window.setTimeout(() => {
      loadScript(
        "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(adsClient),
        "anonymous"
      );
    }, 1500);
    if (document.readyState === "complete") loadAds();
    else window.addEventListener("load", loadAds, { once: true });
  }
})();
