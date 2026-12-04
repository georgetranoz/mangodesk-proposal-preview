
(() => {
  const current = document.currentScript;
  const embedKey = current && (current.getAttribute("data-mango-receptionist") || current.getAttribute("data-tenant"));
  if (!embedKey || window.__MANGO_RECEPTIONIST_WIDGET__) return;
  window.__MANGO_RECEPTIONIST_WIDGET__ = true;
  const API_BASE = "https://mangodesk.app";
  const CANONICAL_MARKETING_ORIGIN = "https://mangodesk.app";
  const MANGO_DESK_DEMO_GREETING = "Hi, my name's Aimee, I'm the demo receptionist for Mango Desk.";
  function widgetGreetingFallback(cfg) {
    if (cfg && cfg.greeting) return cfg.greeting;
    if (embedKey === "pub_mango_receptionist_marketing_v3") return MANGO_DESK_DEMO_GREETING;
    const business = String((cfg && cfg.companyName) || "the business").trim() || "the business";
    return "Thanks for calling " + business + ", this is Aimee. How can I help?";
  }
  const storageKey = "mango.receptionist.visitorId." + embedKey;
  const sessionStorageKey = "mango.receptionist.sessionId." + embedKey;
  const visitorId = localStorage.getItem(storageKey) || ("visitor_" + crypto.randomUUID());
  let sessionId = localStorage.getItem(sessionStorageKey) || "";
  localStorage.setItem(storageKey, visitorId);

  function bodyHasWebHelperInstalled() {
    const body = document.body;
    return !!(body && typeof body.getAttribute === "function" && body.getAttribute("data-web-helper") === "installed");
  }
  function setBodyFlag(name) {
    const body = document.body;
    if (body && typeof body.setAttribute === "function") body.setAttribute(name, "true");
  }
  function clearBodyFlag(name) {
    const body = document.body;
    if (body && typeof body.removeAttribute === "function") body.removeAttribute(name);
  }

  const root = document.createElement("div");
  root.id = "mango-receptionist-widget";
  if (document.querySelector(".aimeeHelper") || bodyHasWebHelperInstalled()) root.dataset.nativeHelper = "true";
  document.body.appendChild(root);
  // The scroll reserve is a page-wide padding style. Skip it when the document offers no id lookup or head (minimal DOM stubs), so the widget still mounts.
  if (typeof document.getElementById === "function" && document.head && !document.getElementById("mango-receptionist-scroll-reserve")) {
    const reserve = document.createElement("style");
    reserve.id = "mango-receptionist-scroll-reserve";
    reserve.textContent = "body{padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))}";
    document.head.appendChild(reserve);
  }
  const shadow = root.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        pointer-events: none;
      }
      * { box-sizing: border-box; }
      .mr-launcher {
        position: fixed; right: 22px; bottom: 22px; z-index: 2147483647;
        border: 0; border-radius: 999px; background: #ff4f00; color: #fff;
        font: 800 15px/1 Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        padding: 13px 18px; box-shadow: 0 14px 36px rgba(255,79,0,.34);
        cursor: pointer; width: auto; max-width: calc(100vw - 32px); min-height: 44px;
        white-space: nowrap; text-align: center; pointer-events: auto;
      }
      .mr-panel {
        position: fixed; right: 22px; bottom: 96px; z-index: 2147483647;
        width: min(392px, calc(100vw - 32px)); height: min(620px, calc(100vh - 132px));
        display: none; grid-template-rows: auto minmax(0, 1fr) auto auto; overflow: hidden;
        background: #fff; color: #111827; border: 1px solid #e8eaed; border-radius: 18px;
        box-shadow: 0 24px 80px rgba(60,64,67,.22);
        font: 14px/1.45 Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        pointer-events: auto;
      }
      :host([data-panel-open="true"]) .mr-launcher { opacity: 0; pointer-events: none; visibility: hidden; }
      :host([data-native-helper="true"]) .mr-launcher { bottom: 96px; }
      :host([data-native-helper="true"]) .mr-panel { bottom: 170px; }
      .mr-panel.open { display: grid; }
      .mr-head { padding: 18px; border-bottom: 1px solid #eef0f3; display: flex; align-items: center; gap: 12px; }
      .mr-avatar { width: 40px; height: 40px; border-radius: 12px; background: #fff4e8; display: grid; place-items: center; color: #ff4f00; font-weight: 900; }
      .mr-title { min-width: 0; flex: 1; }
      .mr-title strong { display: block; font-size: 15px; letter-spacing: .01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .mr-title span { display: block; color: #5f6368; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .mr-close { border: 0; background: #f8fafd; border-radius: 10px; width: 34px; height: 34px; cursor: pointer; color: #3c4043; }
      .mr-feed { padding: 16px; overflow: auto; min-height: 0; display: flex; flex-direction: column; gap: 10px; background: radial-gradient(circle at 20% 0%, rgba(255,79,0,.08), transparent 34%), #fff; }
      .mr-bubble { max-width: 84%; padding: 11px 13px; border-radius: 14px; white-space: pre-wrap; }
      .mr-bubble.aimee { align-self: flex-start; background: #f8fafd; border: 1px solid #e8eaed; color: #202124; }
      .mr-bubble.visitor { align-self: flex-end; background: #ff4f00; color: #fff; }
      .mr-intake-link { align-self: flex-start; display: inline-block; padding: 11px 18px; border-radius: 999px; background: #ff4f00; color: #fff; font-weight: 800; text-decoration: none; box-shadow: 0 8px 20px rgba(255,79,0,.22); }
      .mr-intake-link:hover { background: #e04400; }
      .mr-intake-link:focus-visible { outline: 3px solid rgba(255,79,0,.35); outline-offset: 2px; }
      .mr-actions { display: flex; gap: 8px; padding: 12px 14px; border-top: 1px solid #eef0f3; background: #fff; }
      .mr-attribution { margin: 0; padding: 0 14px 10px; background: #fff; text-align: center; font-size: 11px; }
      .mr-attribution a { color: #737b87; text-decoration: none; }
      .mr-attribution a:hover { text-decoration: underline; }
      .mr-actions input { flex: 1; border: 1px solid #dadce0; border-radius: 999px; padding: 11px 13px; outline: 0; font: inherit; min-width: 0; }
      .mr-actions input:focus { border-color: #ff4f00; box-shadow: 0 0 0 3px rgba(255,79,0,.13); }
      .mr-send, .mr-mic { border: 0; border-radius: 999px; cursor: pointer; font: inherit; font-weight: 800; }
      .mr-send { background: #111827; color: #fff; padding: 0 14px; }
      .mr-mic { background: #fff4e8; color: #ff4f00; width: 42px; }
      .mr-close { width: 44px; height: 44px; }
      @media (max-width: 480px) {
        .mr-launcher { right: 12px; bottom: 12px; width: 56px; min-height: 56px; padding: 8px; border-radius: 28px; font-size: 12px; }
        .mr-panel { left: 8px; right: 8px; width: auto; bottom: 80px; height: min(560px, calc(100vh - 100px)); }
        .mr-actions { gap: 6px; padding: 10px; }
        .mr-actions input { min-width: 0; }
        .mr-send { padding: 0 12px; min-height: 44px; flex: 0 0 auto; }
        .mr-mic { width: 44px; min-height: 44px; flex: 0 0 auto; }
      }
      .mr-mic.listening { background: #ff4f00; color: #fff; box-shadow: 0 0 0 5px rgba(255,79,0,.14); }
      @media (max-width: 520px) {
        .mr-launcher {
          right: 12px;
          left: auto;
          bottom: max(12px, env(safe-area-inset-bottom));
          transform: none;
          width: auto;
          min-width: 0;
          min-height: 44px;
          padding: 12px 16px;
          border-radius: 999px;
          font-size: 14px;
          line-height: 1;
          text-align: center;
          white-space: nowrap;
        }
        .mr-panel { right: 8px; left: 8px; bottom: max(12px, env(safe-area-inset-bottom)); width: auto; height: min(680px, calc(100dvh - 24px)); }
        :host([data-native-helper="true"]) .mr-launcher { bottom: max(12px, env(safe-area-inset-bottom)); }
        :host([data-native-helper="true"]) .mr-panel { bottom: max(12px, env(safe-area-inset-bottom)); height: min(680px, calc(100dvh - 24px)); }
      }
    </style>
    <button class="mr-launcher" type="button">live chat here</button>
    <section class="mr-panel" aria-label="Aimee live receptionist">
      <header class="mr-head">
        <div class="mr-avatar">M</div>
        <div class="mr-title"><strong>Receptionist</strong><span>Aimee</span></div>
        <button class="mr-close" type="button" aria-label="Close">×</button>
      </header>
      <div class="mr-feed" role="log" aria-live="polite"></div>
      <form class="mr-actions">
        <button class="mr-mic" type="button" title="Use voice input">🎙</button>
        <input type="text" placeholder="Ask Aimee..." autocomplete="off" />
        <button class="mr-send" type="submit">Send</button>
      </form>
      <p class="mr-attribution">Powered by Mango Desk</p>
    </section>`;

  const panel = shadow.querySelector(".mr-panel");
  const launcher = shadow.querySelector(".mr-launcher");
  const close = shadow.querySelector(".mr-close");
  const feed = shadow.querySelector(".mr-feed");
  const form = shadow.querySelector("form");
  const input = shadow.querySelector("input");
  const mic = shadow.querySelector(".mr-mic");
  const title = shadow.querySelector(".mr-title strong");
  const subtitle = shadow.querySelector(".mr-title span");
  const attribution = shadow.querySelector(".mr-attribution");
  function safePoweredByOrigin(candidate) {
    const trimmed = String(candidate || "").trim().replace(/\/$/, "");
    try {
      const url = new URL(trimmed);
      if (url.protocol === "https:" && url.host) return url.origin;
    } catch (_error) {
      // Not a URL: the canonical origin below is the safe default.
    }
    return CANONICAL_MARKETING_ORIGIN;
  }
  function applyPoweredByFooter(marketingSiteOrigin) {
    const origin = safePoweredByOrigin(marketingSiteOrigin);
    const href = origin + "/why-mango?source=" + encodeURIComponent("embed_widget");
    attribution.innerHTML = '<a href="' + href + '" target="_blank" rel="noopener noreferrer">Powered by Mango Desk</a>';
  }
  let cfg = null;
  let transcript = [];
  let transcriptSaveVersion = "";
  const startedAt = Date.now();

  function add(role, text) {
    const bubble = document.createElement("div");
    bubble.className = "mr-bubble " + role;
    bubble.textContent = text;
    feed.appendChild(bubble);
    feed.scrollTop = feed.scrollHeight;
    transcript.push({ role, text, ts: Date.now() });
  }
  function speak(text) {
    if (cfg && cfg.desk && cfg.desk.liveVoiceAvailable === false) return;
    fetch(API_BASE + "/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      body: JSON.stringify({ text, embedKey })
    }).then((response) => {
      if (!response.ok) throw new Error("tts_failed");
      return response.blob();
    }).then((blob) => {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => URL.revokeObjectURL(url);
      audio.play().catch(() => URL.revokeObjectURL(url));
    }).catch(() => {
      // Typed chat already rendered. Gemini TTS timeout must not block signup.
    });
  }
  function applyDesk(desk) {
    if (!desk) return;
    // The header names the business (title) with Aimee underneath. A desk route
    // changes where Aimee routes the visitor, not the header.
    cfg = Object.assign({}, cfg || {}, { desk: desk });
  }
  async function loadConfig() {
    const response = await fetch(API_BASE + "/api/embed/config?key=" + encodeURIComponent(embedKey), { credentials: "omit" });
    cfg = await response.json();
    if (!response.ok || !cfg.ok) throw new Error(cfg.error || "widget_config_failed");
    title.textContent = cfg.companyName || "Receptionist";
    subtitle.textContent = "Aimee";
    applyDesk(cfg.desk);
    applyPoweredByFooter(cfg.marketingSiteOrigin);
    if (cfg.helpCentre && cfg.helpCentre.articleCount > 0) {
      const helpLink = document.createElement("a");
      helpLink.href = cfg.helpCentre.url;
      helpLink.target = "_blank";
      helpLink.rel = "noopener noreferrer";
      helpLink.className = "mango-help-link";
      helpLink.textContent = cfg.helpCentre.label || "Help centre";
      subtitle.insertAdjacentElement("afterend", helpLink);
    }
    const greetingText = cfg.greeting || widgetGreetingFallback(cfg);
    add("aimee", greetingText);
    speak(greetingText);
  }
  // INTAKE-FORM-AFTER-BOOKING P0-5: after a booking, the thank-you screen is built here from the chat response's intakeScreen,
  // never from the model text. The url must be the intake path the server minted; the confirm line is plain text. The form
  // opens from a real anchor on the API origin: a click opens a new tab, where window.open after the awaited fetch would be blocked.
  function validIntakeScreen(screen) {
    if (!screen || typeof screen.url !== "string" || typeof screen.confirmLine !== "string") return null;
    return /^\/intake\/[A-Za-z0-9_-]+$/.test(screen.url) ? screen : null;
  }
  function addIntakeLink(url) {
    const link = document.createElement("a");
    link.href = API_BASE + url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "mr-intake-link";
    link.textContent = "Fill in your form now";
    feed.appendChild(link);
    feed.scrollTop = feed.scrollHeight;
  }
  // The confirm line's action links (withBookingActionLinks: "Manage booking: <url>" and so on) are anchors here, each to the same
  // URL in a new tab. Any other line stays plain text. The transcript keeps the confirm line as the server wrote it.
  const CONFIRM_ACTION_LINE = /^(Manage booking|Add to calendar|Reschedule|Cancel): (https?:\/\/\S+)$/;
  function addConfirmBubble(text) {
    const bubble = document.createElement("div");
    bubble.className = "mr-bubble aimee";
    String(text).split("\n").forEach((line) => {
      const row = document.createElement("div");
      const action = line.match(CONFIRM_ACTION_LINE);
      if (action) {
        const link = document.createElement("a");
        link.href = action[2];
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "mr-confirm-link";
        link.textContent = action[1];
        link.setAttribute("aria-label", action[1] + " (opens in a new tab)");
        row.appendChild(link);
      } else {
        row.textContent = line;
      }
      bubble.appendChild(row);
    });
    feed.appendChild(bubble);
    feed.scrollTop = feed.scrollHeight;
    transcript.push({ role: "aimee", text, ts: Date.now() });
  }
  // The confirm line's action links carry bearer URLs (manage, reschedule, cancel, calendar). They stay on screen as anchors and are
  // never spoken: the spoken text is the confirm line without any action or URL line.
  function spokenScreenLine(confirmLine) {
    return String(confirmLine).split("\n").filter((line) => !CONFIRM_ACTION_LINE.test(line) && line.indexOf("://") === -1).join(" ").trim();
  }
  let outboundChatChain = Promise.resolve();
  async function sendOne(text) {
    add("visitor", text);
    input.value = "";
    // Keep a browser event id with the request; the server binds it to the
    // first body so a transport retry cannot masquerade as a later consent.
    const turnId = crypto.randomUUID();
    const response = await fetch(API_BASE + "/api/embed/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      body: JSON.stringify({ embedKey, visitorId, sessionId: sessionId || undefined, message: text, turnId })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "chat_failed");
    if (data.sessionId) {
      sessionId = data.sessionId;
      localStorage.setItem(sessionStorageKey, sessionId);
    }
    if (data.activeDesk) applyDesk(data.activeDesk);
    const screen = validIntakeScreen(data.intakeScreen);
    if (screen) {
      // The model's reply stays on screen beside the form button; the screen never replaces it.
      add("aimee", data.reply);
      addConfirmBubble(screen.confirmLine);
      addIntakeLink(screen.url);
      const spoken = spokenScreenLine(screen.confirmLine);
      if (spoken) speak(spoken);
    } else {
      add("aimee", data.reply);
      speak(data.reply);
    }
  }
  function send(text) {
    outboundChatChain = outboundChatChain.then(() => sendOne(text), () => sendOne(text));
    return outboundChatChain;
  }
  // Overlapping saves (close click, pagehide, visibilitychange) queue behind the save in flight. The
  // queued save then reads transcriptSaveVersion, which the first save has set, and sends only new content.
  let transcriptSaveQueue = null;
  function saveTranscript(useBeacon) {
    const run = transcriptSaveQueue
      ? transcriptSaveQueue.then(() => persistTranscript(useBeacon))
      : persistTranscript(useBeacon);
    transcriptSaveQueue = run.catch(() => {});
    return run;
  }
  async function persistTranscript(useBeacon) {
    if (!sessionId || !transcript.some((item) => item.role === "visitor")) return;
    const version = transcript.length + ":" + (transcript[transcript.length - 1] && transcript[transcript.length - 1].ts || 0);
    if (version === transcriptSaveVersion) return;
    const body = JSON.stringify({ embedKey, visitorId, sessionId, transcript, startedAt: startedAt, durationSeconds: Math.round((Date.now() - startedAt) / 1000) });
    if (useBeacon && navigator.sendBeacon) {
      const accepted = navigator.sendBeacon(API_BASE + "/api/embed/transcript", new Blob([body], { type: "application/json" }));
      if (accepted) { transcriptSaveVersion = version; return; }
    }
    try {
      await fetch(API_BASE + "/api/embed/transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        keepalive: Boolean(useBeacon),
        body
      });
      transcriptSaveVersion = version;
    } catch (error) {
      console.warn("mango_receptionist_transcript_save_failed", error);
    }
  }
  launcher.addEventListener("click", async () => {
    panel.classList.add("open");
    root.dataset.panelOpen = "true";
    layoutOpenWidgetPanel();
    if (!cfg) {
      try { await loadConfig(); }
      catch { add("aimee", "Aimee is not available on this website yet."); }
    }
    input.focus();
  });
  close.addEventListener("click", () => { closeWidgetPanel(); });
  function calloutHeroActionButton() {
    return document.querySelector(".hero .button[data-callout-action], .hero .button");
  }
  function panelBottomOffsetPx() {
    if (window.innerWidth <= 520) return 76;
    return root.dataset.nativeHelper === "true" ? 170 : 96;
  }
  function layoutOpenWidgetPanel() {
    if (!panel.classList.contains("open")) return;
    setBodyFlag("data-mango-chat-open");
    panel.style.maxHeight = "";
    if (window.innerWidth > 360) return;
    const button = calloutHeroActionButton();
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const gap = 12;
    const panelBottom = panelBottomOffsetPx();
    const maxHeight = window.innerHeight - panelBottom - rect.bottom - gap;
    panel.style.maxHeight = Math.max(120, Math.min(620, maxHeight)) + "px";
  }
  function closeWidgetPanel() {
    panel.classList.remove("open");
    panel.style.maxHeight = "";
    delete root.dataset.panelOpen;
    clearBodyFlag("data-mango-chat-open");
    void saveTranscript(false);
  }
  document.addEventListener("mango:close-aimee-widget", closeWidgetPanel);
  window.addEventListener("resize", layoutOpenWidgetPanel);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !panel.classList.contains("open")) return;
    event.preventDefault();
    closeWidgetPanel();
  });
  const saveTranscriptOnExit = () => { void saveTranscript(true); };
  window.addEventListener("pagehide", saveTranscriptOnExit);
  window.addEventListener("beforeunload", saveTranscriptOnExit);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveTranscriptOnExit(); });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.disabled = true;
    try { await send(text); }
    catch { add("aimee", "I am having trouble reaching my system. Please try again in a moment."); }
    finally { input.disabled = false; input.focus(); }
  });
  mic.addEventListener("click", () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      add("aimee", "Voice input is not available in this browser, but you can type your question here.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language || "en";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    mic.classList.add("listening");
    recognition.onresult = (event) => {
      const text = event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : "";
      if (text) send(text).catch(() => add("aimee", "I am having trouble reaching my system. Please try again in a moment."));
    };
    recognition.onend = () => mic.classList.remove("listening");
    recognition.onerror = () => mic.classList.remove("listening");
    recognition.start();
  });

  async function mountTenantEmbedWebMcp() {
    try {
      // The page's Referrer-Policy is no-referrer (helmet default), so a same-origin GET
      // would send neither Origin nor Referer and be refused as an unknown origin. Ask for the
      // origin-bearing referrer for this one request; the server still checks the origin.
      const response = await fetch(API_BASE + "/api/embed/webmcp-bootstrap?key=" + encodeURIComponent(embedKey), { credentials: "omit", mode: "cors", referrerPolicy: "strict-origin-when-cross-origin" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.ok) return;
      const discoveryHref = payload.mcpDiscoveryHref;
      const config = payload.webmcpConfig;
      const formToken = payload.formToken;
      const scriptSrc = payload.webmcpScriptSrc;
      if (!discoveryHref || !config || !formToken || !scriptSrc) return;
      if (!document.querySelector('link[rel="alternate"][type="application/mcp+json"][data-mango-embed-webmcp]')) {
        const link = document.createElement("link");
        link.rel = "alternate";
        link.type = "application/mcp+json";
        link.title = "Book with Aimee";
        link.href = discoveryHref;
        link.dataset.mangoEmbedWebmcp = "true";
        document.head.appendChild(link);
      }
      const operatorId = config.bookHref ? decodeURIComponent(String(config.bookHref).split("/book/")[1] || "").split("?")[0] : "";
      Object.defineProperty(globalThis, "__mangoCalloutWebMcpExecutor", {
        configurable: true,
        value: Object.freeze({
          prepareServiceRequest: async (publicBody, options) => {
            const response = await fetch(API_BASE + "/api/book/" + encodeURIComponent(operatorId) + "/webmcp/request/prepare", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Mango-Interaction-Channel": "webmcp" },
              credentials: "omit",
              mode: "cors",
              body: JSON.stringify({ ...publicBody, form_token: formToken }),
              signal: options && options.signal
            });
            let json;
            try { json = await response.json(); } catch { return { status: response.status, transportOk: false, json: { error: "transport_outcome_unknown" } }; }
            return { status: response.status, transportOk: true, json };
          },
          executeServiceRequest: async (publicBody, options) => {
            const response = await fetch(API_BASE + "/api/book/" + encodeURIComponent(operatorId) + "/request", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Mango-Interaction-Channel": "webmcp" },
              credentials: "omit",
              mode: "cors",
              body: JSON.stringify({ ...publicBody, form_token: formToken }),
              signal: options && options.signal
            });
            let json;
            try { json = await response.json(); } catch { return { status: response.status, transportOk: false, json: { error: "transport_outcome_unknown" } }; }
            return { status: response.status, transportOk: true, json };
          }
        })
      });
      if (!document.getElementById("mango-webmcp-config")) {
        const configNode = document.createElement("script");
        configNode.type = "application/json";
        configNode.id = "mango-webmcp-config";
        configNode.textContent = JSON.stringify(config);
        document.head.appendChild(configNode);
      }
      if (!document.querySelector("script[data-mango-webmcp-callout]")) {
        const script = document.createElement("script");
        script.type = "module";
        script.src = scriptSrc;
        script.dataset.mangoWebmcpCallout = "true";
        document.head.appendChild(script);
      }
    } catch {
      // Web MCP is additive; the human widget must keep working when bootstrap fails.
    }
  }
  void mountTenantEmbedWebMcp();
})();