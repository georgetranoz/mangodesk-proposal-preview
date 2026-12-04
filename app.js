(() => {
  'use strict';

  // Header scroll state
  const header = document.getElementById('site-header');
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Mobile drawer with real Menu / Close state (F8)
  const navToggle = document.querySelector('.nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (navToggle && mobileDrawer) {
    const toggleLabel = navToggle.querySelector('span') || navToggle;
    const setDrawer = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      toggleLabel.textContent = open ? 'Close' : 'Menu';
      mobileDrawer.hidden = !open;
    };
    navToggle.addEventListener('click', () => {
      setDrawer(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) setDrawer(false);
    });
  }

  // Real HTML5 Sample Call Audio Player synced with 18-line tap-to-jump transcript (F11, P5, W1)
  const audio = document.getElementById('call-audio');
  const playBtn = document.getElementById('call-play-btn');
  const playLabel = document.getElementById('call-play-label');
  const iconPlay = playBtn ? playBtn.querySelector('.icon-play') : null;
  const iconPause = playBtn ? playBtn.querySelector('.icon-pause') : null;
  const muteBtn = document.getElementById('call-mute-btn');
  const seekRange = document.getElementById('call-seek');
  const timerEl = document.getElementById('call-timer');
  const waveform = document.getElementById('call-waveform');
  const liveSpeaker = document.getElementById('live-speaker');
  const liveCaption = document.getElementById('live-caption');
  const transcriptItems = Array.from(document.querySelectorAll('#call-transcript li'));

  const formatTime = (sec) => {
    const s = Math.max(0, Math.round(Number.isFinite(sec) ? sec : 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  };

  if (audio && playBtn) {
    const syncUI = () => {
      const playing = !audio.paused && !audio.ended;
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.setAttribute('aria-label', playing ? 'Pause sample call' : 'Play with sound');
      if (playLabel) playLabel.textContent = playing ? 'Pause' : 'Play with sound';
      if (iconPlay) iconPlay.hidden = playing;
      if (iconPause) iconPause.hidden = !playing;
      if (waveform) waveform.classList.toggle('is-playing', playing);
    };

    const syncCaption = (currentTime) => {
      if (!transcriptItems.length) return;
      let activeItem = transcriptItems[0];
      for (const item of transcriptItems) {
        const start = parseFloat(item.dataset.start || '0');
        if (currentTime >= start) activeItem = item;
      }
      transcriptItems.forEach((item) => item.classList.toggle('is-active', item === activeItem));
      if (activeItem) {
        const who = activeItem.querySelector('.turn-who')?.textContent || 'Caller';
        const line = activeItem.querySelector('.turn-line')?.textContent || '';
        if (liveSpeaker) liveSpeaker.textContent = who;
        if (liveCaption) liveCaption.textContent = line;
      }
    };

    const syncTime = () => {
      const cur = audio.currentTime || 0;
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? Math.ceil(audio.duration) : 118;
      if (seekRange) {
        seekRange.max = String(dur);
        seekRange.value = String(cur);
      }
      if (timerEl) {
        timerEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      }
      syncCaption(cur);
    };

    playBtn.addEventListener('click', async () => {
      try {
        if (audio.paused) {
          audio.muted = false;
          if (muteBtn) { muteBtn.setAttribute('aria-pressed', 'false'); muteBtn.textContent = 'Mute'; }
          await audio.play();
        } else {
          audio.pause();
        }
      } catch {}
      syncUI();
    });

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        audio.muted = !audio.muted;
        muteBtn.setAttribute('aria-pressed', String(audio.muted));
        muteBtn.textContent = audio.muted ? 'Unmute' : 'Mute';
      });
    }

    if (seekRange) {
      seekRange.addEventListener('input', () => {
        audio.currentTime = parseFloat(seekRange.value);
        syncTime();
      });
    }

    transcriptItems.forEach((item) => {
      const btn = item.querySelector('.turn-btn');
      if (!btn) return;
      btn.addEventListener('click', async () => {
        audio.currentTime = parseFloat(item.dataset.start || '0');
        syncTime();
        try { await audio.play(); } catch {}
        syncUI();
      });
    });

    audio.addEventListener('loadedmetadata', syncTime);
    audio.addEventListener('timeupdate', syncTime);
    audio.addEventListener('play', syncUI);
    audio.addEventListener('pause', syncUI);
    audio.addEventListener('ended', syncUI);
    syncTime();
    syncUI();
  }

  // Developers Copy buttons (P8)
  const copyText = async (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    return ok;
  };

  document.querySelectorAll('[data-copy], .code button, pre + button').forEach((btn) => {
    if (btn.dataset.copyWired) return;
    btn.dataset.copyWired = '1';
    btn.addEventListener('click', async () => {
      const container = btn.closest('.code, .code-block, article, section') || btn.parentElement?.parentElement;
      const pre = container ? container.querySelector('pre') : null;
      if (!pre) return;
      await copyText(pre.innerText || pre.textContent || '');
      const orig = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(() => { btn.textContent = orig; }, 1400);
    });
  });

  // Business voicemail-cost calculator sliders (P6)
  const calcInputs = Array.from(document.querySelectorAll('input[type="range"][aria-label*="Missed calls"], input[type="range"][aria-label*="Value of one"], input[type="range"][aria-label*="conversion"]'));
  if (calcInputs.length >= 3) {
    const [callsIn, valIn, convIn] = calcInputs;
    const fmtMoney = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const calcRoot = callsIn.closest('section, article, div');
    const updateCalc = () => {
      const calls = Number(callsIn.value || 5);
      const val = Number(valIn.value || 350);
      const conv = Number(convIn.value || 20);
      const weekly = calls * val * (conv / 100);
      const monthly = weekly * 4.33;
      const annual = weekly * 52;
      // Update inline slider readouts if present
      [
        [callsIn, `${calls} / week`],
        [valIn, fmtMoney(val)],
        [convIn, `${conv}%`]
      ].forEach(([inp, label]) => {
        const row = inp.closest('label, div');
        if (!row) return;
        const readout = row.querySelector('output, strong, span:last-child');
        if (readout && readout !== inp && !readout.querySelector('input')) {
          readout.textContent = label;
        }
      });
      if (calcRoot) {
        const outEl = calcRoot.querySelector('[data-calc-output]') || (() => {
          const el = document.createElement('div');
          el.setAttribute('data-calc-output', '1');
          el.className = 'calc-live-summary';
          const lastSliderWrap = convIn.closest('label, div');
          if (lastSliderWrap && lastSliderWrap.parentNode) {
            lastSliderWrap.parentNode.insertBefore(el, lastSliderWrap.nextSibling);
          } else {
            calcRoot.appendChild(el);
          }
          return el;
        })();
        outEl.innerHTML = `Estimated missed work: <strong class="tabular">${fmtMoney(weekly)}/week</strong> · <strong class="tabular">${fmtMoney(monthly)}/month</strong> · <strong class="tabular">${fmtMoney(annual)}/year</strong>`;
      }
    };
    calcInputs.forEach((inp) => inp.addEventListener('input', updateCalc));
    updateCalc();
  }

  // Auth / Setup real handoff behaviour on /signin/, /sign-up/, /setup/, /customers/ (P2)
  const path = window.location.pathname;
  if (/^\/(signin|sign-up|setup|customers)\/?$/.test(path)) {
    const qs = window.location.search || '';
    const liveAuthBase = path.startsWith('/signin')
      ? 'https://mangodesk.app/signin'
      : (path.startsWith('/setup') ? 'https://mangodesk.app/setup' : 'https://mangodesk.app/sign-up');

    document.querySelectorAll('main form').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInp = form.querySelector('input[type="email"], input[name="email"]');
        const email = emailInp ? emailInp.value.trim() : '';
        const params = new URLSearchParams(qs);
        if (email) params.set('email', email);
        const target = liveAuthBase + (params.toString() ? '?' + params.toString() : '');
        window.location.href = target;
      });
    });

    document.querySelectorAll('main button').forEach((btn) => {
      const txt = (btn.textContent || '').trim().toLowerCase();
      if (/google|microsoft|passkey|qr|login link|start setup|create account|continue/.test(txt)) {
        if (btn.type === 'submit') return;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const params = new URLSearchParams(qs);
          if (txt.includes('google')) params.set('provider', 'google');
          else if (txt.includes('microsoft')) params.set('provider', 'microsoft');
          else if (txt.includes('passkey')) params.set('method', 'passkey');
          else if (txt.includes('qr')) params.set('method', 'qr');
          const target = liveAuthBase + (params.toString() ? '?' + params.toString() : '');
          window.location.href = target;
        });
      }
    });
  }

  // Standalone Aimee Assistant Demo (/assistant/pub_mango_receptionist_marketing_v3/) (P3, F10)
  if (path.startsWith('/assistant/')) {
    const chatForm = document.getElementById('aimee-chat-form');
    const chatInput = document.getElementById('aimee-chat-input');
    const sendBtn = document.getElementById('aimee-send-btn');
    const chatLog = document.getElementById('aimee-chat-log');
    const voiceBtn = document.getElementById('aimee-voice-btn');

    if (chatInput && sendBtn) {
      const syncSend = () => { sendBtn.disabled = chatInput.value.trim().length === 0; };
      chatInput.addEventListener('input', syncSend);
      syncSend();
    }

    if (chatForm && chatInput && chatLog) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = chatInput.value.trim();
        if (!msg) return;
        const userRow = document.createElement('div');
        userRow.className = 'chat-bubble chat-user';
        userRow.textContent = msg;
        chatLog.appendChild(userRow);
        chatInput.value = '';
        if (sendBtn) sendBtn.disabled = true;

        const reply = document.createElement('div');
        reply.className = 'chat-bubble chat-aimee';
        reply.innerHTML = `Thanks for asking! In a live session on mangodesk.app I check your real calendar, quote from your rate card, and book directly. <a href="https://mangodesk.app/assistant/pub_mango_receptionist_marketing_v3?q=${encodeURIComponent(msg)}">Continue this live conversation with Aimee on mangodesk.app</a>.`;
        chatLog.appendChild(reply);
        chatLog.scrollTop = chatLog.scrollHeight;
      });
    }

    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => {
        window.location.href = 'https://mangodesk.app/assistant/pub_mango_receptionist_marketing_v3?voice=1';
      });
    }
  }
})();

