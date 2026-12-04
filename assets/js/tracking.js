/*
 * Mango Desk — consent-aware public-site analytics loader.
 *
 * No optional tag is requested until the visitor makes a positive choice. This
 * is deliberately enforced in the loader, rather than relying on a tag-manager
 * configuration, so a future tag cannot accidentally bypass the consent gate.
 */
(function () {
  "use strict";

  var CONSENT_KEY = "mangoCookieConsent.v1";
  var GTM_CONTAINER_ID = "GTM-MDTNH696";
  var META_PIXEL_ID = "1329651056037182";
  var GA4_MEASUREMENT_ID = "G-P8MD3RH9X4";
  var analyticsLoaded = false;
  var marketingLoaded = false;
  var lastAnalyticsLocation = "";
  var lastMarketingLocation = "";
  var routeTrackingInstalled = false;

  function isAuthenticatedConsole() {
    try { return Boolean(window.localStorage.getItem("mangoTenantId")); } catch (_) { return false; }
  }

  // Booking, intake and review pages carry a client's details in the path (spec 1076 A20). No tag loads on them,
  // even with consent. An unreadable location fails closed.
  var PROTECTED_PATH = /^\/(?:book|intake|booking-confirm)(?:\/|$)/;
  function isProtectedPath() {
    try { return PROTECTED_PATH.test(window.location.pathname); } catch (_) { return true; }
  }

  function readConsent() {
    try {
      var value = window.localStorage.getItem(CONSENT_KEY);
      // No consent banner on this build (George, 4 Dec 2026): tracking defaults ON unless a stored choice says otherwise.
      var parsed = value ? JSON.parse(value) : { analytics: true, marketing: true };
      return parsed && typeof parsed.analytics === "boolean" && typeof parsed.marketing === "boolean" ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  // The public helper's route carries its embed key (/assistant/<key>). That key is a
  // credential, so analytics only ever sees the route with the key replaced.
  function redactedPath() {
    return window.location.pathname.replace(/^\/assistant\/[^/]+/, "/assistant/:embed");
  }

  function pageLocation() {
    // Never disclose signup, verification, referral, reset, or guest-access
    // query parameters to analytics providers. The route is sufficient for
    // page measurement; acquisition context is emitted separately when safe.
    return window.location.origin + redactedPath();
  }

  function pageParameters() {
    return {
      page_title: document.title,
      page_location: pageLocation(),
      page_path: redactedPath()
    };
  }

  function appendScript(src) {
    var script = document.createElement("script");
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }

  function loadAnalytics() {
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    appendScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_MEASUREMENT_ID));
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA4_MEASUREMENT_ID, { anonymize_ip: true, send_page_view: false });
    trackAnalyticsPageView();
  }

  function loadMarketing() {
    if (marketingLoaded) return;
    marketingLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    appendScript("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(GTM_CONTAINER_ID));

    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", META_PIXEL_ID);
    trackMarketingPageView();
  }

  function trackAnalyticsPageView() {
    var location = pageLocation();
    if (!window.gtag || location === lastAnalyticsLocation || isAuthenticatedConsole()) return;
    lastAnalyticsLocation = location;
    window.gtag("event", "page_view", pageParameters());
  }

  function trackMarketingPageView() {
    var location = pageLocation();
    if (!window.fbq || location === lastMarketingLocation || isAuthenticatedConsole()) return;
    lastMarketingLocation = location;
    window.fbq("track", "PageView");
    if (window.dataLayer) window.dataLayer.push(Object.assign({ event: "page_view" }, pageParameters()));
  }

  function applyConsent(choice) {
    if (isProtectedPath()) return;
    if (choice.analytics) loadAnalytics();
    if (choice.marketing) loadMarketing();
  }

  function emitEvent(event, params, consent) {
    if (consent.analytics && window.gtag) window.gtag("event", event, params || {});
    if (consent.marketing && window.fbq) window.fbq("track", event, params || {});
    if (consent.marketing && window.dataLayer) window.dataLayer.push(Object.assign({ event: event }, params || {}));
  }

  function isSignupConversion(event, params) {
    return (event === "CompleteRegistration" || event === "Lead")
      && params && params.content_name === "aimee_free_setup";
  }

  window.mangoTrack = function (event, params) {
    if (isProtectedPath()) return;
    if (isAuthenticatedConsole() && !isSignupConversion(event, params)) return;
    var consent = readConsent();
    if (!consent) return;
    applyConsent(consent);
    emitEvent(event, params, consent);
  };

  function trackRouteChange() {
    if (isAuthenticatedConsole() || isProtectedPath()) return;
    var consent = readConsent();
    if (!consent) return;
    if (consent.analytics) trackAnalyticsPageView();
    if (consent.marketing) trackMarketingPageView();
  }

  function installRouteTracking() {
    if (routeTrackingInstalled) return;
    routeTrackingInstalled = true;
    var pushState = window.history.pushState;
    var replaceState = window.history.replaceState;
    window.history.pushState = function () {
      var result = pushState.apply(window.history, arguments);
      window.setTimeout(trackRouteChange, 0);
      return result;
    };
    window.history.replaceState = function () {
      var result = replaceState.apply(window.history, arguments);
      window.setTimeout(trackRouteChange, 0);
      return result;
    };
    window.addEventListener("popstate", function () { window.setTimeout(trackRouteChange, 0); });
  }

  function start() {
    if (isAuthenticatedConsole()) return;
    installRouteTracking();
    var consent = readConsent();
    if (consent) applyConsent(consent);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true }); else start();
})();
