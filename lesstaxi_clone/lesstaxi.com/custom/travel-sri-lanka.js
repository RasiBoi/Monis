(function () {
  var BRAND = "Travel Sri Lanka";
  var WA = "94756408087";
  var WA_DISPLAY = "+94 75 640 8087";
  var BRAND_PATTERNS = [
    /Travel Sri Lanka/gi,
    /Travel Sri Lanka/gi,
    /Travel Sri Lanka/gi,
    /Travel Sri Lanka/gi,
    /Travel Sri Lanka/gi,
    /Travel Sri Lanka/gi,
    /Travel Sri Lanka/gi,
    /Travel Sri Lanka/gi,
    /Travel Sri Lanka/gi,
    /Hello Travel Sri Lanka/gi,
    /with Travel Sri Lanka/gi,
    /Book with Travel Sri Lanka/gi,
    /hello@lesstaxi\.com/gi,
    /Subuthi Drive/gi,
    /Battaramulla/gi,
    //gi,
    /SLTDA\/SQA\/TA\/02301/gi,
  ];
  var PHONE_PATTERNS = [
    [/94740366247/g, WA],
    [/94716177720/g, WA],
    [/\+94 74 036 6247/g, WA_DISPLAY],
    [/\+94740366247/g, "+" + WA],
  ];

  var hideSelectors = [
    'a[href="/Loris-watching"]',
    'a[href="/tuk-packages"]',
    'a[href^="/tuk-packages/"]',
    'a[href="/ramayana-trail-sri-lanka"]',
    'a[href^="/ramayana-trail-sri-lanka/"]',
    'a[href="/best-safari-deals-in-sri-lanka"]',
    'a[href="/best-activities-in-sri-lanka"]',
    'a[href^="/travel-deals-in/"]',
    'a[href="/cust_loginPage"]',
    'a[href^="/cust_loginPage"]',
  ];

  function replaceTextInNode(node) {
    if (node.nodeType !== Node.TEXT_NODE) return;
    var t = node.textContent;
    var next = t;
    BRAND_PATTERNS.forEach(function (re) {
      next = next.replace(re, function (match) {
        if (/book with/i.test(match)) return "Book with " + BRAND;
        if (/subuthi/i.test(match)) return "Colombo";
        if (/battaramulla/i.test(match)) return "Sri Lanka";
        if (/pv00202823|sltda/i.test(match)) return "";
        return BRAND;
      });
    });
    PHONE_PATTERNS.forEach(function (pair) {
      next = next.replace(pair[0], pair[1]);
    });
    if (/Pay/i.test(next) && /LESS/i.test(next)) {
      next = "Discover Sri Lanka with " + BRAND + ".";
    }
    if (next !== t) node.textContent = next.trim();
  }

  function walkText(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) replaceTextInNode(n);
  }

  function fixContactLinks() {
    document
      .querySelectorAll('a[href*="94740366247"], a[href*="94716177720"]')
      .forEach(function (a) {
        a.href = a.href
          .replace(/94740366247/g, WA)
          .replace(/94716177720/g, WA);
      });
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
      if (/40366247|16177720/.test(a.href)) a.href = "tel:+" + WA;
    });
    document.querySelectorAll('a[href*="wa.me"]').forEach(function (a) {
      if (/40366247|16177720/.test(a.href)) a.href = "https://wa.me/" + WA;
    });
  }

  function fixFooterLogo() {
    document.querySelectorAll("footer img, header img").forEach(function (img) {
      if (!img.src || img.src.indexOf("travel-sri-lanka-logo") !== -1) return;
      if (img.src.indexOf("Logo.png") !== -1 || img.closest("footer, header")) {
        img.src = "/images/travel-sri-lanka-logo.svg";
        img.alt = BRAND;
        img.removeAttribute("srcset");
      }
    });
  }

  function apply() {
    hideSelectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        el.remove();
      });
    });

    document.querySelectorAll("section").forEach(function (section) {
      var text = section.textContent || "";
      if (
        text.indexOf("Browse by Activity") !== -1 ||
        text.indexOf("Meet Our Driver") !== -1 ||
        text.indexOf("What Our Customers Say") !== -1 ||
        text.indexOf("GUEST STORIES") !== -1
      ) {
        section.remove();
      }
    });

    walkText(document.body);
    fixContactLinks();
    fixFooterLogo();
  }

  var scheduled = false;
  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      apply();
    });
  }

  apply();
  document.addEventListener("DOMContentLoaded", apply);
  window.addEventListener("load", apply);
  setTimeout(apply, 300);
  setTimeout(apply, 1500);
  setTimeout(apply, 4000);

  try {
    new MutationObserver(scheduleApply).observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  } catch (e) {
    /* ignore */
  }
})();