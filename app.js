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

  // Mobile drawer
  const navToggle = document.querySelector('.nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.hidden = expanded;
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // Real HTML5 Sample Call Audio Player synced with VTT transcript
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
    const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  };

  if (audio && playBtn) {
    const syncUI = () => {
      const playing = !audio.paused && !audio.ended;
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.setAttribute('aria-label', playing ? 'Pause sample call' : 'Play sample call');
      if (playLabel) playLabel.textContent = playing ? 'Pause call' : 'Play sample call';
      if (iconPlay) iconPlay.hidden = playing;
      if (iconPause) iconPause.hidden = !playing;
      if (waveform) waveform.classList.toggle('is-playing', playing);
    };

    const syncCaption = (currentTime) => {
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
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 118;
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
          await audio.play();
        } else {
          audio.pause();
        }
      } catch (err) {
        if (playLabel) playLabel.textContent = 'Audio unavailable in browser';
      }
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
        try {
          await audio.play();
        } catch {}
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

  // Interactive Business Manager Workbench Tabs
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  const activateTab = (tab) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.id !== tab.getAttribute('aria-controls');
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const next = tabs[(index + 1) % tabs.length];
        activateTab(next);
        next.focus();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prev = tabs[(index - 1 + tabs.length) % tabs.length];
        activateTab(prev);
        prev.focus();
      }
    });
  });

  // Interactive Quote approval switch
  const approveToggle = document.getElementById('approve-quote-toggle');
  const quoteStatus = document.getElementById('quote-status-text');
  const materialsRow = document.getElementById('materials-row');
  const materialsSource = document.getElementById('materials-source');
  const quoteSignStep = document.getElementById('quote-sign-step');

  if (approveToggle) {
    approveToggle.addEventListener('change', () => {
      const approved = approveToggle.checked;
      if (quoteStatus) {
        quoteStatus.textContent = approved ? 'Approved by Mike and sent to Sarah' : "Waiting for Mike's approval";
      }
      if (materialsRow) {
        materialsRow.classList.toggle('is-approved', approved);
      }
      if (materialsSource) {
        materialsSource.textContent = approved ? 'Approved by Mike ($240)' : 'Flagged: not on your rate card';
      }
      if (quoteSignStep) {
        quoteSignStep.textContent = approved ? 'Signed by Sarah M. on her phone' : 'Held in draft until Mike approves';
      }
    });
  }
})();