// ===== Production Verifier Fixes (Defects #3, #4, #6, #9, #12) =====
(() => {
  'use strict';

  // Defect #12: Toggle body.drawer-open when mobile drawer opens/closes
  const navToggle = document.querySelector('.nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (navToggle && mobileDrawer) {
    const obs = new MutationObserver(() => {
      document.body.classList.toggle('drawer-open', !mobileDrawer.hidden);
    });
    obs.observe(mobileDrawer, { attributes: true, attributeFilter: ['hidden'] });
  }

  // Defect #6: UTM / tracking query string passthrough onto all CTA links
  const incoming = new URLSearchParams(window.location.search);
  const trackKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'msclkid', 'ref'];
  const toPass = [];
  trackKeys.forEach((k) => {
    const v = incoming.get(k);
    if (v) toPass.push([k, v]);
  });
  if (toPass.length) {
    document.querySelectorAll('a[href]').forEach((a) => {
      const raw = a.getAttribute('href') || '';
      if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:')) return;
      try {
        const u = new URL(raw, window.location.href);
        if (u.origin !== window.location.origin && u.hostname !== 'mangodesk.app') return;
        toPass.forEach(([k, v]) => { if (!u.searchParams.has(k)) u.searchParams.set(k, v); });
        a.setAttribute('href', u.origin === window.location.origin ? (u.pathname + u.search + u.hash) : u.toString());
      } catch {}
    });
  }

  // Helper: prefix-aware path builder (works at both / and /preview/)
  const prefix = window.location.pathname.startsWith('/preview/') ? '/preview' : '';
  const withTracking = (target) => {
    if (!toPass.length) return target;
    const u = new URL(target, window.location.origin);
    toPass.forEach(([k, v]) => { if (!u.searchParams.has(k)) u.searchParams.set(k, v); });
    return u.origin === window.location.origin ? (u.pathname + u.search + u.hash) : u.toString();
  };

  // Defect #4: Enable Google / Microsoft / Start setup now when Terms checkbox is checked on /sign-up/ & /setup/
  const termsBoxes = Array.from(document.querySelectorAll('main input[type="checkbox"]'));
  if (termsBoxes.length && /\/(sign-up|setup|customers)\/?$/.test(window.location.pathname)) {
    const gatedBtns = Array.from(document.querySelectorAll('main button[disabled]'));
    const syncTerms = () => {
      const agreed = termsBoxes[0] ? termsBoxes[0].checked : true;
      gatedBtns.forEach((b) => { b.disabled = !agreed; });
    };
    termsBoxes.forEach((cb) => cb.addEventListener('change', syncTerms));
  }

  // Defect #3: Wire inert CTA buttons inside <main> on /tradies/, /pricing/, /business/, /why-mango/, /demo/
  const openAimeeWidget = () => {
    const launcher = document.querySelector('#mango-receptionist-widget button, [data-mango-widget-launcher], button[aria-label*="chat" i]');
    if (launcher) { launcher.click(); return true; }
    window.location.href = withTracking(prefix + '/assistant/pub_mango_receptionist_marketing_v3/');
    return true;
  };

  document.querySelectorAll('main button[type="button"]').forEach((btn) => {
    if (btn.closest('#sample-call') || btn.dataset.copyWired || btn.id === 'aimee-voice-btn') return;
    const txt = (btn.textContent || '').trim().toLowerCase();
    if (/chat with aimee|hear aimee|talk to aimee|ask aimee/.test(txt)) {
      btn.addEventListener('click', (e) => { e.preventDefault(); openAimeeWidget(); });
    } else if (/start free trial|set aimee up free|get started free|start setup/.test(txt)) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (btn.disabled) return;
        window.location.href = withTracking('/sign-up');
      });
    }
  });

  // Defect #9: Update actual .tlCalcCard readouts & formula directly using 4.3 weeks/month (and remove duplicate .calc-live-summary)
  const calcCard = document.querySelector('.tlCalcCard');
  if (calcCard) {
    document.querySelectorAll('.calc-live-summary').forEach((el) => el.remove());
    const sliders = Array.from(calcCard.querySelectorAll('input[type="range"]'));
    if (sliders.length >= 3) {
      const [sCalls, sVal, sConv] = sliders;
      const fmt = (n) => Math.round(n).toLocaleString('en-US');
      const syncCard = () => {
        const calls = Number(sCalls.value || 5);
        const val = Number(sVal.value || 350);
        const conv = Number(sConv.value || 20);
        const monthly = Math.round(calls * val * (conv / 100) * 4.3);
        const yearly = monthly * 12;
        const rows = calcCard.querySelectorAll('.tlCalcRow, label');
        if (rows[0]) { const v = rows[0].querySelector('strong, output, .tlCalcVal'); if (v) v.textContent = String(calls); }
        if (rows[1]) { const v = rows[1].querySelector('strong, output, .tlCalcVal'); if (v) v.textContent = '$' + fmt(val); }
        if (rows[2]) { const v = rows[2].querySelector('strong, output, .tlCalcVal'); if (v) v.textContent = conv + '%'; }
        const out = calcCard.querySelector('.tlCalcResult, .tlCalcTotal, [class*="Result"], [class*="Total"]');
        if (out) {
          out.innerHTML = `<strong class="tabular">$${fmt(monthly)}/month</strong> · <span class="tabular">$${fmt(yearly)} per year</span> <small class="tabular">(${calls} missed/wk × $${fmt(val)} × ${conv}% × 4.3 wks)</small>`;
        }
      };
      sliders.forEach((s) => s.addEventListener('input', syncCard));
      syncCard();
    }
  }
})();
