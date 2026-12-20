(function () {
  "use strict";

  // ============================================================
  // 1. CONFIG & URL PARAMETER PERSONALIZATION
  // ============================================================
  const baseConfig = window.COURTSHIP_CONFIG || {};
  const params = new URLSearchParams(window.location.search);

  const herParam = params.get("her")?.trim();
  const fromParam = params.get("from")?.trim();

  const CONFIG = {
    ...baseConfig,
    herName: herParam || baseConfig.herName || "Someone Special",
    yourName: fromParam || baseConfig.yourName || "Yours Truly"
  };

  if (herParam) {
    CONFIG.envelopeTitle = `For ${herParam}`;
  }

  // ============================================================
  // 2. GENTLE WEB AUDIO CHIMES (No external audio files needed)
  // ============================================================
  const Sound = {
    enabled: true,
    ctx: null,

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    playTone(freq, startOffset = 0, duration = 0.28, type = "sine", peakGain = 0.08) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.03);
    },

    chimeOpen() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.playTone(f, i * 0.08, 0.36, "triangle", 0.065);
      });
    },

    chimeFlip() {
      this.playTone(587.33, 0, 0.18, "sine", 0.055);
      this.playTone(880.0, 0.06, 0.22, "triangle", 0.045);
    },

    chimePop(stepIndex) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const f = notes[stepIndex % notes.length];
      this.playTone(f, 0, 0.24, "triangle", 0.065);
      this.playTone(f * 1.5, 0.07, 0.22, "sine", 0.04);
    },

    chimeTrayTap() {
      this.playTone(698.46, 0, 0.12, "sine", 0.045);
    },

    chimeCafeBell() {
      // Classic cozy cafe service bell ding!
      this.playTone(1318.51, 0, 0.45, "sine", 0.075);
      this.playTone(1975.53, 0.02, 0.35, "triangle", 0.045);
      this.playTone(1567.98, 0.12, 0.38, "sine", 0.055);
    },

    chimeSoftOops() {
      this.playTone(330, 0, 0.14, "sine", 0.05);
      this.playTone(277.18, 0.11, 0.18, "sine", 0.05);
    },

    chimeSpook() {
      this.playTone(293.66, 0, 0.26, "sine", 0.045);
      this.playTone(261.63, 0.14, 0.32, "triangle", 0.04);
      this.playTone(220.0, 0.28, 0.36, "sine", 0.035);
    },

    chimeZap() {
      this.playTone(587.33, 0, 0.14, "triangle", 0.055);
      this.playTone(880.0, 0.06, 0.18, "sine", 0.05);
      this.playTone(1174.66, 0.12, 0.24, "triangle", 0.045);
    },

    chimeDodge() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.11);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    },

    chimeCelebrate() {
      const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51];
      melody.forEach((f, i) => {
        this.playTone(f, i * 0.095, 0.48, "triangle", 0.075);
      });
    }
  };

  // ============================================================
  // 3. BACKGROUND MUSIC: LOCAL MP3 + ROMANTIC MUSIC BOX + SPOTIFY DOCK
  // ============================================================
  const bgAudio = document.getElementById("bg-audio");
  const musicPill = document.getElementById("music-pill");
  const musicPillTitle = document.getElementById("music-pill-title");
  const musicPillStatus = document.getElementById("music-pill-status");
  const envelopeAudioHint = document.getElementById("envelope-audio-hint");
  const spotifyLinkBtn = document.getElementById("spotify-link-btn");
  const spotifyTopBtn = document.getElementById("spotify-top-btn");
  const envelopeSpotifyBtn = document.getElementById("envelope-spotify-btn");
  const spotifyDock = document.getElementById("spotify-dock");
  const spotifyDockTitle = document.getElementById("spotify-dock-title");
  const spotifyDockHideBtn = document.getElementById("spotify-dock-hide-btn");
  const spotifyEmbedFrame = document.getElementById("spotify-embed-frame");

  // Mode B: Built-in Gentle Romantic Music-Box Soundtrack (Web Audio API)
  // Runs on its own AudioContext so SFX toggle stays completely independent.
  const AmbientMusic = {
    ctx: null,
    masterGain: null,
    playing: false,
    pausedByHidden: false,
    timer: null,
    step: 0,
    // 8-bar romantic ballad in C major (C -> Am -> F -> G, C -> Em -> F -> G7)
    // Each chord lasts 4 gentle music-box steps (440ms per step)
    chords: [
      [261.63, 329.63, 392.0],  // C
      [220.0, 261.63, 329.63],  // Am
      [174.61, 220.0, 261.63],  // F
      [196.0, 246.94, 293.66],  // G
      [261.63, 329.63, 392.0],  // C
      [164.81, 246.94, 329.63], // Em
      [174.61, 220.0, 261.63],  // F
      [196.0, 246.94, 349.23]   // G7
    ],
    melody: [
      // Bar 1 (C)
      523.25, 659.25, 783.99, 659.25,
      // Bar 2 (Am)
      659.25, 523.25, 440.0, 523.25,
      // Bar 3 (F)
      698.46, 587.33, 523.25, 440.0,
      // Bar 4 (G)
      587.33, 493.88, 392.0, 493.88,
      // Bar 5 (C)
      523.25, 659.25, 783.99, 880.0,
      // Bar 6 (Em)
      783.99, 659.25, 493.88, 659.25,
      // Bar 7 (F)
      698.46, 659.25, 587.33, 523.25,
      // Bar 8 (G7)
      587.33, 493.88, 523.25, 0
    ],

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    playNote(freq, duration, peakGain, type = "sine") {
      if (!this.ctx || !this.masterGain || !freq) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.04);
    },

    playPadChord(notes) {
      if (!this.ctx || !this.masterGain || !Array.isArray(notes)) return;
      const now = this.ctx.currentTime;
      notes.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.022, now + 0.38);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.9);
      });
    },

    tick() {
      if (!this.playing || !this.ctx) return;
      const totalSteps = this.melody.length;
      const idx = this.step % totalSteps;

      if (idx % 4 === 0) {
        const chordIdx = Math.floor(idx / 4) % this.chords.length;
        this.playPadChord(this.chords[chordIdx]);
      }

      const noteFreq = this.melody[idx];
      if (noteFreq) {
        // Gentle bell-like music-box fundamental + faint shimmer overtone
        this.playNote(noteFreq, 0.92, 0.042, "triangle");
        this.playNote(noteFreq * 2, 0.45, 0.011, "sine");
      }

      this.step = (this.step + 1) % totalSteps;
    },

    start() {
      if (this.playing) return true;
      const ctx = this.ensureContext();
      if (!ctx) return false;

      this.playing = true;
      this.pausedByHidden = false;
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.85, now + 0.6);

      this.tick();
      clearInterval(this.timer);
      this.timer = setInterval(() => this.tick(), 440);
      return true;
    },

    pause() {
      this.playing = false;
      clearInterval(this.timer);
      this.timer = null;
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.24);
      }
    }
  };

  // Mode C: Persistent Collapsible Spotify Mini-Player Dock
  function getSpotifyEmbedUrl(rawUrl) {
    if (typeof rawUrl !== "string" || !rawUrl.trim()) return "";
    const match = rawUrl.trim().match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]+)/i);
    if (!match || !match[1]) return "";
    return `https://open.spotify.com/embed/track/${match[1]}?utm_source=generator&theme=0`;
  }

  const SpotifyDock = {
    embedUrl: "",
    iframeLoaded: false,
    openedOnce: false,
    isOpen: false,

    init() {
      const cfg = CONFIG.music || {};
      this.embedUrl = getSpotifyEmbedUrl(cfg.spotifyUrl);
      if (!this.embedUrl) return;

      const songLabel = cfg.artist
        ? `🎵 ${cfg.title || "Our Song"} by ${cfg.artist}`
        : `🎵 ${cfg.title || "Our Song"}`;
      if (spotifyDockTitle) spotifyDockTitle.textContent = songLabel;

      if (spotifyTopBtn) {
        spotifyTopBtn.hidden = false;
        spotifyTopBtn.addEventListener("click", () => {
          if (this.isOpen) {
            this.hide();
          } else {
            this.open();
          }
        });
      }

      if (envelopeSpotifyBtn) {
        envelopeSpotifyBtn.hidden = false;
        envelopeSpotifyBtn.addEventListener("click", () => {
          this.open();
        });
      }

      if (spotifyDockHideBtn) {
        spotifyDockHideBtn.addEventListener("click", () => {
          this.hide();
        });
      }
    },

    open() {
      if (!this.embedUrl || !spotifyDock) return;

      // Pause local MP3 / built-in Romantic Music Box so two soundtracks never overlap
      MusicPlayer.pause();

      if (!this.iframeLoaded && spotifyEmbedFrame) {
        spotifyEmbedFrame.src = this.embedUrl;
        this.iframeLoaded = true;
      }

      this.openedOnce = true;
      this.isOpen = true;
      spotifyDock.classList.add("is-open");
      spotifyDock.setAttribute("aria-hidden", "false");
      document.body.classList.add("has-spotify-dock");

      if (spotifyTopBtn) {
        spotifyTopBtn.classList.add("is-active");
        spotifyTopBtn.setAttribute("aria-expanded", "true");
      }
    },

    hide() {
      if (!spotifyDock) return;
      this.isOpen = false;
      // Keep iframe mounted & src intact so Spotify keeps playing seamlessly across all 10 chapters!
      spotifyDock.classList.remove("is-open");
      spotifyDock.setAttribute("aria-hidden", "true");
      document.body.classList.remove("has-spotify-dock");

      if (spotifyTopBtn) {
        spotifyTopBtn.classList.remove("is-active");
        spotifyTopBtn.setAttribute("aria-expanded", "false");
      }
    }
  };

  // Unified Background Music Controller (Mode A MP3 with automatic Mode B Music-Box fallback)
  const MusicPlayer = {
    mode: "ambient", // "mp3" | "ambient" | "off"
    mp3Ready: false,
    ambientEnabled: true,
    playing: false,
    fadeTimer: null,
    targetVolume: 0.42,

    init() {
      const cfg = CONFIG.music || {};
      this.targetVolume = typeof cfg.volume === "number" ? cfg.volume : 0.42;
      this.ambientEnabled = cfg.ambientFallback !== false;

      if (cfg.spotifyUrl && cfg.spotifyUrl.trim() && spotifyLinkBtn) {
        spotifyLinkBtn.href = cfg.spotifyUrl.trim();
        spotifyLinkBtn.hidden = false;
      }

      SpotifyDock.init();

      if (cfg.enabled === false) {
        this.mode = "off";
        if (musicPill) musicPill.hidden = true;
        if (envelopeAudioHint) envelopeAudioHint.hidden = true;
        return;
      }

      // Default immediately to Romantic Music Box so the vinyl player is always ready
      if (this.ambientEnabled) {
        this.mode = "ambient";
        if (musicPill) musicPill.hidden = false;
        if (envelopeAudioHint) envelopeAudioHint.hidden = false;
        this.syncTitle();
      } else {
        this.mode = "off";
        if (musicPill) musicPill.hidden = true;
        if (envelopeAudioHint) envelopeAudioHint.hidden = true;
      }

      if (cfg.src && bgAudio) {
        bgAudio.src = cfg.src;
        bgAudio.volume = 0;

        bgAudio.addEventListener("canplay", () => {
          this.mp3Ready = true;
          const wasAmbientPlaying = this.playing && this.mode === "ambient";
          this.mode = "mp3";
          if (musicPill) musicPill.hidden = false;
          if (envelopeAudioHint) envelopeAudioHint.hidden = false;
          this.syncTitle();
          if (wasAmbientPlaying) {
            AmbientMusic.pause();
            this.playing = false;
            this.playFadeIn();
          }
        });

        bgAudio.addEventListener("error", () => {
          // Gracefully stay in Built-in Romantic Music Box mode so music still plays!
          this.mp3Ready = false;
          if (this.ambientEnabled) {
            this.mode = "ambient";
            if (musicPill) musicPill.hidden = false;
            if (envelopeAudioHint) envelopeAudioHint.hidden = false;
            this.syncTitle();
          } else {
            this.mode = "off";
            if (musicPill) musicPill.hidden = true;
            if (envelopeAudioHint) envelopeAudioHint.hidden = true;
          }
        });
      }

      if (musicPill) {
        musicPill.addEventListener("click", () => {
          if (this.mode === "off") return;
          if (this.playing) {
            this.pause();
          } else {
            this.playFadeIn();
          }
        });
      }

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          if (this.mode === "ambient" && AmbientMusic.playing) {
            AmbientMusic.pausedByHidden = true;
            AmbientMusic.pause();
            this.playing = false;
            this.updateUI();
          }
        } else if (this.mode === "ambient" && AmbientMusic.pausedByHidden && !SpotifyDock.isOpen) {
          AmbientMusic.pausedByHidden = false;
          if (AmbientMusic.start()) {
            this.playing = true;
            this.updateUI();
          }
        }
      });
    },

    syncTitle() {
      const cfg = CONFIG.music || {};
      if (this.mode === "mp3") {
        if (musicPillTitle) musicPillTitle.textContent = cfg.title || "Our Song";
        if (musicPill) {
          musicPill.title = cfg.artist
            ? `${cfg.title || "Our Song"} by ${cfg.artist}`
            : cfg.title || "Our Song";
        }
      } else if (this.mode === "ambient") {
        if (musicPillTitle) musicPillTitle.textContent = "Romantic Music Box";
        if (musicPill) {
          musicPill.title = "Built-in Romantic Music Box soundtrack (tap to play or pause)";
        }
      }
      if (!this.playing && musicPillStatus) {
        musicPillStatus.textContent = "Tap to play";
      }
    },

    playFadeIn() {
      if (this.mode === "off" || this.playing) return;

      if (this.mode === "mp3" && this.mp3Ready && bgAudio) {
        AmbientMusic.pause();
        clearInterval(this.fadeTimer);
        bgAudio.volume = 0.02;
        bgAudio
          .play()
          .then(() => {
            this.playing = true;
            this.updateUI();
            let vol = 0.02;
            this.fadeTimer = setInterval(() => {
              vol = Math.min(this.targetVolume, vol + 0.03);
              bgAudio.volume = vol;
              if (vol >= this.targetVolume) {
                clearInterval(this.fadeTimer);
              }
            }, 110);
          })
          .catch(() => {
            this.playing = false;
            this.updateUI();
          });
        return;
      }

      if (this.mode === "ambient") {
        if (AmbientMusic.start()) {
          this.playing = true;
          this.updateUI();
        }
      }
    },

    pause() {
      clearInterval(this.fadeTimer);
      AmbientMusic.pausedByHidden = false;
      AmbientMusic.pause();
      if (bgAudio && !bgAudio.paused) {
        bgAudio.pause();
      }
      this.playing = false;
      this.updateUI();
    },

    updateUI() {
      if (musicPill) {
        musicPill.classList.toggle("is-playing", this.playing);
        musicPill.setAttribute("aria-pressed", String(this.playing));
      }
      if (musicPillStatus) {
        musicPillStatus.textContent = this.playing ? "Playing ♪" : "Paused";
      }
    }
  };

  // ============================================================
  // 4. CUSTOM CUTE SVG ILLUSTRATIONS (Polaroid Fallbacks)
  // ============================================================
  const ICONS = {
    tulip: `
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <path d="M18 31V18" stroke="#6AA87B" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M18 25C13 25 11 22 11 19C14 19 17 21 18 24" fill="#8CC59A"/>
        <path d="M18 26C23 26 25 23 25 20C22 20 19 22 18 25" fill="#8CC59A"/>
        <path d="M18 19C12 19 10 13 12 7C14.5 9.5 16.5 9.5 18 6C19.5 9.5 21.5 9.5 24 7C26 13 24 19 18 19Z" fill="#F07195" stroke="#C74B71" stroke-width="1.6"/>
      </svg>`,
    cloud: `
      <svg width="38" height="34" viewBox="0 0 38 34" fill="none">
        <path d="M11 26H28C31.5 26 34 23.4 34 20.2C34 17.2 31.7 14.8 28.8 14.5C27.8 10 23.8 7 19.2 7C14.8 7 11.1 10 10.2 14.2C7.2 14.6 5 17.1 5 20.2C5 23.4 7.7 26 11 26Z" fill="#FFE6EE" stroke="#E07D99" stroke-width="2"/>
        <circle cx="15.5" cy="18.5" r="1.4" fill="#6E354B"/>
        <circle cx="22.5" cy="18.5" r="1.4" fill="#6E354B"/>
        <path d="M17.2 21C18.3 22.3 19.7 22.3 20.8 21" stroke="#E07D99" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    coffee: `
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <path d="M8 14H24V22C24 26.4 20.4 30 16 30C11.6 30 8 26.4 8 22V14Z" fill="#FFE8D9" stroke="#C97B63" stroke-width="2"/>
        <path d="M24 16H27C28.7 16 30 17.3 30 19C30 20.7 28.7 22 27 22H24" stroke="#C97B63" stroke-width="2" stroke-linecap="round"/>
        <path d="M16 24C16 24 12.5 21.6 12.5 19.6C12.5 18.5 13.4 17.7 14.4 17.7C15.1 17.7 15.7 18.1 16 18.7C16.3 18.1 16.9 17.7 17.6 17.7C18.6 17.7 19.5 18.5 19.5 19.6C19.5 21.6 16 24 16 24Z" fill="#E86A8C"/>
        <path d="M13 10C13 8.5 14 8 14 6.8" stroke="#E094A8" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M19 10C19 8.5 20 8 20 6.8" stroke="#E094A8" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    moon: `
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <path d="M23.5 24.5C17.5 24.5 13 20 13 14C13 11.4 13.9 9 15.4 7.1C10.5 8 6.8 12.3 6.8 17.5C6.8 23.3 11.5 28 17.3 28C22 28 26 24.9 27.3 20.7C26.2 23 24.9 24.5 23.5 24.5Z" fill="#FFE7B8" stroke="#D59A55" stroke-width="2" stroke-linejoin="round"/>
        <path d="M25 8L26 10.6L28.6 11.6L26 12.6L25 15.2L24 12.6L21.4 11.6L24 10.6L25 8Z" fill="#F07195"/>
      </svg>`,
    sunset: `
      <svg width="38" height="36" viewBox="0 0 38 36" fill="none">
        <path d="M11 23C11 18.6 14.6 15 19 15C23.4 15 27 18.6 27 23" fill="#FFD3B6" stroke="#E0846C" stroke-width="2" stroke-linecap="round"/>
        <path d="M19 8V11M10.5 11.5L12.6 13.6M27.5 11.5L25.4 13.6" stroke="#E89A63" stroke-width="2" stroke-linecap="round"/>
        <path d="M5 23H33" stroke="#E07D99" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M9 27.5H29" stroke="#F3A6BC" stroke-width="2" stroke-linecap="round"/>
        <path d="M14 31H24" stroke="#F7C2D1" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    hearts: `
      <svg width="38" height="36" viewBox="0 0 38 36" fill="none">
        <path d="M15.5 27.5C15.5 27.5 6.5 21.6 6.5 15.2C6.5 12.1 8.8 9.8 11.6 9.8C13.4 9.8 14.8 10.7 15.5 12C16.2 10.7 17.6 9.8 19.4 9.8C22.2 9.8 24.5 12.1 24.5 15.2C24.5 21.6 15.5 27.5 15.5 27.5Z" fill="#FFD6E2" stroke="#E86A8C" stroke-width="2" stroke-linejoin="round"/>
        <path d="M25.5 24C25.5 24 20 20.4 20 16.6C20 14.8 21.4 13.4 23.1 13.4C24.2 13.4 25 14 25.5 14.8C26 14 26.8 13.4 27.9 13.4C29.6 13.4 31 14.8 31 16.6C31 20.4 25.5 24 25.5 24Z" fill="#F07195" stroke="#C74B71" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M28 7L28.8 9L30.8 9.8L28.8 10.6L28 12.6L27.2 10.6L25.2 9.8L27.2 9L28 7Z" fill="#E89A63"/>
      </svg>`,
    stars: `
      <svg width="38" height="36" viewBox="0 0 38 36" fill="none">
        <path d="M16 7L18.4 13.6L25 16L18.4 18.4L16 25L13.6 18.4L7 16L13.6 13.6L16 7Z" fill="#FFE6B8" stroke="#D69553" stroke-width="2" stroke-linejoin="round"/>
        <path d="M27.5 18L29 21.5L32.5 23L29 24.5L27.5 28L26 24.5L22.5 23L26 21.5L27.5 18Z" fill="#FFD1E0" stroke="#E86A8C" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="27" cy="11" r="2" fill="#F28AA8"/>
      </svg>`
  };

  // ============================================================
  // 5. DOM ELEMENTS & APP STATE
  // ============================================================
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const dots = Array.from(document.querySelectorAll(".progress-dots .dot"));
  const soundToggle = document.getElementById("sound-toggle");

  // Scene 0: Envelope
  const openEnvelopeBtn = document.getElementById("open-envelope-btn");
  const envelopeEl = document.getElementById("envelope");

  // Scene 1: Polaroids & Extra Filmstrip
  const polaroidToolbar = document.getElementById("polaroid-toolbar");
  const polaroidTotalBadge = document.getElementById("polaroid-total-badge");
  const polaroidViewSwipeBtn = document.getElementById("polaroid-view-swipe");
  const polaroidViewGridBtn = document.getElementById("polaroid-view-grid");
  const polaroidGrid = document.getElementById("polaroid-grid");
  const polaroidCarouselNav = document.getElementById("polaroid-carousel-nav");
  const polaroidCarouselPrevBtn = document.getElementById("polaroid-carousel-prev");
  const polaroidCarouselNextBtn = document.getElementById("polaroid-carousel-next");
  const extraPhotosSection = document.getElementById("extra-photos-section");
  const extraPhotosCount = document.getElementById("extra-photos-count");
  const extraPhotosStrip = document.getElementById("extra-photos-strip");
  const polaroidsCounter = document.getElementById("polaroids-counter");
  const toPromisesBtn = document.getElementById("to-promises-btn");

  // Photo Lightbox Modal
  const photoLightbox = document.getElementById("photo-lightbox");
  const lightboxCloseBtn = document.getElementById("lightbox-close-btn");
  const lightboxPrevBtn = document.getElementById("lightbox-prev-btn");
  const lightboxNextBtn = document.getElementById("lightbox-next-btn");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");

  // Scene 2: Jar of Promises
  const promiseJarBtn = document.getElementById("promise-jar-btn");
  const promisesList = document.getElementById("promises-list");
  const promisePlaceholder = document.getElementById("promise-placeholder");
  const promiseMeterFill = document.getElementById("promise-meter-fill");
  const promiseCounter = document.getElementById("promise-counter");
  const backToPolaroidsBtn = document.getElementById("back-to-polaroids-btn");
  const toCafeBtn = document.getElementById("to-cafe-btn");

  // Scene 3: Bunny's Little Cafe Mini-Game
  const cafeOrderBadge = document.getElementById("cafe-order-badge");
  const cafeStarsEl = document.getElementById("cafe-stars");
  const cafeBunny = document.getElementById("cafe-bunny");
  const orderBubble = document.getElementById("order-bubble");
  const orderPrompt = document.getElementById("order-prompt");
  const orderTicketItems = document.getElementById("order-ticket-items");
  const traySlots = document.getElementById("tray-slots");
  const trayClearBtn = document.getElementById("tray-clear-btn");
  const cafeMenuGrid = document.getElementById("cafe-menu-grid");
  const secretMenuBtn = document.getElementById("secret-menu-btn");
  const secretItemEmoji = document.getElementById("secret-item-emoji");
  const secretItemName = document.getElementById("secret-item-name");
  const cafeFeedback = document.getElementById("cafe-feedback");
  const cafeServeBtn = document.getElementById("cafe-serve-btn");
  const backToPromisesBtn = document.getElementById("back-to-promises-btn");
  const skipCafeBtn = document.getElementById("skip-cafe-btn");

  // Scene 4: Cozy Kitchen Cooking Game
  const kitchenBoard = document.getElementById("kitchen-board");
  const cookingStepBadge = document.getElementById("cooking-step-badge");
  const cookingStepPills = document.getElementById("cooking-step-pills");
  const kitchenPotStage = document.getElementById("kitchen-pot-stage");
  const cookingDropPop = document.getElementById("cooking-drop-pop");
  const potAddedChips = document.getElementById("pot-added-chips");
  const cookingStatus = document.getElementById("cooking-status");
  const cookingStep1 = document.getElementById("cooking-step-1");
  const cookingIngredientsGrid = document.getElementById("cooking-ingredients-grid");
  const cookingStep2 = document.getElementById("cooking-step-2");
  const cookingStirFill = document.getElementById("cooking-stir-fill");
  const cookingStirCounter = document.getElementById("cooking-stir-counter");
  const cookingStirBtn = document.getElementById("cooking-stir-btn");
  const cookingStep3 = document.getElementById("cooking-step-3");
  const cookingGarnishGrid = document.getElementById("cooking-garnish-grid");
  const cookingResult = document.getElementById("cooking-result");
  const cookingDishGarnish = document.getElementById("cooking-dish-garnish");
  const cookingResultBadge = document.getElementById("cooking-result-badge");
  const cookingDishTitle = document.getElementById("cooking-dish-title");
  const cookingResultNote = document.getElementById("cooking-result-note");
  const toCatchBtn = document.getElementById("to-catch-btn");
  const backToCafeFromCookingBtn = document.getElementById("back-to-cafe-from-cooking-btn");
  const skipCookingBtn = document.getElementById("skip-cooking-btn");

  // Scene 5: Catch My Hearts Across the Miles
  const catchCounter = document.getElementById("catch-counter");
  const catchMeterFill = document.getElementById("catch-meter-fill");
  const catchCanvas = document.getElementById("catch-canvas");
  const catchStartOverlay = document.getElementById("catch-start-overlay");
  const catchStartBtn = document.getElementById("catch-start-btn");
  const catchWinOverlay = document.getElementById("catch-win-overlay");
  const catchWinTitle = document.getElementById("catch-win-title");
  const catchWinMessage = document.getElementById("catch-win-message");
  const toHorrorBtn = document.getElementById("to-horror-btn");
  const catchLeftBtn = document.getElementById("catch-left-btn");
  const catchRightBtn = document.getElementById("catch-right-btn");
  const backToCookingBtn = document.getElementById("back-to-cooking-btn");
  const skipCatchBtn = document.getElementById("skip-catch-btn");

  // Scene 6: Midnight Haunt Flashlight Horror Game
  const horrorFoundBadge = document.getElementById("horror-found-badge");
  const horrorSpooksBadge = document.getElementById("horror-spooks-badge");
  const horrorWalkieText = document.getElementById("horror-walkie-text");
  const horrorCanvas = document.getElementById("horror-canvas");
  const horrorStartOverlay = document.getElementById("horror-start-overlay");
  const horrorStartBtn = document.getElementById("horror-start-btn");
  const horrorWinOverlay = document.getElementById("horror-win-overlay");
  const horrorWinTitle = document.getElementById("horror-win-title");
  const horrorWinMessage = document.getElementById("horror-win-message");
  const toLetterBtn = document.getElementById("to-letter-btn");
  const horrorChecklist = document.getElementById("horror-checklist");
  const backToCatchFromHorrorBtn = document.getElementById("back-to-catch-from-horror-btn");
  const skipHorrorBtn = document.getElementById("skip-horror-btn");

  // Scene 7: A Little Letter From Damiann
  const letterParagraphs = document.getElementById("letter-paragraphs");
  const backToHorrorBtn = document.getElementById("back-to-horror-btn");
  const toQuestionBtn = document.getElementById("to-question-btn");

  // Scene 8: Big Question
  const mascot = document.getElementById("mascot");
  const mascotBubble = document.getElementById("mascot-bubble");
  const choiceArena = document.getElementById("choice-arena");
  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");
  const noBtnText = document.getElementById("no-btn-text");
  const playfulCaption = document.getElementById("playful-caption");
  const gentleOptionBtn = document.getElementById("gentle-option-btn");

  // Scene 9: Celebration & Official Courtship Pass
  const downloadTicketBtn = document.getElementById("download-ticket-btn");
  const shareAnswerBtn = document.getElementById("share-answer-btn");
  const copyAnswerBtn = document.getElementById("copy-answer-btn");
  const copyFeedback = document.getElementById("copy-feedback");
  const replayConfettiBtn = document.getElementById("replay-confetti-btn");
  const replayStoryBtn = document.getElementById("replay-story-btn");

  // Gentle Modal
  const gentleModal = document.getElementById("gentle-modal");
  const closeGentleBtn = document.getElementById("close-gentle-btn");
  const copyGentleBtn = document.getElementById("copy-gentle-btn");
  const gentleCopyFeedback = document.getElementById("gentle-copy-feedback");

  const todayStamp = new Date().toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  const state = {
    currentScene: 0,
    flippedPolaroids: new Set(),
    polaroidViewMode: "grid",
    polaroidResetters: [],
    lightboxItems: [],
    lightboxIndex: 0,
    lightboxTriggerEl: null,
    drawnPromises: 0,
    cafeOrderIndex: 0,
    cafeTray: [],
    cafeLocked: false,
    cookingAdded: new Set(),
    cookingStirs: 0,
    cookingPhase: "ingredients",
    cookingTimer: null,
    noDodgeCount: 0
  };

  // ============================================================
  // 6. HYDRATE CONTENT FROM CONFIG
  // ============================================================
  function hydrateContent() {
    document.title = `For ${CONFIG.herName} 💌`;

    setText("envelope-eyebrow", CONFIG.envelopeEyebrow);
    setText("envelope-title", CONFIG.envelopeTitle);
    setText("envelope-subtitle", CONFIG.envelopeSubtitle);
    setText("envelope-cta", CONFIG.envelopeCta);

    setText("polaroids-heading", CONFIG.polaroidsHeading);
    setText("polaroids-subheading", CONFIG.polaroidsSubheading);
    setText("extra-photos-heading", CONFIG.extraPhotosHeading);
    setText("extra-photos-subheading", CONFIG.extraPhotosSubheading);

    setText("promises-heading", CONFIG.promisesHeading);
    setText("promises-subheading", CONFIG.promisesSubheading);

    if (CONFIG.cafe) {
      setText("cafe-eyebrow", CONFIG.cafe.eyebrow);
      setText("cafe-heading", CONFIG.cafe.heading);
      setText("cafe-subheading", CONFIG.cafe.subheading);
      if (CONFIG.cafe.secretItem) {
        secretItemEmoji.textContent = CONFIG.cafe.secretItem.emoji;
        secretItemName.textContent = CONFIG.cafe.secretItem.name;
      }
    }

    if (CONFIG.cooking) {
      setText("cooking-eyebrow", CONFIG.cooking.eyebrow);
      setText("cooking-heading", CONFIG.cooking.heading);
      setText("cooking-subheading", CONFIG.cooking.subheading);
      setText("cooking-result-badge", CONFIG.cooking.completionBadge);
      setText("cooking-dish-title", CONFIG.cooking.dishName);
      setText("cooking-result-note", CONFIG.cooking.completionNote);
    }

    if (CONFIG.catchGame) {
      setText("catch-eyebrow", CONFIG.catchGame.eyebrow);
      setText("catch-heading", CONFIG.catchGame.heading);
      setText("catch-subheading", CONFIG.catchGame.subheading);
      setText("catch-win-title", CONFIG.catchGame.completionTitle);
      setText("catch-win-message", CONFIG.catchGame.completionMessage);
      if (catchStartBtn && CONFIG.catchGame.startButtonText) {
        catchStartBtn.textContent = CONFIG.catchGame.startButtonText;
      }
    }

    if (CONFIG.horrorGame) {
      setText("horror-eyebrow", CONFIG.horrorGame.eyebrow);
      setText("horror-heading", CONFIG.horrorGame.heading);
      setText("horror-subheading", CONFIG.horrorGame.subheading);
      setText("horror-win-title", CONFIG.horrorGame.completionTitle);
      setText("horror-win-message", CONFIG.horrorGame.completionMessage);
      if (horrorStartBtn && CONFIG.horrorGame.startButtonText) {
        horrorStartBtn.textContent = CONFIG.horrorGame.startButtonText;
      }
    }

    setText("question-lead", CONFIG.questionLead);
    setText("question-her-name", CONFIG.herName);
    setText("question-text", CONFIG.questionText);
    setText("yes-btn-text", CONFIG.yesButtonText);
    setText("no-btn-text", (CONFIG.noButtonStages && CONFIG.noButtonStages[0]) || "Hmm, no?");
    setText("gentle-option-btn", CONFIG.gentleOptionText);
    setText("gentle-modal-title", CONFIG.gentleModalTitle);
    setText("gentle-modal-message", CONFIG.gentleModalMessage);

    setText("celebration-title", CONFIG.celebrationTitle || "Lets play stardew valley na!");
    setText("ticket-choice-label", CONFIG.ticketFeaturedLine || "🌾 Lets play stardew valley na!");
    setText("ticket-her", CONFIG.herName);
    setText("ticket-you", CONFIG.yourName);
    setText("ticket-date-stamp", `ISSUED ${todayStamp.toUpperCase()}`);

    renderPolaroids();
    renderExtraPhotos();
    renderCafeMenu();
    renderCafeStars();
    renderCafeOrder();
    resetCookingGame();
    resetCatchGame();
    resetHorrorGame();
    renderLoveLetter();
    updatePolaroidsCounter();
    updatePromiseProgress();
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  }

  // ============================================================
  // 7. SCENE 1: FLIPPING HANGOUT POLAROIDS, EXTRA FILMSTRIP & LIGHTBOX
  // ============================================================
  const ZOOM_ICON_SVG = `
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="2" />
      <path d="M13.5 13.5L17.5 17.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <path d="M9 6.7V11.3M6.7 9H11.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
    </svg>
  `;

  function getPolaroidPhotoSources(item) {
    const raw = [];
    if (typeof item.photo === "string" && item.photo.trim()) {
      raw.push(item.photo.trim());
    }
    if (Array.isArray(item.photos)) {
      item.photos.forEach((src) => {
        if (typeof src === "string" && src.trim()) {
          raw.push(src.trim());
        }
      });
    }
    // Deduplicate while preserving original order
    return Array.from(new Set(raw));
  }

  function setPolaroidViewMode(mode) {
    const items = Array.isArray(CONFIG.polaroids) ? CONFIG.polaroids : [];
    const allowCarousel = items.length > 4;
    const resolved = allowCarousel && mode === "swipe" ? "swipe" : "grid";
    state.polaroidViewMode = resolved;

    const isCarousel = resolved === "swipe";
    polaroidGrid.classList.toggle("is-carousel", isCarousel);

    if (polaroidViewSwipeBtn && polaroidViewGridBtn) {
      polaroidViewSwipeBtn.classList.toggle("is-active", isCarousel);
      polaroidViewSwipeBtn.setAttribute("aria-pressed", String(isCarousel));
      polaroidViewGridBtn.classList.toggle("is-active", !isCarousel);
      polaroidViewGridBtn.setAttribute("aria-pressed", String(!isCarousel));
    }
    if (polaroidCarouselNav) {
      polaroidCarouselNav.hidden = !isCarousel;
    }
  }

  function setupPolaroidLayout(count) {
    const showToolbar = count > 4;
    if (polaroidToolbar) {
      polaroidToolbar.hidden = !showToolbar;
    }
    if (polaroidTotalBadge) {
      polaroidTotalBadge.textContent = `${count} ${count === 1 ? "memory" : "memories"}`;
    }
    if (showToolbar) {
      const initialMode = window.innerWidth <= 680 ? "swipe" : "grid";
      setPolaroidViewMode(initialMode);
    } else {
      setPolaroidViewMode("grid");
    }
  }

  if (polaroidViewSwipeBtn) {
    polaroidViewSwipeBtn.addEventListener("click", () => {
      Sound.chimeTrayTap();
      setPolaroidViewMode("swipe");
    });
  }

  if (polaroidViewGridBtn) {
    polaroidViewGridBtn.addEventListener("click", () => {
      Sound.chimeTrayTap();
      setPolaroidViewMode("grid");
    });
  }

  if (polaroidCarouselPrevBtn) {
    polaroidCarouselPrevBtn.addEventListener("click", () => {
      Sound.chimeTrayTap();
      const step = Math.max(260, polaroidGrid.clientWidth * 0.78);
      polaroidGrid.scrollBy({ left: -step, behavior: "smooth" });
    });
  }

  if (polaroidCarouselNextBtn) {
    polaroidCarouselNextBtn.addEventListener("click", () => {
      Sound.chimeTrayTap();
      const step = Math.max(260, polaroidGrid.clientWidth * 0.78);
      polaroidGrid.scrollBy({ left: step, behavior: "smooth" });
    });
  }

  function renderPolaroids() {
    const items = Array.isArray(CONFIG.polaroids) ? CONFIG.polaroids : [];
    polaroidGrid.innerHTML = "";
    state.polaroidResetters = [];

    setupPolaroidLayout(items.length);

    items.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "polaroid-card";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-expanded", "false");
      card.setAttribute(
        "aria-label",
        `Flip Polaroid memory: ${item.caption || item.title || `Memory ${index + 1}`}`
      );

      const fallbackSvg = ICONS[item.fallbackIcon] || ICONS.tulip;
      const dateText = item.date || "";
      const captionText = item.caption || "";
      const titleText = item.title || "";
      const messageText = item.message || "";
      const signoffText = item.signoff || "";

      card.innerHTML = `
        <div class="polaroid-inner">
          <div class="polaroid-face polaroid-front">
            <div class="polaroid-photo-frame">
              ${dateText ? `<span class="polaroid-date-pill">${escapeHtml(dateText)}</span>` : ""}
              <button
                type="button"
                class="polaroid-zoom-btn polaroid-ctrl"
                aria-label="View full-size photo"
                title="View full-size photo"
                hidden
              >
                ${ZOOM_ICON_SVG}
              </button>
              <div class="polaroid-fallback">
                <div class="polaroid-fallback-badge">${fallbackSvg}</div>
                <span class="polaroid-fallback-hint">Sweet Memory</span>
              </div>
              <img class="polaroid-photo" alt="${escapeHtml(captionText || titleText)}" hidden />
              <button
                type="button"
                class="polaroid-photo-nav is-prev polaroid-ctrl"
                aria-label="Previous photo in this Polaroid"
                hidden
              >
                ‹
              </button>
              <button
                type="button"
                class="polaroid-photo-nav is-next polaroid-ctrl"
                aria-label="Next photo in this Polaroid"
                hidden
              >
                ›
              </button>
              <div class="polaroid-photo-dots polaroid-ctrl" hidden></div>
            </div>
            <div class="polaroid-caption-row">
              <span class="polaroid-caption">${escapeHtml(captionText)}</span>
              <span class="polaroid-flip-hint">Flip ↻</span>
            </div>
          </div>

          <div class="polaroid-face polaroid-back">
            <div>
              ${dateText ? `<span class="polaroid-back-tag">${escapeHtml(dateText)}</span>` : ""}
              <h3 class="polaroid-back-title">${escapeHtml(titleText)}</h3>
              <p class="polaroid-back-body">${escapeHtml(messageText)}</p>
            </div>
            ${signoffText ? `<span class="polaroid-signoff">♥ ${escapeHtml(signoffText)}</span>` : ""}
          </div>
        </div>
      `;

      const img = card.querySelector(".polaroid-photo");
      const fallback = card.querySelector(".polaroid-fallback");
      const zoomBtn = card.querySelector(".polaroid-zoom-btn");
      const prevBtn = card.querySelector(".polaroid-photo-nav.is-prev");
      const nextBtn = card.querySelector(".polaroid-photo-nav.is-next");
      const dotsWrap = card.querySelector(".polaroid-photo-dots");

      const candidates = getPolaroidPhotoSources(item);
      const resolvedSlots = new Array(candidates.length).fill(null);
      let loadedPhotos = [];
      let currentPhotoIdx = 0;
      let userNavigated = false;

      function syncPhotoFrame() {
        if (loadedPhotos.length === 0) {
          img.hidden = true;
          if (fallback) fallback.hidden = false;
          if (zoomBtn) zoomBtn.hidden = true;
          if (prevBtn) prevBtn.hidden = true;
          if (nextBtn) nextBtn.hidden = true;
          if (dotsWrap) dotsWrap.hidden = true;
          return;
        }

        if (currentPhotoIdx >= loadedPhotos.length) {
          currentPhotoIdx = 0;
        }

        const activeSrc = loadedPhotos[currentPhotoIdx];
        if (img.getAttribute("src") !== activeSrc) {
          img.src = activeSrc;
        }
        img.hidden = false;
        if (fallback) fallback.hidden = true;
        if (zoomBtn) zoomBtn.hidden = false;

        const hasMultiple = loadedPhotos.length > 1;
        if (prevBtn) prevBtn.hidden = !hasMultiple;
        if (nextBtn) nextBtn.hidden = !hasMultiple;
        if (dotsWrap) {
          dotsWrap.hidden = !hasMultiple;
          if (hasMultiple) {
            dotsWrap.innerHTML = "";
            loadedPhotos.forEach((_, dotIdx) => {
              const dot = document.createElement("button");
              dot.type = "button";
              dot.className = `polaroid-photo-dot polaroid-ctrl${dotIdx === currentPhotoIdx ? " is-active" : ""}`;
              dot.setAttribute("aria-label", `Show photo ${dotIdx + 1} of ${loadedPhotos.length}`);
              dot.addEventListener("click", (e) => {
                e.stopPropagation();
                userNavigated = true;
                currentPhotoIdx = dotIdx;
                Sound.chimeTrayTap();
                syncPhotoFrame();
              });
              dotsWrap.appendChild(dot);
            });
          }
        }
      }

      // Probe each configured photo cleanly so missing files never show broken images
      candidates.forEach((src, slotIdx) => {
        const probe = new Image();
        probe.onload = () => {
          if (probe.naturalWidth > 0) {
            const prevActiveSrc = loadedPhotos[currentPhotoIdx];
            resolvedSlots[slotIdx] = src;
            loadedPhotos = resolvedSlots.filter(Boolean);
            if (userNavigated && prevActiveSrc) {
              const preservedIdx = loadedPhotos.indexOf(prevActiveSrc);
              if (preservedIdx !== -1) currentPhotoIdx = preservedIdx;
            }
            syncPhotoFrame();
          }
        };
        probe.onerror = () => {
          resolvedSlots[slotIdx] = null;
        };
        probe.src = src;
      });

      if (prevBtn) {
        prevBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (loadedPhotos.length <= 1) return;
          userNavigated = true;
          currentPhotoIdx = (currentPhotoIdx - 1 + loadedPhotos.length) % loadedPhotos.length;
          Sound.chimeTrayTap();
          syncPhotoFrame();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (loadedPhotos.length <= 1) return;
          userNavigated = true;
          currentPhotoIdx = (currentPhotoIdx + 1) % loadedPhotos.length;
          Sound.chimeTrayTap();
          syncPhotoFrame();
        });
      }

      if (zoomBtn) {
        zoomBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (loadedPhotos.length === 0) return;
          Sound.chimeTrayTap();
          const lightboxList = loadedPhotos.map((src) => ({
            src,
            caption: captionText || titleText || "Sweet Memory",
            date: dateText
          }));
          openLightbox(lightboxList, currentPhotoIdx, zoomBtn);
        });
      }

      function toggleFlip() {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-expanded", String(flipped));
        state.flippedPolaroids.add(index);
        Sound.chimeFlip();
        updatePolaroidsCounter();
      }

      card.addEventListener("click", (e) => {
        if (e.target.closest(".polaroid-ctrl")) return;
        toggleFlip();
      });

      card.addEventListener("keydown", (e) => {
        if (e.target !== card) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleFlip();
        }
      });

      state.polaroidResetters.push(() => {
        userNavigated = false;
        currentPhotoIdx = 0;
        syncPhotoFrame();
      });

      polaroidGrid.appendChild(card);
    });
  }

  function updatePolaroidsCounter() {
    const total = (CONFIG.polaroids || []).length;
    const count = state.flippedPolaroids.size;
    if (total === 0) {
      polaroidsCounter.textContent = "0 memories";
      return;
    }
    polaroidsCounter.textContent =
      count === total
        ? `All ${total} memories read ♥`
        : `${count} of ${total} flipped`;
  }

  // Optional "More little moments" Mini-Polaroid Filmstrip (CONFIG.extraPhotos)
  function renderExtraPhotos() {
    if (!extraPhotosSection || !extraPhotosStrip) return;

    const rawList = Array.isArray(CONFIG.extraPhotos) ? CONFIG.extraPhotos : [];
    extraPhotosStrip.innerHTML = "";
    extraPhotosSection.hidden = true;

    const normalized = rawList
      .map((entry, idx) => {
        if (typeof entry === "string" && entry.trim()) {
          return { src: entry.trim(), caption: `Moment ${idx + 1}`, date: "" };
        }
        if (entry && typeof entry.src === "string" && entry.src.trim()) {
          return {
            src: entry.src.trim(),
            caption: typeof entry.caption === "string" ? entry.caption.trim() : "",
            date: typeof entry.date === "string" ? entry.date.trim() : ""
          };
        }
        return null;
      })
      .filter(Boolean);

    if (normalized.length === 0) return;

    const loadedSlots = new Array(normalized.length).fill(null);

    function syncExtraSection() {
      const loadedList = loadedSlots.filter(Boolean);
      const count = loadedList.length;
      extraPhotosSection.hidden = count === 0;
      if (extraPhotosCount) {
        extraPhotosCount.textContent = `${count} ${count === 1 ? "snapshot" : "snapshots"}`;
      }
    }

    normalized.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "extra-polaroid";
      btn.setAttribute("role", "listitem");
      btn.setAttribute(
        "aria-label",
        `View photo: ${item.caption || `Extra memory ${idx + 1}`}`
      );
      btn.hidden = true;

      btn.innerHTML = `
        <div class="extra-polaroid-img-wrap">
          ${item.date ? `<span class="extra-polaroid-date">${escapeHtml(item.date)}</span>` : ""}
          <img class="extra-polaroid-img" src="${escapeHtml(item.src)}" alt="${escapeHtml(item.caption || "Little moment")}" />
        </div>
        ${item.caption ? `<span class="extra-polaroid-caption">${escapeHtml(item.caption)}</span>` : ""}
      `;

      const img = btn.querySelector(".extra-polaroid-img");

      const handleLoad = () => {
        if (img.naturalWidth > 0) {
          loadedSlots[idx] = item;
          btn.hidden = false;
          syncExtraSection();
        }
      };

      const handleError = () => {
        loadedSlots[idx] = null;
        btn.hidden = true;
        syncExtraSection();
      };

      img.addEventListener("load", handleLoad);
      img.addEventListener("error", handleError);

      btn.addEventListener("click", () => {
        const loadedList = loadedSlots.filter(Boolean);
        const startIdx = loadedList.indexOf(item);
        if (startIdx === -1) return;
        Sound.chimeTrayTap();
        openLightbox(loadedList, startIdx, btn);
      });

      extraPhotosStrip.appendChild(btn);

      if (img.complete && img.naturalWidth > 0) {
        handleLoad();
      }
    });
  }

  // Tap-to-Zoom Photo Lightbox Modal
  function openLightbox(items, startIndex = 0, triggerEl = null) {
    if (!photoLightbox || !Array.isArray(items) || items.length === 0) return;
    state.lightboxItems = items;
    state.lightboxIndex = Math.max(0, Math.min(startIndex, items.length - 1));
    state.lightboxTriggerEl = triggerEl || document.activeElement;

    renderLightboxSlide();
    photoLightbox.hidden = false;
    if (lightboxCloseBtn) {
      lightboxCloseBtn.focus();
    }
  }

  function renderLightboxSlide() {
    const items = state.lightboxItems;
    const current = items[state.lightboxIndex];
    if (!current || !lightboxImg) return;

    lightboxImg.src = current.src;
    lightboxImg.alt = current.caption || "Memory photo";

    if (lightboxCaption) {
      const label = current.date && current.caption
        ? `${current.date} • ${current.caption}`
        : current.caption || current.date || "";
      lightboxCaption.textContent = label;
    }

    const hasMultiple = items.length > 1;
    if (lightboxPrevBtn) lightboxPrevBtn.hidden = !hasMultiple;
    if (lightboxNextBtn) lightboxNextBtn.hidden = !hasMultiple;
    if (lightboxCounter) {
      lightboxCounter.textContent = hasMultiple
        ? `${state.lightboxIndex + 1} / ${items.length}`
        : "";
    }
  }

  function stepLightbox(delta) {
    if (state.lightboxItems.length <= 1) return;
    state.lightboxIndex =
      (state.lightboxIndex + delta + state.lightboxItems.length) %
      state.lightboxItems.length;
    Sound.chimeTrayTap();
    renderLightboxSlide();
  }

  function closeLightbox() {
    if (!photoLightbox || photoLightbox.hidden) return;
    photoLightbox.hidden = true;
    if (lightboxImg) lightboxImg.removeAttribute("src");
    const trigger = state.lightboxTriggerEl;
    state.lightboxTriggerEl = null;
    if (trigger && typeof trigger.focus === "function") {
      trigger.focus();
    }
  }

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener("click", closeLightbox);
  }
  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener("click", () => stepLightbox(-1));
  }
  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener("click", () => stepLightbox(1));
  }
  if (photoLightbox) {
    photoLightbox.addEventListener("click", (e) => {
      if (
        e.target === photoLightbox ||
        e.target.classList.contains("lightbox-dialog") ||
        e.target.classList.contains("lightbox-stage")
      ) {
        closeLightbox();
      }
    });

    // Mobile touch-swipe support inside the lightbox
    let touchStartX = null;
    photoLightbox.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      },
      { passive: true }
    );
    photoLightbox.addEventListener(
      "touchend",
      (e) => {
        if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) >= 42) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );
  }

  document.addEventListener("keydown", (e) => {
    if (photoLightbox && !photoLightbox.hidden) {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        stepLightbox(-1);
      } else if (e.key === "ArrowRight") {
        stepLightbox(1);
      }
      return;
    }
    if (gentleModal && !gentleModal.hidden && e.key === "Escape") {
      gentleModal.hidden = true;
    }
  });

  // ============================================================
  // 8. SCENE 2: JAR OF PROMISES
  // ============================================================
  toPromisesBtn.addEventListener("click", () => {
    Sound.chimeFlip();
    goToScene(2);
  });

  backToPolaroidsBtn.addEventListener("click", () => {
    goToScene(1);
  });

  promiseJarBtn.addEventListener("click", () => {
    const promises = CONFIG.promises || [];
    if (state.drawnPromises >= promises.length) return;

    const current = promises[state.drawnPromises];
    Sound.chimePop(state.drawnPromises);

    promiseJarBtn.classList.remove("is-wiggling");
    void promiseJarBtn.offsetWidth;
    promiseJarBtn.classList.add("is-wiggling");

    if (state.drawnPromises === 0 && promisePlaceholder) {
      promisePlaceholder.hidden = true;
    }

    const jarHeart = document.querySelector(`.jh-${state.drawnPromises + 1}`);
    if (jarHeart) {
      jarHeart.classList.add("is-drawn");
    }

    const card = document.createElement("div");
    card.className = "promise-item";
    card.innerHTML = `
      <span class="promise-emoji" aria-hidden="true">${escapeHtml(current.emoji)}</span>
      <div>
        <p class="promise-title">${escapeHtml(current.title)}</p>
        <p class="promise-text">${escapeHtml(current.text)}</p>
      </div>
    `;
    promisesList.appendChild(card);

    state.drawnPromises += 1;
    updatePromiseProgress();
  });

  function updatePromiseProgress() {
    const total = (CONFIG.promises || []).length || 6;
    const pct = Math.min(100, (state.drawnPromises / total) * 100);
    promiseMeterFill.style.width = `${pct}%`;

    if (state.drawnPromises >= total) {
      promiseCounter.textContent = "All promises unlocked! ♥";
      toCafeBtn.disabled = false;
    } else {
      promiseCounter.textContent = `${state.drawnPromises} of ${total} promises drawn`;
      toCafeBtn.disabled = true;
    }
  }

  toCafeBtn.addEventListener("click", () => {
    Sound.chimeOpen();
    goToScene(3);
  });

  // ============================================================
  // 9. SCENE 3: BUNNY'S LITTLE CAFE MINI-GAME
  // ============================================================
  function getMenuItemById(id) {
    const cafe = CONFIG.cafe || {};
    if (cafe.secretItem && cafe.secretItem.id === id) {
      return cafe.secretItem;
    }
    return (cafe.menu || []).find((m) => m.id === id) || { id, emoji: "🍽️", name: id };
  }

  function renderCafeMenu() {
    const menu = (CONFIG.cafe && CONFIG.cafe.menu) || [];
    cafeMenuGrid.innerHTML = "";

    menu.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu-item-btn";
      btn.innerHTML = `
        <span class="menu-emoji" aria-hidden="true">${escapeHtml(item.emoji)}</span>
        <span class="menu-name">${escapeHtml(item.name)}</span>
      `;
      btn.addEventListener("click", () => addToTray(item.id));
      cafeMenuGrid.appendChild(btn);
    });
  }

  function renderCafeStars() {
    const orders = (CONFIG.cafe && CONFIG.cafe.orders) || [];
    const total = orders.length;
    cafeStarsEl.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const star = document.createElement("span");
      star.className = "star";
      star.textContent = "♡";
      cafeStarsEl.appendChild(star);
    }
  }

  function renderCafeOrder() {
    const orders = (CONFIG.cafe && CONFIG.cafe.orders) || [];
    const total = orders.length;
    const idx = Math.min(state.cafeOrderIndex, total - 1);
    const order = orders[idx];
    if (!order) return;

    cafeOrderBadge.textContent = order.isSecret
      ? `✨ Secret Order (${idx + 1} / ${total})`
      : `Order ${idx + 1} / ${total}`;

    // Update heart stars
    const stars = cafeStarsEl.querySelectorAll(".star");
    stars.forEach((s, i) => {
      const filled = i < state.cafeOrderIndex;
      s.textContent = filled ? "♥" : "♡";
      s.classList.toggle("is-filled", filled);
    });

    cafeBunny.dataset.state = "waiting";
    orderBubble.classList.toggle("is-secret", Boolean(order.isSecret));
    orderPrompt.textContent = order.customerPrompt;

    orderTicketItems.innerHTML = "";
    order.items.forEach((itemId) => {
      const item = getMenuItemById(itemId);
      const pill = document.createElement("span");
      pill.className = `order-pill${order.isSecret ? " is-secret-pill" : ""}`;
      pill.textContent = `${item.emoji} ${item.name}`;
      orderTicketItems.appendChild(pill);
    });

    // Show secret menu button on final special order
    secretMenuBtn.hidden = !order.isSecret;
    cafeFeedback.textContent = "";
    renderTray();
  }

  function addToTray(itemId) {
    if (state.cafeLocked) return;
    if (state.cafeTray.length >= 3) {
      cafeFeedback.textContent = "Tray is full! Tap an item on the tray to swap it 🍽️";
      Sound.chimeSoftOops();
      return;
    }
    state.cafeTray.push(itemId);
    Sound.chimeTrayTap();
    cafeFeedback.textContent = "";
    renderTray();
  }

  function removeFromTray(slotIndex) {
    if (state.cafeLocked) return;
    state.cafeTray.splice(slotIndex, 1);
    Sound.chimeTrayTap();
    renderTray();
  }

  function renderTray() {
    traySlots.innerHTML = "";

    if (state.cafeTray.length === 0) {
      const empty = document.createElement("span");
      empty.className = "tray-empty";
      empty.textContent = "Tap items from the counter below...";
      traySlots.appendChild(empty);
      cafeServeBtn.disabled = true;
      return;
    }

    state.cafeTray.forEach((itemId, idx) => {
      const item = getMenuItemById(itemId);
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "tray-chip";
      chip.title = "Tap to remove from tray";
      chip.innerHTML = `<span>${escapeHtml(item.emoji)}</span><span>${escapeHtml(item.name)}</span><span aria-hidden="true">×</span>`;
      chip.addEventListener("click", () => removeFromTray(idx));
      traySlots.appendChild(chip);
    });

    cafeServeBtn.disabled = state.cafeLocked;
  }

  secretMenuBtn.addEventListener("click", () => {
    const secretId = CONFIG.cafe && CONFIG.cafe.secretItem && CONFIG.cafe.secretItem.id;
    if (!secretId || state.cafeLocked) return;
    // Keep secret tray crisp with just the secret item
    state.cafeTray = [secretId];
    Sound.chimeFlip();
    cafeFeedback.textContent = "Ready to serve the secret order! 🌷";
    renderTray();
  });

  trayClearBtn.addEventListener("click", () => {
    if (state.cafeLocked) return;
    state.cafeTray = [];
    cafeFeedback.textContent = "";
    renderTray();
  });

  cafeServeBtn.addEventListener("click", () => {
    if (state.cafeLocked) return;
    const orders = (CONFIG.cafe && CONFIG.cafe.orders) || [];
    const current = orders[state.cafeOrderIndex];
    if (!current) return;

    const expected = [...current.items].sort().join("|");
    const actual = [...state.cafeTray].sort().join("|");

    if (expected === actual) {
      // Correct order served!
      state.cafeLocked = true;
      cafeServeBtn.disabled = true;
      Sound.chimeCafeBell();
      cafeBunny.dataset.state = "happy";
      cafeFeedback.textContent = current.happyReaction;

      const stars = cafeStarsEl.querySelectorAll(".star");
      if (stars[state.cafeOrderIndex]) {
        stars[state.cafeOrderIndex].textContent = "♥";
        stars[state.cafeOrderIndex].classList.add("is-filled");
      }

      const isFinalOrder = state.cafeOrderIndex >= orders.length - 1;
      if (isFinalOrder) {
        launchConfetti(60);
      }

      setTimeout(() => {
        state.cafeTray = [];
        state.cafeLocked = false;
        if (isFinalOrder) {
          Sound.chimeOpen();
          goToScene(4);
        } else {
          state.cafeOrderIndex += 1;
          renderCafeOrder();
        }
      }, isFinalOrder ? 1550 : 1250);
    } else {
      // Gentle cute hint, no penalty
      Sound.chimeSoftOops();
      cafeBunny.dataset.state = "oops";
      cafeFeedback.textContent = "Hehe, almost Chef! Match the bunny's speech bubble & try again 💕";
      setTimeout(() => {
        if (!state.cafeLocked) {
          cafeBunny.dataset.state = "waiting";
        }
      }, 950);
    }
  });

  backToPromisesBtn.addEventListener("click", () => {
    goToScene(2);
  });

  skipCafeBtn.addEventListener("click", () => {
    Sound.chimeOpen();
    goToScene(4);
  });

  // ============================================================
  // 9B. SCENE 4: MINI-GAME 02 • COZY KITCHEN COOKING GAME
  // ============================================================
  function updateCookingStepPills(activeStep) {
    if (!cookingStepPills) return;
    cookingStepPills.querySelectorAll(".step-pill").forEach((pill) => {
      const num = Number(pill.dataset.cookingStep);
      pill.classList.toggle("is-active", num === activeStep);
      pill.classList.toggle("is-done", num < activeStep);
    });
  }

  function setCookingPhase(phase) {
    state.cookingPhase = phase;
    if (kitchenBoard) kitchenBoard.dataset.phase = phase;

    if (cookingStep1) cookingStep1.hidden = phase !== "ingredients";
    if (cookingStep2) cookingStep2.hidden = phase !== "stir";
    if (cookingStep3) cookingStep3.hidden = phase !== "garnish";
    if (cookingResult) cookingResult.hidden = phase !== "done";

    if (phase === "ingredients") {
      if (cookingStepBadge) cookingStepBadge.textContent = "Step 1 / 3 • Add Ingredients";
      updateCookingStepPills(1);
    } else if (phase === "stir") {
      if (cookingStepBadge) cookingStepBadge.textContent = "Step 2 / 3 • Stir & Simmer";
      updateCookingStepPills(2);
    } else if (phase === "garnish") {
      if (cookingStepBadge) cookingStepBadge.textContent = "Step 3 / 3 • Pick a Garnish";
      updateCookingStepPills(3);
    } else {
      if (cookingStepBadge) cookingStepBadge.textContent = "Dinner Ready! ♥";
      updateCookingStepPills(4);
    }
  }

  function triggerDropPop(emoji) {
    if (!cookingDropPop) return;
    cookingDropPop.textContent = emoji;
    cookingDropPop.classList.remove("is-dropping");
    void cookingDropPop.offsetWidth;
    cookingDropPop.classList.add("is-dropping");
  }

  function triggerPotStirAnimation() {
    if (!kitchenPotStage) return;
    kitchenPotStage.classList.remove("is-stirring");
    void kitchenPotStage.offsetWidth;
    kitchenPotStage.classList.add("is-stirring");
  }

  function renderCookingIngredients() {
    if (!cookingIngredientsGrid) return;
    const cfg = CONFIG.cooking || {};
    const ingredients = cfg.ingredients || [];
    cookingIngredientsGrid.innerHTML = "";

    ingredients.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ingredient-btn";
      btn.innerHTML = `
        <span class="ingredient-emoji" aria-hidden="true">${escapeHtml(item.emoji)}</span>
        <span>${escapeHtml(item.name)}</span>
      `;
      btn.addEventListener("click", () => {
        if (state.cookingPhase !== "ingredients" || state.cookingAdded.has(item.id)) return;
        state.cookingAdded.add(item.id);
        btn.classList.add("is-added");
        btn.disabled = true;

        Sound.chimePop(state.cookingAdded.size - 1);
        triggerDropPop(item.emoji);

        if (potAddedChips) {
          const chip = document.createElement("span");
          chip.className = "pot-chip";
          chip.textContent = `${item.emoji} ${item.name}`;
          potAddedChips.appendChild(chip);
        }

        if (cookingStatus) {
          cookingStatus.textContent = item.reaction || `${item.name} added to the pot!`;
        }

        if (state.cookingAdded.size >= ingredients.length) {
          clearTimeout(state.cookingTimer);
          state.cookingTimer = setTimeout(() => {
            setCookingPhase("stir");
            if (cookingStatus) {
              cookingStatus.textContent = "All ingredients in! Tap Stir the Pot to simmer with love!";
            }
          }, 480);
        }
      });

      cookingIngredientsGrid.appendChild(btn);
    });
  }

  function renderCookingGarnishes() {
    if (!cookingGarnishGrid) return;
    const cfg = CONFIG.cooking || {};
    const garnishes = cfg.garnishes || [];
    cookingGarnishGrid.innerHTML = "";

    garnishes.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "garnish-btn";
      btn.innerHTML = `
        <span class="garnish-emoji" aria-hidden="true">${escapeHtml(item.emoji)}</span>
        <span>${escapeHtml(item.name)}</span>
      `;
      btn.addEventListener("click", () => {
        if (state.cookingPhase !== "garnish") return;
        if (cookingDishGarnish) cookingDishGarnish.textContent = item.emoji;
        if (cookingStatus) {
          cookingStatus.textContent = `Plated with ${item.name}! Chef Chloe does it again! ✨`;
        }
        Sound.chimeCelebrate();
        launchConfetti(65);
        setCookingPhase("done");
      });

      cookingGarnishGrid.appendChild(btn);
    });
  }

  function updateCookingStirUI() {
    const cfg = CONFIG.cooking || {};
    const needed = cfg.stirsNeeded || 6;
    const pct = Math.min(100, (state.cookingStirs / needed) * 100);
    if (cookingStirFill) cookingStirFill.style.width = `${pct}%`;
    if (cookingStirCounter) {
      cookingStirCounter.textContent = `${state.cookingStirs} / ${needed} stirs`;
    }
    if (cookingStirBtn) {
      cookingStirBtn.disabled = state.cookingStirs >= needed;
    }
  }

  function resetCookingGame() {
    clearTimeout(state.cookingTimer);
    state.cookingAdded.clear();
    state.cookingStirs = 0;
    if (potAddedChips) potAddedChips.innerHTML = "";
    if (cookingDropPop) {
      cookingDropPop.textContent = "";
      cookingDropPop.classList.remove("is-dropping");
    }
    if (kitchenPotStage) kitchenPotStage.classList.remove("is-stirring");
    if (cookingStatus) {
      cookingStatus.textContent = "Tap all 4 ingredients below to toss them into the pot!";
    }
    renderCookingIngredients();
    renderCookingGarnishes();
    updateCookingStirUI();
    setCookingPhase("ingredients");
  }

  if (cookingStirBtn) {
    cookingStirBtn.addEventListener("click", () => {
      if (state.cookingPhase !== "stir") return;
      const cfg = CONFIG.cooking || {};
      const needed = cfg.stirsNeeded || 6;
      if (state.cookingStirs >= needed) return;

      state.cookingStirs += 1;
      Sound.chimePop(state.cookingStirs - 1);
      triggerPotStirAnimation();
      updateCookingStirUI();

      const reactions = cfg.stirReactions || [
        "Smelling so good already!",
        "Chef Chloe magic!",
        "Almost ready!"
      ];
      const msg = reactions[Math.min(state.cookingStirs - 1, reactions.length - 1)];
      if (cookingStatus) cookingStatus.textContent = msg;

      if (state.cookingStirs >= needed) {
        clearTimeout(state.cookingTimer);
        state.cookingTimer = setTimeout(() => {
          Sound.chimeCafeBell();
          setCookingPhase("garnish");
          if (cookingStatus) {
            cookingStatus.textContent = "Simmered with love! Pick your favorite finishing touch!";
          }
        }, 520);
      }
    });
  }

  if (backToCafeFromCookingBtn) {
    backToCafeFromCookingBtn.addEventListener("click", () => {
      goToScene(3);
    });
  }

  if (toCatchBtn) {
    toCatchBtn.addEventListener("click", () => {
      Sound.chimeOpen();
      goToScene(5);
    });
  }

  if (skipCookingBtn) {
    skipCookingBtn.addEventListener("click", () => {
      Sound.chimeOpen();
      goToScene(5);
    });
  }

  // ============================================================
  // 9C. SCENE 5: MINI-GAME 03 • CATCH MY HEARTS ACROSS THE MILES
  // ============================================================
  const catchCtx = catchCanvas ? catchCanvas.getContext("2d") : null;
  const CATCH_W = 540;
  const CATCH_H = 330;

  const CatchGame = {
    running: false,
    completed: false,
    rafId: null,
    lastTime: 0,
    spawnTimer: 0,
    caught: 0,
    target: 10,
    bunnyX: CATCH_W / 2,
    bunnyTargetX: null,
    bunnyHappyTimer: 0,
    keys: { left: false, right: false },
    dragging: false,
    items: [],
    pops: [],
    clouds: [
      { x: 90, y: 52, s: 1.0, speed: 12 },
      { x: 295, y: 38, s: 0.8, speed: 9 },
      { x: 455, y: 66, s: 0.9, speed: 14 }
    ],

    getTarget() {
      return (CONFIG.catchGame && CONFIG.catchGame.targetCount) || 10;
    },

    updateHUD() {
      this.target = this.getTarget();
      if (catchCounter) {
        catchCounter.textContent = `${this.caught} / ${this.target} caught`;
      }
      if (catchMeterFill) {
        const pct = Math.min(100, (this.caught / this.target) * 100);
        catchMeterFill.style.width = `${pct}%`;
      }
    },

    reset() {
      this.stop();
      this.completed = false;
      this.caught = 0;
      this.target = this.getTarget();
      this.bunnyX = CATCH_W / 2;
      this.bunnyTargetX = null;
      this.bunnyHappyTimer = 0;
      this.spawnTimer = 0.25;
      this.items = [];
      this.pops = [];
      this.updateHUD();
      if (catchStartBtn) {
        catchStartBtn.textContent =
          (CONFIG.catchGame && CONFIG.catchGame.startButtonText) || "Start Catching ♥";
      }
      if (catchStartOverlay) catchStartOverlay.hidden = false;
      if (catchWinOverlay) catchWinOverlay.hidden = true;
      this.draw();
    },

    start() {
      if (this.completed) return;
      if (catchStartOverlay) catchStartOverlay.hidden = true;
      if (catchWinOverlay) catchWinOverlay.hidden = true;
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      Sound.chimeOpen();
      if (this.items.length === 0) {
        this.spawnItem();
      }
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    },

    stop() {
      const wasRunning = this.running;
      this.running = false;
      this.keys.left = false;
      this.keys.right = false;
      this.dragging = false;
      this.bunnyTargetX = null;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (wasRunning && !this.completed && catchStartOverlay) {
        if (catchStartBtn && this.caught > 0) {
          catchStartBtn.textContent = "Continue Catching ♥";
        }
        catchStartOverlay.hidden = false;
      }
    },

    nudge(delta) {
      if (!this.running) return;
      this.bunnyTargetX = null;
      this.bunnyX = Math.max(46, Math.min(CATCH_W - 46, this.bunnyX + delta));
    },

    spawnItem() {
      const types = ["heart", "heart", "tulip", "letter"];
      const kind = types[Math.floor(Math.random() * types.length)];
      this.items.push({
        x: 44 + Math.random() * (CATCH_W - 88),
        y: -22,
        vy: 96 + Math.random() * 48,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 12 + Math.random() * 14,
        kind
      });
    },

    loop(now) {
      if (!this.running || state.currentScene !== 5) {
        this.stop();
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      this.update(dt);
      this.draw();

      if (this.running) {
        this.rafId = requestAnimationFrame((ts) => this.loop(ts));
      }
    },

    update(dt) {
      // Clouds drift gently
      for (const c of this.clouds) {
        c.x += c.speed * dt;
        if (c.x > CATCH_W + 60) c.x = -60;
      }

      // Move bunny smoothly via keys or pointer target
      const moveSpeed = 350;
      if (this.keys.left) {
        this.bunnyTargetX = null;
        this.bunnyX -= moveSpeed * dt;
      }
      if (this.keys.right) {
        this.bunnyTargetX = null;
        this.bunnyX += moveSpeed * dt;
      }
      if (this.bunnyTargetX !== null) {
        const diff = this.bunnyTargetX - this.bunnyX;
        this.bunnyX += diff * Math.min(1, dt * 16);
      }
      this.bunnyX = Math.max(46, Math.min(CATCH_W - 46, this.bunnyX));

      if (this.bunnyHappyTimer > 0) {
        this.bunnyHappyTimer = Math.max(0, this.bunnyHappyTimer - dt);
      }

      // Spawn cozy falling items
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.items.length < 5) {
        this.spawnItem();
        this.spawnTimer = 0.78 + Math.random() * 0.42;
      }

      // Update falling items & generous basket catch hitbox
      const basketY = 266;
      for (let i = this.items.length - 1; i >= 0; i--) {
        const item = this.items[i];
        item.swayPhase += dt * 2.2;
        item.y += item.vy * dt;
        const drawX = Math.max(24, Math.min(CATCH_W - 24, item.x + Math.sin(item.swayPhase) * item.swayAmp));

        const dx = Math.abs(drawX - this.bunnyX);
        const dy = Math.abs(item.y - basketY);
        if (dx < 52 && dy < 32) {
          this.items.splice(i, 1);
          this.caught += 1;
          this.bunnyHappyTimer = 0.42;
          Sound.chimePop(this.caught - 1);
          this.pops.push({ x: drawX, y: basketY - 18, life: 1 });
          this.updateHUD();

          if (this.caught >= this.target) {
            this.finishWin();
            return;
          }
          continue;
        }

        // Cozy & stress-free: missed items simply float away with no penalty
        if (item.y > CATCH_H + 30) {
          this.items.splice(i, 1);
        }
      }

      // Update floating +1 pops
      for (let i = this.pops.length - 1; i >= 0; i--) {
        const p = this.pops[i];
        p.y -= 42 * dt;
        p.life -= dt * 1.4;
        if (p.life <= 0) this.pops.splice(i, 1);
      }
    },

    finishWin() {
      this.completed = true;
      this.stop();
      this.draw();
      Sound.chimeCelebrate();
      launchConfetti(85);
      if (catchWinOverlay) catchWinOverlay.hidden = false;
    },

    draw() {
      if (!catchCtx) return;
      const ctx = catchCtx;

      // Pastel sky backdrop
      const sky = ctx.createLinearGradient(0, 0, 0, CATCH_H);
      sky.addColorStop(0, "#ffeef4");
      sky.addColorStop(0.65, "#fff8f1");
      sky.addColorStop(1, "#fde6ee");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CATCH_W, CATCH_H);

      // Soft drifting clouds
      ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
      for (const c of this.clouds) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.s, c.s);
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.arc(16, -4, 19, 0, Math.PI * 2);
        ctx.arc(34, 1, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Soft pastel hills at the bottom
      ctx.fillStyle = "#f9d7e3";
      ctx.beginPath();
      ctx.ellipse(150, CATCH_H + 14, 210, 44, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f7ccdc";
      ctx.beginPath();
      ctx.ellipse(410, CATCH_H + 18, 220, 48, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Falling items
      for (const item of this.items) {
        const drawX = Math.max(24, Math.min(CATCH_W - 24, item.x + Math.sin(item.swayPhase) * item.swayAmp));
        ctx.save();
        ctx.translate(drawX, item.y);

        // Soft glowing aura
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();

        if (item.kind === "heart") {
          ctx.fillStyle = "#e86a8c";
          ctx.beginPath();
          ctx.moveTo(0, 9);
          ctx.bezierCurveTo(-13, -1, -13, -11, -5.5, -11);
          ctx.bezierCurveTo(-1.5, -11, 0, -7.5, 0, -6);
          ctx.bezierCurveTo(0, -7.5, 1.5, -11, 5.5, -11);
          ctx.bezierCurveTo(13, -11, 13, -1, 0, 9);
          ctx.fill();
        } else {
          ctx.font = "22px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(item.kind === "tulip" ? "🌷" : "💌", 0, 1);
        }
        ctx.restore();
      }

      // Cute blushing bunny holding woven basket
      this.drawBunnyBasket(ctx, this.bunnyX, 268);

      // Floating +1 ♥ sparkle pops
      for (const p of this.pops) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = "#d14c72";
        ctx.font = '700 18px "Quicksand", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("+1 ♥", p.x, p.y);
        ctx.restore();
      }
    },

    drawBunnyBasket(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);

      // Bunny ears peeking behind basket
      ctx.fillStyle = "#fffdfb";
      ctx.strokeStyle = "#7a4458";
      ctx.lineWidth = 2.4;

      // Left ear
      ctx.save();
      ctx.translate(-14, -36);
      ctx.rotate(-0.18);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.5, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f9c5d1";
      ctx.beginPath();
      ctx.ellipse(0, 2, 3.8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Right ear
      ctx.save();
      ctx.translate(14, -36);
      ctx.rotate(0.18);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.5, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f9c5d1";
      ctx.beginPath();
      ctx.ellipse(0, 2, 3.8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Bunny head
      ctx.fillStyle = "#fffdfb";
      ctx.beginPath();
      ctx.ellipse(0, -14, 27, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rosy cheeks
      ctx.fillStyle = "rgba(248, 168, 188, 0.72)";
      ctx.beginPath();
      ctx.ellipse(-16, -10, 5.5, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(16, -10, 5.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes (extra happy arcs right after catching!)
      ctx.strokeStyle = "#4a2535";
      ctx.fillStyle = "#4a2535";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      if (this.bunnyHappyTimer > 0) {
        ctx.beginPath();
        ctx.arc(-9, -15, 4, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(9, -15, 4, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-9, -16, 3.2, 0, Math.PI * 2);
        ctx.arc(9, -16, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-8, -17, 1.1, 0, Math.PI * 2);
        ctx.arc(10, -17, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cute tiny nose & smile
      ctx.fillStyle = "#e87c99";
      ctx.beginPath();
      ctx.ellipse(0, -12, 2.2, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-4, -8);
      ctx.quadraticCurveTo(0, -4, 4, -8);
      ctx.stroke();

      // Woven basket held in front
      ctx.fillStyle = "#f2c99b";
      ctx.strokeStyle = "#b37b4b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-39, 0);
      ctx.lineTo(39, 0);
      ctx.lineTo(31, 26);
      ctx.quadraticCurveTo(0, 32, -31, 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Basket rim
      ctx.fillStyle = "#fae0be";
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(-43, -5, 86, 10, 5);
      } else {
        ctx.rect(-43, -5, 86, 10);
      }
      ctx.fill();
      ctx.stroke();

      // Basket weave lines & heart emblem
      ctx.strokeStyle = "rgba(179, 123, 75, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-34, 12);
      ctx.lineTo(34, 12);
      ctx.moveTo(-16, 5);
      ctx.lineTo(-14, 27);
      ctx.moveTo(16, 5);
      ctx.lineTo(14, 27);
      ctx.stroke();

      ctx.fillStyle = "#e86a8c";
      ctx.font = "13px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("♥", 0, 15);

      ctx.restore();
    }
  };

  function resetCatchGame() {
    CatchGame.reset();
  }

  function pointerToCatchX(e) {
    if (!catchCanvas) return CATCH_W / 2;
    const rect = catchCanvas.getBoundingClientRect();
    if (!rect.width) return CATCH_W / 2;
    const rel = (e.clientX - rect.left) / rect.width;
    return Math.max(46, Math.min(CATCH_W - 46, rel * CATCH_W));
  }

  if (catchCanvas) {
    catchCanvas.addEventListener("pointerdown", (e) => {
      if (!CatchGame.running) return;
      CatchGame.dragging = true;
      CatchGame.bunnyTargetX = pointerToCatchX(e);
      if (catchCanvas.setPointerCapture) {
        try {
          catchCanvas.setPointerCapture(e.pointerId);
        } catch {
          // Pointer capture optional
        }
      }
    });

    catchCanvas.addEventListener("pointermove", (e) => {
      if (!CatchGame.running) return;
      if (CatchGame.dragging || e.pointerType === "mouse") {
        CatchGame.bunnyTargetX = pointerToCatchX(e);
      }
    });

    const endDrag = () => {
      CatchGame.dragging = false;
    };
    catchCanvas.addEventListener("pointerup", endDrag);
    catchCanvas.addEventListener("pointercancel", endDrag);
  }

  function bindHoldMoveBtn(btn, dir) {
    if (!btn) return;
    const startHold = (e) => {
      e.preventDefault();
      if (!CatchGame.running) return;
      CatchGame.keys[dir] = true;
    };
    const endHold = () => {
      CatchGame.keys[dir] = false;
    };
    btn.addEventListener("pointerdown", startHold);
    btn.addEventListener("pointerup", endHold);
    btn.addEventListener("pointerleave", endHold);
    btn.addEventListener("pointercancel", endHold);
    btn.addEventListener("click", () => {
      CatchGame.nudge(dir === "left" ? -36 : 36);
    });
  }

  bindHoldMoveBtn(catchLeftBtn, "left");
  bindHoldMoveBtn(catchRightBtn, "right");

  document.addEventListener("keydown", (e) => {
    if (state.currentScene !== 5 || !CatchGame.running) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      e.preventDefault();
      CatchGame.keys.left = true;
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      e.preventDefault();
      CatchGame.keys.right = true;
    }
  });

  document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      CatchGame.keys.left = false;
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      CatchGame.keys.right = false;
    }
  });

  if (catchStartBtn) {
    catchStartBtn.addEventListener("click", () => {
      CatchGame.start();
    });
  }

  if (backToCookingBtn) {
    backToCookingBtn.addEventListener("click", () => {
      goToScene(4);
    });
  }

  if (toHorrorBtn) {
    toHorrorBtn.addEventListener("click", () => {
      Sound.chimeOpen();
      goToScene(6);
    });
  }

  if (skipCatchBtn) {
    skipCatchBtn.addEventListener("click", () => {
      Sound.chimeOpen();
      goToScene(6);
    });
  }

  // ============================================================
  // 9D. SCENE 6: MINI-GAME 04 • MIDNIGHT HAUNT FLASHLIGHT HORROR
  // ============================================================
  const horrorCtx = horrorCanvas ? horrorCanvas.getContext("2d") : null;
  const HORROR_W = 540;
  const HORROR_H = 340;

  const HorrorGame = {
    running: false,
    winning: false,
    completed: false,
    rafId: null,
    lastTime: 0,
    elapsed: 0,
    winGlow: 0,
    flickerTimer: 0,
    beamX: HORROR_W / 2,
    beamY: HORROR_H / 2,
    targetX: HORROR_W / 2,
    targetY: HORROR_H / 2,
    dragging: false,
    keys: { up: false, down: false, left: false, right: false },
    keepsakes: [],
    foundCount: 0,
    spooksBanished: 0,
    spookTimer: 2.6,
    spook: null,
    spookLineIdx: 0,
    banishLineIdx: 0,
    bursts: [],
    winHearts: [],
    dust: [
      { x: 95, y: 80, r: 1.5, vy: -8 },
      { x: 210, y: 150, r: 1.8, vy: -6 },
      { x: 340, y: 110, r: 1.4, vy: -9 },
      { x: 430, y: 210, r: 1.6, vy: -7 },
      { x: 165, y: 245, r: 1.5, vy: -8 },
      { x: 475, y: 120, r: 1.3, vy: -6 }
    ],

    getConfigKeepsakes() {
      const cfg = CONFIG.horrorGame || {};
      if (Array.isArray(cfg.keepsakes) && cfg.keepsakes.length > 0) {
        return cfg.keepsakes;
      }
      return [
        { id: "key", emoji: "🔑", name: "Heart Key", foundLine: "Found the Heart Key!" },
        { id: "candle", emoji: "🕯️", name: "Cozy Candle", foundLine: "Found the Cozy Candle!" },
        { id: "note", emoji: "💌", name: "Lost Note", foundLine: "Found the Lost Note!" },
        { id: "tulip", emoji: "🌷", name: "Midnight Tulip", foundLine: "Found the Midnight Tulip!" },
        { id: "plush", emoji: "🧸", name: "Lucky Plush", foundLine: "Found the Lucky Plush!" }
      ];
    },

    setWalkie(text) {
      if (horrorWalkieText && typeof text === "string") {
        horrorWalkieText.textContent = text;
      }
    },

    updateHUD() {
      const total = this.keepsakes.length || 5;
      if (horrorFoundBadge) {
        horrorFoundBadge.textContent = `Found: ${this.foundCount} / ${total}`;
      }
      if (horrorSpooksBadge) {
        horrorSpooksBadge.textContent = `Spooks Banished: ${this.spooksBanished}`;
      }
    },

    renderChecklist() {
      if (!horrorChecklist) return;
      horrorChecklist.innerHTML = "";
      this.keepsakes.forEach((k) => {
        const pill = document.createElement("span");
        pill.className = `keepsake-pill${k.found ? " is-found" : ""}`;
        pill.dataset.keepsakeId = k.id;
        pill.textContent = `${k.emoji} ${k.name}`;
        horrorChecklist.appendChild(pill);
      });
    },

    placeKeepsakes() {
      const list = this.getConfigKeepsakes();
      const placed = [];
      const padX = 56;
      const padY = 56;

      list.forEach((item) => {
        let chosenX = HORROR_W / 2;
        let chosenY = HORROR_H / 2;
        for (let attempt = 0; attempt < 30; attempt++) {
          const cx = padX + Math.random() * (HORROR_W - padX * 2);
          const cy = padY + Math.random() * (HORROR_H - padY * 2);
          const tooClose = placed.some((p) => Math.hypot(p.x - cx, p.y - cy) < 92);
          chosenX = cx;
          chosenY = cy;
          if (!tooClose) break;
        }
        placed.push({
          ...item,
          x: chosenX,
          y: chosenY,
          found: false,
          focus: 0,
          glintPhase: Math.random() * Math.PI * 2
        });
      });
      this.keepsakes = placed;
    },

    reset() {
      this.stop(true);
      this.winning = false;
      this.completed = false;
      this.winGlow = 0;
      this.flickerTimer = 0;
      this.elapsed = 0;
      this.beamX = HORROR_W / 2;
      this.beamY = HORROR_H / 2;
      this.targetX = HORROR_W / 2;
      this.targetY = HORROR_H / 2;
      this.foundCount = 0;
      this.spooksBanished = 0;
      this.spookTimer = 2.6;
      this.spook = null;
      this.bursts = [];
      this.winHearts = [];
      this.placeKeepsakes();
      this.updateHUD();
      this.renderChecklist();

      const cfg = CONFIG.horrorGame || {};
      this.setWalkie(
        cfg.walkieIntro || "Radio check! Ready to explore the hallway together, Player 2?"
      );
      if (horrorStartBtn) {
        horrorStartBtn.textContent = cfg.startButtonText || "Turn On Flashlight 🔦";
      }
      if (horrorStartOverlay) horrorStartOverlay.hidden = false;
      if (horrorWinOverlay) horrorWinOverlay.hidden = true;
      this.draw();
    },

    start() {
      if (this.completed) return;
      if (horrorStartOverlay) horrorStartOverlay.hidden = true;
      if (horrorWinOverlay) horrorWinOverlay.hidden = true;
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      Sound.chimeFlip();
      if (this.foundCount === 0) {
        this.setWalkie("Flashlight on! Follow those tiny shimmers in the dark, Chloe!");
      }
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    },

    stop(isReset = false) {
      const wasRunning = this.running;
      this.running = false;
      this.dragging = false;
      this.keys.up = false;
      this.keys.down = false;
      this.keys.left = false;
      this.keys.right = false;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (!isReset && this.winning) {
        this.winning = false;
        this.completed = true;
        this.winGlow = 1;
        this.draw();
        if (horrorWinOverlay) horrorWinOverlay.hidden = false;
      } else if (!isReset && wasRunning && !this.completed && horrorStartOverlay) {
        if (horrorStartBtn && (this.foundCount > 0 || this.spooksBanished > 0)) {
          horrorStartBtn.textContent = "Resume Flashlight 🔦";
        }
        horrorStartOverlay.hidden = false;
      }
    },

    spawnSpook() {
      const cfg = CONFIG.horrorGame || {};
      let sx = 120;
      let sy = 120;
      for (let attempt = 0; attempt < 16; attempt++) {
        const cx = 64 + Math.random() * (HORROR_W - 128);
        const cy = 62 + Math.random() * (HORROR_H - 124);
        if (Math.hypot(cx - this.beamX, cy - this.beamY) > 135) {
          sx = cx;
          sy = cy;
          break;
        }
      }
      this.spook = {
        x: sx,
        y: sy,
        age: 0,
        maxAge: 5.8,
        banish: 0,
        bobPhase: Math.random() * Math.PI * 2
      };
      this.flickerTimer = 0.28;
      Sound.chimeSpook();

      const lines = cfg.spookAppearLines || [
        "Did you hear that creak?! Stay close to me!",
        "Eyes in the dark! Shine your flashlight over there!"
      ];
      this.setWalkie(lines[this.spookLineIdx % lines.length]);
      this.spookLineIdx += 1;
    },

    collectKeepsake(k) {
      if (k.found) return;
      k.found = true;
      k.focus = 1;
      this.foundCount += 1;
      Sound.chimePop(this.foundCount - 1);
      this.bursts.push({ x: k.x, y: k.y, label: `${k.emoji} Found!`, color: "#ffd3e2", life: 1 });
      this.updateHUD();
      this.renderChecklist();
      this.setWalkie(k.foundLine || `Found ${k.name}!`);

      if (this.foundCount >= this.keepsakes.length) {
        this.beginWinTransition();
      }
    },

    banishSpook() {
      if (!this.spook) return;
      const cfg = CONFIG.horrorGame || {};
      const sx = this.spook.x;
      const sy = this.spook.y;
      this.spook = null;
      this.spooksBanished += 1;
      this.spookTimer = 3.6 + Math.random() * 1.8;
      Sound.chimeZap();
      this.bursts.push({ x: sx, y: sy, label: "Poof! ✨", color: "#e5ccff", life: 1 });
      this.updateHUD();

      const lines = cfg.spookBanishLines || [
        "Nice flashlight reflexes, Player 2!",
        "Whoa, that one almost got us! Good thing we are a team."
      ];
      this.setWalkie(lines[this.banishLineIdx % lines.length]);
      this.banishLineIdx += 1;
    },

    handleTapAt(px, py) {
      if (!this.running || this.winning || this.completed) return;
      this.targetX = px;
      this.targetY = py;

      if (this.spook && Math.hypot(this.spook.x - px, this.spook.y - py) < 64) {
        this.banishSpook();
        return;
      }

      for (const k of this.keepsakes) {
        if (!k.found && Math.hypot(k.x - px, k.y - py) < 56) {
          this.collectKeepsake(k);
          return;
        }
      }
    },

    beginWinTransition() {
      this.winning = true;
      this.spook = null;
      this.flickerTimer = 0;
      this.winGlow = 0;
      this.winHearts = [];
      for (let i = 0; i < 16; i++) {
        this.winHearts.push({
          x: 36 + Math.random() * (HORROR_W - 72),
          y: HORROR_H + Math.random() * 80,
          vy: 42 + Math.random() * 44,
          size: 13 + Math.random() * 9,
          alpha: 0.55 + Math.random() * 0.4
        });
      }
      this.setWalkie("All 5 keepsakes found! The darkness is clearing away...");
      Sound.chimeCelebrate();
      launchConfetti(85);
    },

    loop(now) {
      if (!this.running || state.currentScene !== 6) {
        this.stop();
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      this.update(dt);
      this.draw();

      if (this.running) {
        this.rafId = requestAnimationFrame((ts) => this.loop(ts));
      }
    },

    update(dt) {
      this.elapsed += dt;

      // Floating dust motes
      for (const d of this.dust) {
        d.y += d.vy * dt;
        if (d.y < 10) d.y = HORROR_H - 12;
      }

      // Keyboard flashlight control
      const keySpeed = 290;
      if (this.keys.left) this.targetX -= keySpeed * dt;
      if (this.keys.right) this.targetX += keySpeed * dt;
      if (this.keys.up) this.targetY -= keySpeed * dt;
      if (this.keys.down) this.targetY += keySpeed * dt;
      this.targetX = Math.max(24, Math.min(HORROR_W - 24, this.targetX));
      this.targetY = Math.max(24, Math.min(HORROR_H - 24, this.targetY));

      this.beamX += (this.targetX - this.beamX) * Math.min(1, dt * 16);
      this.beamY += (this.targetY - this.beamY) * Math.min(1, dt * 16);

      if (this.flickerTimer > 0) {
        this.flickerTimer = Math.max(0, this.flickerTimer - dt);
      }

      // Update sparkle bursts
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.y -= 34 * dt;
        b.life -= dt * 1.25;
        if (b.life <= 0) this.bursts.splice(i, 1);
      }

      // Win rosy glow melt animation
      if (this.winning) {
        this.winGlow = Math.min(1, this.winGlow + dt * 0.95);
        for (const h of this.winHearts) {
          h.y -= h.vy * dt;
        }
        if (this.winGlow >= 1) {
          this.completed = true;
          this.winning = false;
          this.stop(true);
          if (horrorWinOverlay) horrorWinOverlay.hidden = false;
        }
        return;
      }

      // Focus-collect keepsakes when flashlight beam holds on them (~0.4s)
      for (const k of this.keepsakes) {
        if (k.found) continue;
        k.glintPhase += dt * 3.1;
        const dist = Math.hypot(k.x - this.beamX, k.y - this.beamY);
        if (dist < 58) {
          k.focus = Math.min(1, k.focus + dt / 0.4);
          if (k.focus >= 1) {
            this.collectKeepsake(k);
            if (this.winning) return;
          }
        } else {
          k.focus = Math.max(0, k.focus - dt * 1.6);
        }
      }

      // Peekaboo spook spawn & flashlight banish
      if (!this.spook) {
        this.spookTimer -= dt;
        if (this.spookTimer <= 0) {
          this.spawnSpook();
        }
      } else {
        this.spook.age += dt;
        this.spook.bobPhase += dt * 3.8;
        const dist = Math.hypot(this.spook.x - this.beamX, this.spook.y - this.beamY);
        if (dist < 64) {
          this.spook.banish = Math.min(1, this.spook.banish + dt / 0.28);
          if (this.spook.banish >= 1) {
            this.banishSpook();
          }
        } else if (this.spook.age >= this.spook.maxAge) {
          // Shy ghost simply fades back into shadows, never causes a game over
          this.spook = null;
          this.spookTimer = 3.4 + Math.random() * 1.8;
        }
      }
    },

    drawHallway(ctx) {
      // Back haunted wall
      const wallGrad = ctx.createLinearGradient(0, 0, 0, HORROR_H);
      wallGrad.addColorStop(0, "#291d3d");
      wallGrad.addColorStop(0.68, "#38254a");
      wallGrad.addColorStop(1, "#23152c");
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, HORROR_W, HORROR_H);

      // Subtle haunted wallpaper stripes
      ctx.fillStyle = "rgba(18, 10, 28, 0.22)";
      for (let x = 0; x < HORROR_W; x += 28) {
        ctx.fillRect(x, 0, 12, 232);
      }

      // Perspective wooden floorboards
      ctx.fillStyle = "#2d1d2d";
      ctx.fillRect(0, 230, HORROR_W, HORROR_H - 230);
      ctx.strokeStyle = "rgba(116, 78, 102, 0.36)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 230);
      ctx.lineTo(HORROR_W, 230);
      ctx.moveTo(0, 265);
      ctx.lineTo(HORROR_W, 265);
      ctx.moveTo(0, 304);
      ctx.lineTo(HORROR_W, 304);
      for (let i = -3; i <= 3; i++) {
        ctx.moveTo(HORROR_W / 2 + i * 32, 230);
        ctx.lineTo(HORROR_W / 2 + i * 95, HORROR_H);
      }
      ctx.stroke();

      // Shadowy arched hallway doorway in center
      ctx.fillStyle = "#191126";
      ctx.strokeStyle = "#5b416e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(222, 230);
      ctx.lineTo(222, 118);
      ctx.arc(270, 118, 48, Math.PI, 0);
      ctx.lineTo(318, 230);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Little brass doorknob
      ctx.fillStyle = "#d9a86c";
      ctx.beginPath();
      ctx.arc(305, 174, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Tilted spooky frame on left wall
      ctx.save();
      ctx.translate(105, 116);
      ctx.rotate(-0.08);
      ctx.fillStyle = "#241736";
      ctx.strokeStyle = "#7a5b8c";
      ctx.lineWidth = 3;
      ctx.fillRect(-32, -40, 64, 80);
      ctx.strokeRect(-32, -40, 64, 80);
      ctx.fillStyle = "rgba(244, 180, 206, 0.35)";
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🌙", 0, 0);
      ctx.restore();

      // Haunted moonlit window on right wall
      ctx.fillStyle = "#231a3d";
      ctx.strokeStyle = "#7a5b8c";
      ctx.lineWidth = 3;
      ctx.fillRect(398, 72, 74, 92);
      ctx.strokeRect(398, 72, 74, 92);
      ctx.beginPath();
      ctx.moveTo(435, 72);
      ctx.lineTo(435, 164);
      ctx.moveTo(398, 118);
      ctx.lineTo(472, 118);
      ctx.stroke();

      // Corner cobwebs
      ctx.strokeStyle = "rgba(235, 220, 245, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(54, 16);
      ctx.moveTo(0, 0);
      ctx.lineTo(38, 42);
      ctx.moveTo(0, 0);
      ctx.lineTo(14, 58);
      ctx.arc(0, 0, 30, 0, Math.PI / 2);
      ctx.moveTo(HORROR_W, 0);
      ctx.lineTo(HORROR_W - 54, 16);
      ctx.moveTo(HORROR_W, 0);
      ctx.lineTo(HORROR_W - 38, 42);
      ctx.moveTo(HORROR_W, 0);
      ctx.lineTo(HORROR_W - 14, 58);
      ctx.stroke();

      // Dust motes visible inside the beam
      ctx.fillStyle = "rgba(255, 240, 224, 0.5)";
      for (const d of this.dust) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    draw() {
      if (!horrorCtx) return;
      const ctx = horrorCtx;

      // 1. Draw the haunted hallway interior
      this.drawHallway(ctx);

      // 2. Draw uncollected keepsakes in the hallway (revealed by flashlight)
      for (const k of this.keepsakes) {
        if (k.found) continue;
        ctx.save();
        ctx.translate(k.x, k.y);

        // Warm halo
        ctx.fillStyle = "rgba(255, 226, 200, 0.24)";
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();

        // Charge progress ring when flashlight is held on it
        if (k.focus > 0.02) {
          ctx.strokeStyle = "#ff9bb8";
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k.focus);
          ctx.stroke();
        }

        ctx.font = "24px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(k.emoji, 0, 1);
        ctx.restore();
      }

      // 3. Draw cute-spooky peekaboo ghost body inside the hallway
      if (this.spook) {
        const s = this.spook;
        const bobY = Math.sin(s.bobPhase) * 5;
        const fade = Math.min(1, s.age * 2.2) * (1 - s.banish * 0.4);
        ctx.save();
        ctx.translate(s.x, s.y + bobY);
        ctx.globalAlpha = Math.max(0.15, fade);

        // Spooky lavender ghost cloak
        ctx.fillStyle = "rgba(222, 202, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(0, -8, 19, Math.PI, 0);
        ctx.lineTo(19, 16);
        ctx.quadraticCurveTo(10, 10, 0, 17);
        ctx.quadraticCurveTo(-10, 10, -19, 16);
        ctx.closePath();
        ctx.fill();

        // Cute blushing cheeks on ghost
        ctx.fillStyle = "rgba(244, 134, 172, 0.5)";
        ctx.beginPath();
        ctx.ellipse(-10, -1, 3.5, 2, 0, 0, Math.PI * 2);
        ctx.ellipse(10, -1, 3.5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Pitch-darkness mask with warm flickering flashlight cone
      const darknessAlpha = Math.max(0, 0.96 * (1 - this.winGlow));
      if (darknessAlpha > 0.01) {
        const flicker =
          this.flickerTimer > 0
            ? 0.72 + Math.sin(this.elapsed * 58) * 0.22
            : 0.96 + Math.sin(this.elapsed * 9) * 0.03;
        const beamRadius = 116 * flicker;

        const mask = ctx.createRadialGradient(
          this.beamX,
          this.beamY,
          16,
          this.beamX,
          this.beamY,
          beamRadius
        );
        mask.addColorStop(0, "rgba(255, 232, 204, 0.05)");
        mask.addColorStop(0.55, `rgba(18, 11, 28, ${(0.34 * darknessAlpha).toFixed(3)})`);
        mask.addColorStop(1, `rgba(7, 5, 13, ${darknessAlpha.toFixed(3)})`);

        ctx.fillStyle = mask;
        ctx.fillRect(0, 0, HORROR_W, HORROR_H);
      }

      // 5. Subtle faint shimmers in the dark for uncollected keepsakes (clues!)
      if (!this.winning && !this.completed) {
        for (const k of this.keepsakes) {
          if (k.found) continue;
          const dist = Math.hypot(k.x - this.beamX, k.y - this.beamY);
          if (dist < 78) continue;
          const pulse = 0.22 + (Math.sin(k.glintPhase) * 0.5 + 0.5) * 0.42;
          ctx.save();
          ctx.translate(k.x, k.y);
          ctx.globalAlpha = pulse;
          ctx.fillStyle = "#ffd6e6";
          ctx.font = "13px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("✦", 0, 0);
          ctx.restore();
        }
      }

      // 6. Eerie glowing peekaboo eyes visible even in the shadows!
      if (this.spook && !this.winning) {
        const s = this.spook;
        const bobY = Math.sin(s.bobPhase) * 5;
        ctx.save();
        ctx.translate(s.x, s.y + bobY - 8);
        ctx.fillStyle = "#fff5b8";
        ctx.shadowColor = "#ff9fc0";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(-6, 0, 3.6, 4.5, 0, 0, Math.PI * 2);
        ctx.ellipse(6, 0, 3.6, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#2b1228";
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(-5.5, 0.5, 1.8, 0, Math.PI * 2);
        ctx.arc(6.5, 0.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 7. Warm rosy sunrise glow & floating hearts on win!
      if (this.winGlow > 0) {
        const glow = ctx.createLinearGradient(0, 0, 0, HORROR_H);
        glow.addColorStop(0, `rgba(255, 224, 236, ${(this.winGlow * 0.88).toFixed(3)})`);
        glow.addColorStop(1, `rgba(255, 236, 222, ${(this.winGlow * 0.92).toFixed(3)})`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, HORROR_W, HORROR_H);

        for (const h of this.winHearts) {
          ctx.save();
          ctx.globalAlpha = h.alpha * this.winGlow;
          ctx.fillStyle = "#e86a8c";
          ctx.font = `${Math.round(h.size)}px sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText("♥", h.x, h.y);
          ctx.restore();
        }
      }

      // 8. Floating collection & banish sparkle bursts
      for (const b of this.bursts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.fillStyle = b.color;
        ctx.font = '700 16px "Quicksand", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(b.label, b.x, b.y);
        ctx.restore();
      }
    }
  };

  function resetHorrorGame() {
    HorrorGame.reset();
  }

  function pointerToHorrorPos(e) {
    if (!horrorCanvas) return { x: HORROR_W / 2, y: HORROR_H / 2 };
    const rect = horrorCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: HORROR_W / 2, y: HORROR_H / 2 };
    const x = Math.max(20, Math.min(HORROR_W - 20, ((e.clientX - rect.left) / rect.width) * HORROR_W));
    const y = Math.max(20, Math.min(HORROR_H - 20, ((e.clientY - rect.top) / rect.height) * HORROR_H));
    return { x, y };
  }

  if (horrorCanvas) {
    horrorCanvas.addEventListener("pointerdown", (e) => {
      if (!HorrorGame.running) return;
      HorrorGame.dragging = true;
      const pos = pointerToHorrorPos(e);
      HorrorGame.handleTapAt(pos.x, pos.y);
      if (horrorCanvas.setPointerCapture) {
        try {
          horrorCanvas.setPointerCapture(e.pointerId);
        } catch {
          // Pointer capture optional
        }
      }
    });

    horrorCanvas.addEventListener("pointermove", (e) => {
      if (!HorrorGame.running) return;
      if (HorrorGame.dragging || e.pointerType === "mouse") {
        const pos = pointerToHorrorPos(e);
        HorrorGame.targetX = pos.x;
        HorrorGame.targetY = pos.y;
      }
    });

    const endHorrorDrag = () => {
      HorrorGame.dragging = false;
    };
    horrorCanvas.addEventListener("pointerup", endHorrorDrag);
    horrorCanvas.addEventListener("pointercancel", endHorrorDrag);
  }

  document.addEventListener("keydown", (e) => {
    if (state.currentScene !== 6 || !HorrorGame.running) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      e.preventDefault();
      HorrorGame.keys.left = true;
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      e.preventDefault();
      HorrorGame.keys.right = true;
    } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      e.preventDefault();
      HorrorGame.keys.up = true;
    } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
      e.preventDefault();
      HorrorGame.keys.down = true;
    }
  });

  document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") HorrorGame.keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") HorrorGame.keys.right = false;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") HorrorGame.keys.up = false;
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") HorrorGame.keys.down = false;
  });

  if (horrorStartBtn) {
    horrorStartBtn.addEventListener("click", () => {
      HorrorGame.start();
    });
  }

  if (backToCatchFromHorrorBtn) {
    backToCatchFromHorrorBtn.addEventListener("click", () => {
      goToScene(5);
    });
  }

  if (toLetterBtn) {
    toLetterBtn.addEventListener("click", () => {
      Sound.chimeOpen();
      goToScene(7);
    });
  }

  if (skipHorrorBtn) {
    skipHorrorBtn.addEventListener("click", () => {
      Sound.chimeOpen();
      goToScene(7);
    });
  }

  // ============================================================
  // 9E. SCENE 7: A LITTLE LETTER FROM DAMIANN
  // ============================================================
  function renderLoveLetter() {
    const letter = CONFIG.loveLetter || {};
    setText("letter-eyebrow", letter.eyebrow);
    setText("letter-heading", letter.heading);
    setText("letter-greeting", letter.greeting || `Dear ${CONFIG.herName},`);
    setText("letter-closing", letter.closing || "Always yours,");
    setText("letter-signature", letter.signature || CONFIG.yourName);

    if (!letterParagraphs) return;
    letterParagraphs.innerHTML = "";
    const paragraphs = Array.isArray(letter.paragraphs) ? letter.paragraphs : [];
    paragraphs.forEach((text) => {
      if (typeof text !== "string" || !text.trim()) return;
      const p = document.createElement("p");
      p.textContent = text;
      letterParagraphs.appendChild(p);
    });
  }

  if (backToHorrorBtn) {
    backToHorrorBtn.addEventListener("click", () => {
      goToScene(6);
    });
  }

  if (toQuestionBtn) {
    toQuestionBtn.addEventListener("click", () => {
      Sound.chimeOpen();
      goToScene(8);
    });
  }

  // ============================================================
  // 10. SCENE 0 & SCENE TRANSITIONS
  // ============================================================
  function goToScene(index) {
    closeLightbox();
    if (index !== 5) {
      CatchGame.stop();
    }
    if (index !== 6) {
      HorrorGame.stop();
    }
    state.currentScene = index;

    scenes.forEach((scene, i) => {
      if (i === index) {
        scene.hidden = false;
        requestAnimationFrame(() => {
          scene.classList.add("is-active");
        });
      } else {
        scene.classList.remove("is-active");
        scene.hidden = true;
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
      dot.classList.toggle("is-complete", i < index);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let isOpeningEnvelope = false;
  openEnvelopeBtn.addEventListener("click", () => {
    if (isOpeningEnvelope) return;
    isOpeningEnvelope = true;
    envelopeEl.classList.add("is-opening");
    Sound.chimeOpen();
    if (!SpotifyDock.openedOnce) {
      MusicPlayer.playFadeIn();
    }

    setTimeout(() => {
      goToScene(1);
      setTimeout(() => {
        envelopeEl.classList.remove("is-opening");
        isOpeningEnvelope = false;
      }, 300);
    }, 900);
  });

  // ============================================================
  // 11. SCENE 4: REACTIVE MASCOT & PLAYFUL YES/NO INTERACTION
  // ============================================================
  const playfulReactions = [
    "Hehe, nice try! That button is a little shy 💕",
    "Wait, don't forget unlimited cafe dates & snacks! ☕🍓",
    "The bunny is giving you the cutest puppy eyes right now 🥺",
    "The Yes button is looking extra shiny, isn't it? ✨",
    "Okay, this button has cardio training. Tap Yes instead! 🌷"
  ];

  function setMascotMood(mood, bubbleText) {
    mascot.dataset.mood = mood;
    if (bubbleText) {
      mascotBubble.textContent = bubbleText;
    }
  }

  yesBtn.addEventListener("mouseenter", () => {
    setMascotMood("excited", "yay!! say yes! ✨🌷");
  });
  yesBtn.addEventListener("focus", () => {
    setMascotMood("excited", "yay!! say yes! ✨🌷");
  });
  yesBtn.addEventListener("mouseleave", () => {
    setMascotMood("hopeful", "holding my breath... 🌷");
  });

  function dodgeNoButton(event) {
    if (event) {
      event.preventDefault();
    }

    const stages = CONFIG.noButtonStages || ["Hmm, no?", "Are you sure? 🥺"];
    state.noDodgeCount += 1;

    Sound.chimeDodge();
    setMascotMood("pleading", "wait, pretty please? 🥺");

    const stageIdx = Math.min(state.noDodgeCount, stages.length - 1);
    noBtnText.textContent = stages[stageIdx];

    const captionIdx = (state.noDodgeCount - 1) % playfulReactions.length;
    playfulCaption.textContent = playfulReactions[captionIdx];

    const yesScale = Math.min(1.24, 1 + state.noDodgeCount * 0.045);
    yesBtn.style.transform = `scale(${yesScale})`;

    noBtn.classList.add("is-dodging");

    const arenaRect = choiceArena.getBoundingClientRect();
    const yesRect = yesBtn.getBoundingClientRect();
    const btnWidth = noBtn.offsetWidth || 150;
    const btnHeight = noBtn.offsetHeight || 46;

    const pad = 12;
    const maxX = Math.max(pad, arenaRect.width - btnWidth - pad);
    const maxY = Math.max(pad, arenaRect.height - btnHeight - pad);

    let chosenX = pad;
    let chosenY = pad;

    for (let attempt = 0; attempt < 14; attempt++) {
      const candidateX = pad + Math.random() * (maxX - pad);
      const candidateY = pad + Math.random() * (maxY - pad);

      const yesLeft = yesRect.left - arenaRect.left - 8;
      const yesRight = yesRect.right - arenaRect.left + 8;
      const yesTop = yesRect.top - arenaRect.top - 8;
      const yesBottom = yesRect.bottom - arenaRect.top + 8;

      const overlaps =
        candidateX < yesRight &&
        candidateX + btnWidth > yesLeft &&
        candidateY < yesBottom &&
        candidateY + btnHeight > yesTop;

      chosenX = candidateX;
      chosenY = candidateY;
      if (!overlaps) break;
    }

    noBtn.style.left = `${chosenX}px`;
    noBtn.style.top = `${chosenY}px`;
  }

  noBtn.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      dodgeNoButton();
    }
  });
  noBtn.addEventListener("click", dodgeNoButton);

  yesBtn.addEventListener("click", () => {
    Sound.chimeCelebrate();
    goToScene(9);
    launchConfetti(140);
    setTimeout(() => launchConfetti(80), 550);
  });

  // Gentle "Need time to think" Modal
  gentleOptionBtn.addEventListener("click", () => {
    gentleCopyFeedback.textContent = "";
    gentleModal.hidden = false;
  });

  closeGentleBtn.addEventListener("click", () => {
    gentleModal.hidden = true;
  });

  gentleModal.addEventListener("click", (e) => {
    if (e.target === gentleModal) {
      gentleModal.hidden = true;
    }
  });

  copyGentleBtn.addEventListener("click", () => {
    const text = `Hi ${CONFIG.yourName} 🤍 Thank you for the super sweet letter and cafe game! I appreciate how sincere you are, just taking a little time to think about it, okay? 🌷`;
    copyToClipboard(text, gentleCopyFeedback, "Copied! You can paste it in chat 💌");
  });

  // ============================================================
  // 12. SCENE 9: OFFICIAL COURTSHIP PASS, PNG TICKET & SHARE REPLY
  // ============================================================
  function buildReplyText() {
    const title = CONFIG.celebrationTitle || "Lets play stardew valley na!";
    return `Hey ${CONFIG.yourName}! Yes, you may officially court me! 💕 ${title} 🌾🎮`;
  }

  // Generate & Download High-Res PNG Keepsake Ticket via Canvas
  function downloadTicketPng() {
    const canvas = document.createElement("canvas");
    const w = 1080;
    const h = 640;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Soft pastel outer backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#fff2f6");
    bgGrad.addColorStop(0.5, "#fff8f4");
    bgGrad.addColorStop(1, "#ffece4");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle decorative corner glow blobs
    ctx.save();
    ctx.fillStyle = "rgba(249, 197, 211, 0.35)";
    ctx.beginPath();
    ctx.arc(100, 90, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 214, 184, 0.35)";
    ctx.beginPath();
    ctx.arc(w - 100, h - 80, 160, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ticket Card Path with Vintage Side Notches
    const padX = 76;
    const padY = 66;
    const cw = w - padX * 2;
    const ch = h - padY * 2;
    const r = 34;
    const notchY = padY + ch * 0.67;
    const notchR = 24;

    ctx.save();
    ctx.shadowColor = "rgba(182, 76, 110, 0.16)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;

    drawTicketShape(ctx, padX, padY, cw, ch, r, notchY, notchR);
    const cardGrad = ctx.createLinearGradient(padX, padY, padX + cw, padY + ch);
    cardGrad.addColorStop(0, "#fffefb");
    cardGrad.addColorStop(1, "#fff1f5");
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.restore();

    // Ticket outer border
    drawTicketShape(ctx, padX, padY, cw, ch, r, notchY, notchR);
    ctx.strokeStyle = "#eab9c8";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Inner dashed tear line across notch
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = "rgba(217, 139, 158, 0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(padX + notchR + 14, notchY);
    ctx.lineTo(padX + cw - notchR - 14, notchY);
    ctx.stroke();
    ctx.restore();

    // Top-left Badge Pill
    drawRoundedRect(ctx, padX + 46, padY + 42, 330, 44, 22);
    ctx.fillStyle = "#ffe3ec";
    ctx.fill();
    ctx.fillStyle = "#d14c72";
    ctx.font = '700 18px "Quicksand", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("OFFICIAL COURTSHIP PASS", padX + 46 + 165, padY + 70);

    // Top-right Issue Date Stamp
    ctx.fillStyle = "#c98f55";
    ctx.font = '700 18px "Quicksand", sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(`ISSUED ${todayStamp.toUpperCase()}`, padX + cw - 46, padY + 70);

    // Names Heading
    ctx.fillStyle = "#4a2535";
    ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText(`${CONFIG.herName}  &  ${CONFIG.yourName}`, w / 2, padY + 188);

    // Little decorative heart divider
    ctx.fillStyle = "#e86a8c";
    ctx.font = '600 26px "Quicksand", sans-serif';
    ctx.fillText("✦   ♥   ✦", w / 2, padY + 236);

    // Featured Stardew Valley Celebration Line
    const featuredLine = CONFIG.ticketFeaturedLine || "🌾 Lets play stardew valley na!";
    ctx.fillStyle = "#d14c72";
    ctx.font = '700 34px "Quicksand", sans-serif';
    ctx.fillText(featuredLine, w / 2, padY + 296);

    // Bottom Ticket Stub Text
    ctx.fillStyle = "#7b5263";
    ctx.font = '600 22px "Quicksand", sans-serif';
    ctx.fillText(
      "Admit Two  •  Genuine effort, lots of smiles & zero rush",
      w / 2,
      notchY + 68
    );

    ctx.fillStyle = "#d14c72";
    ctx.font = '600 32px "Caveat", cursive';
    ctx.fillText("She said yes! 🌾💕", w / 2, notchY + 122);

    // Export as PNG download
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = "official-courtship-pass.png";
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      Sound.chimePop(3);
      copyFeedback.textContent = "Saved your keepsake ticket image! Send it to him 🎟️💕";
    } catch {
      copyFeedback.textContent = "Take a quick screenshot of your ticket to save & send! 📸💕";
    }
  }

  function drawTicketShape(ctx, x, y, w, h, r, notchY, nr) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, notchY - nr);
    ctx.arc(x + w, notchY, nr, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, notchY + nr);
    ctx.arc(x, notchY, nr, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  downloadTicketBtn.addEventListener("click", downloadTicketPng);

  if (copyAnswerBtn) {
    copyAnswerBtn.addEventListener("click", () => {
      Sound.chimeFlip();
      copyToClipboard(buildReplyText(), copyFeedback, "Copied! Paste & send it to Damiann 💌");
    });
  }

  shareAnswerBtn.addEventListener("click", async () => {
    const message = buildReplyText();

    // Always copy to clipboard first for reliability, then trigger native mobile share if supported
    copyToClipboard(message, copyFeedback, "Copied! Paste & send it to Damiann 💌");

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Answer 💌",
          text: message
        });
        copyFeedback.textContent = "Sent / ready to share! 💕";
      } catch {
        // User dismissed share sheet; clipboard copy already succeeded
      }
    }
  });

  replayConfettiBtn.addEventListener("click", () => {
    Sound.chimeCelebrate();
    launchConfetti(120);
  });

  replayStoryBtn.addEventListener("click", () => {
    state.flippedPolaroids.clear();
    state.drawnPromises = 0;
    state.cafeOrderIndex = 0;
    state.cafeTray = [];
    state.cafeLocked = false;
    state.noDodgeCount = 0;

    closeLightbox();

    polaroidGrid.querySelectorAll(".polaroid-card").forEach((c) => {
      c.classList.remove("is-flipped");
      c.setAttribute("aria-expanded", "false");
    });
    state.polaroidResetters.forEach((resetFn) => resetFn());
    polaroidGrid.scrollLeft = 0;
    if (extraPhotosStrip) extraPhotosStrip.scrollLeft = 0;
    updatePolaroidsCounter();

    promisesList.querySelectorAll(".promise-item").forEach((el) => el.remove());
    if (promisePlaceholder) promisePlaceholder.hidden = false;
    document.querySelectorAll(".jar-heart").forEach((el) => el.classList.remove("is-drawn"));
    updatePromiseProgress();

    renderCafeOrder();
    resetCookingGame();
    resetCatchGame();
    resetHorrorGame();

    noBtn.classList.remove("is-dodging");
    noBtn.style.left = "";
    noBtn.style.top = "";
    noBtnText.textContent = (CONFIG.noButtonStages && CONFIG.noButtonStages[0]) || "Hmm, no?";
    yesBtn.style.transform = "";
    playfulCaption.textContent = "";
    setMascotMood("hopeful", "holding my breath... 🌷");

    copyFeedback.textContent = "";

    goToScene(0);
  });

  function copyToClipboard(text, feedbackEl, successMessage) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          feedbackEl.textContent = successMessage;
        })
        .catch(() => fallbackCopy(text, feedbackEl, successMessage));
    } else {
      fallbackCopy(text, feedbackEl, successMessage);
    }
  }

  function fallbackCopy(text, feedbackEl, successMessage) {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      feedbackEl.textContent = successMessage;
    } catch {
      feedbackEl.textContent = "Couldn't auto-copy, feel free to save or screenshot your ticket! 📸";
    }
    document.body.removeChild(area);
  }

  // ============================================================
  // 13. SOUND TOGGLE & TAP SPARKLES
  // ============================================================
  soundToggle.addEventListener("click", () => {
    Sound.enabled = !Sound.enabled;
    soundToggle.setAttribute("aria-pressed", String(Sound.enabled));
    soundToggle.querySelector(".sound-label").textContent = Sound.enabled ? "SFX" : "Muted";
    if (Sound.enabled) {
      Sound.chimeFlip();
    }
  });

  document.addEventListener("click", (e) => {
    const heart = document.createElement("span");
    heart.className = "tap-heart";
    const glyphs = ["♥", "✦", "♡", "✿"];
    heart.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    heart.style.left = `${e.clientX}px`;
    heart.style.top = `${e.clientY}px`;
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 860);
  });

  // ============================================================
  // 14. AMBIENT FLOATING PETALS & CONFETTI CANVASES
  // ============================================================
  const petalsCanvas = document.getElementById("petals-canvas");
  const pCtx = petalsCanvas.getContext("2d");
  const confettiCanvas = document.getElementById("confetti-canvas");
  const cCtx = confettiCanvas.getContext("2d");

  const petals = [];
  const PETAL_COLORS = ["#f9c6d3", "#ffd8cc", "#f4b4c6", "#f7d4ec", "#ffe3c2"];

  function resizeCanvases() {
    petalsCanvas.width = window.innerWidth;
    petalsCanvas.height = window.innerHeight;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function initPetals() {
    const count = Math.min(26, Math.max(14, Math.floor(window.innerWidth / 55)));
    petals.length = 0;
    for (let i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 4 + Math.random() * 6,
        vx: -0.25 + Math.random() * 0.5,
        vy: 0.35 + Math.random() * 0.65,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.02,
        wobble: Math.random() * Math.PI * 2,
        color: PETAL_COLORS[i % PETAL_COLORS.length],
        alpha: 0.35 + Math.random() * 0.35
      });
    }
  }

  function animatePetals() {
    pCtx.clearRect(0, 0, petalsCanvas.width, petalsCanvas.height);

    for (const p of petals) {
      p.wobble += 0.015;
      p.x += p.vx + Math.sin(p.wobble) * 0.35;
      p.y += p.vy;
      p.rot += p.vrot;

      if (p.y > petalsCanvas.height + 20) {
        p.y = -20;
        p.x = Math.random() * petalsCanvas.width;
      }
      if (p.x > petalsCanvas.width + 20) p.x = -20;
      if (p.x < -20) p.x = petalsCanvas.width + 20;

      pCtx.save();
      pCtx.translate(p.x, p.y);
      pCtx.rotate(p.rot);
      pCtx.globalAlpha = p.alpha;
      pCtx.fillStyle = p.color;
      pCtx.beginPath();
      pCtx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, Math.PI * 2);
      pCtx.fill();
      pCtx.restore();
    }

    requestAnimationFrame(animatePetals);
  }

  const confettiPieces = [];
  let confettiRunning = false;
  const CONFETTI_COLORS = ["#e86a8c", "#ff9f87", "#f5c26b", "#f7a8c4", "#d68ce0", "#ffffff"];

  function launchConfetti(amount = 100) {
    const cx = confettiCanvas.width / 2;
    const cy = confettiCanvas.height * 0.32;

    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8.5;
      confettiPieces.push({
        x: cx + (Math.random() - 0.5) * 160,
        y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        shape: Math.random() < 0.35 ? "heart" : "rect",
        life: 1
      });
    }

    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(animateConfetti);
    }
  }

  function drawMiniHeart(ctx, size) {
    const s = size * 0.7;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.9, 0, s * 1.5);
    ctx.bezierCurveTo(s * 1.1, s * 0.9, s, -s * 0.4, 0, s * 0.4);
    ctx.fill();
  }

  function animateConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= 0.0085;

      if (p.life <= 0 || p.y > confettiCanvas.height + 40) {
        confettiPieces.splice(i, 1);
        continue;
      }

      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.globalAlpha = Math.min(1, p.life * 1.4);
      cCtx.fillStyle = p.color;

      if (p.shape === "heart") {
        drawMiniHeart(cCtx, p.size);
      } else {
        cCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
      }
      cCtx.restore();
    }

    if (confettiPieces.length > 0) {
      requestAnimationFrame(animateConfetti);
    } else {
      confettiRunning = false;
    }
  }

  // ============================================================
  // 15. UTILITY & BOOT
  // ============================================================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  window.addEventListener("resize", () => {
    resizeCanvases();
    initPetals();
  });

  hydrateContent();
  MusicPlayer.init();
  resizeCanvases();
  initPetals();
  animatePetals();
})();
