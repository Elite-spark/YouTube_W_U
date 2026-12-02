/* =========================================================
   INF_MUSIC LOUNGE — UI INTERACTIONS
   Theme, wallpaper, glass, navigation and content preview.
   External INF_Smart / INF_Clock URLs are intentionally
   left configurable until the user supplies the final links.
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const homeView = document.getElementById("homeView");
  const settingsView = document.getElementById("settingsView");
  const navHandle = document.getElementById("navHandle");
  const navMore = document.getElementById("navMore");
  const fullscreenToggle = document.getElementById("fullscreenToggle");
  const navTimerDelay = 5000;

  if (window.lucide) window.lucide.createIcons();

  // Persistent visual preferences (safe when browser storage is unavailable).
  const getSaved = (key, fallback) => {
    try { const value = localStorage.getItem(`infMusic.${key}`); return value === null ? fallback : value; }
    catch (_) { return fallback; }
  };
  const setSaved = (key, value) => {
    try { localStorage.setItem(`infMusic.${key}`, String(value)); }
    catch (_) { /* Storage may be disabled by the browser or hosting mode. */ }
  };

  // Main page navigation
  function showSettings() {
    homeView.classList.remove("is-active");
    settingsView.classList.add("is-active");
    revealNav(false);
  }
  function showHome() {
    settingsView.classList.remove("is-active");
    homeView.classList.add("is-active");
    revealNav(false);
  }
  document.getElementById("settingsNav")?.addEventListener("click", showSettings);
  document.getElementById("backHome")?.addEventListener("click", showHome);
  document.querySelector(".nav-brand")?.addEventListener("click", (event) => {
    event.preventDefault();
    showHome();
  });

  // Overlay navigation: no mouse-move reveal. Only the handle opens it.
  let navTimer = null;
  function hideNav() {
    body.classList.add("nav-hidden");
    window.clearTimeout(navTimer);
  }
  function revealNav(startTimer = true) {
    body.classList.remove("nav-hidden");
    window.clearTimeout(navTimer);
    if (startTimer) navTimer = window.setTimeout(hideNav, navTimerDelay);
  }
  navHandle?.addEventListener("click", () => revealNav(true));
  navMore?.addEventListener("click", hideNav);

  // Browser fullscreen (Chrome/Android supported); keep a graceful fallback.
  function syncFullscreenButton() {
    const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    fullscreenToggle?.classList.toggle("is-active", active);
    fullscreenToggle?.setAttribute("aria-label", active ? "Exit fullscreen" : "Enter fullscreen");
    fullscreenToggle?.setAttribute("title", active ? "Exit fullscreen" : "Fullscreen");
    if (fullscreenToggle) {
      fullscreenToggle.innerHTML = `<i data-lucide="${active ? "minimize" : "maximize"}"></i><span>Fullscreen</span>`;
      if (window.lucide) window.lucide.createIcons({ root: fullscreenToggle });
    }
  }
  fullscreenToggle?.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        const target = document.documentElement;
        if (target.requestFullscreen) await target.requestFullscreen();
        else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
        else {
          // Older mobile browsers may not expose the Fullscreen API.
          body.classList.toggle("app-fullscreen-fallback");
          fullscreenToggle.classList.toggle("is-active", body.classList.contains("app-fullscreen-fallback"));
        }
      }
    } catch (error) {
      console.warn("Fullscreen request was not permitted by this browser/container.", error);
    }
    syncFullscreenButton();
  });
  document.addEventListener("fullscreenchange", syncFullscreenButton);
  document.addEventListener("webkitfullscreenchange", syncFullscreenButton);
  // Start collapsed: the handle is the only visible navigation affordance.
  hideNav();

  // Accent palette — apply, highlight and persist the selected accent.
  const accentButtons = [...document.querySelectorAll("[data-accent]")];
  function setAccent(theme, persist = false) {
    if (!accentButtons.some((button) => button.dataset.accent === theme)) theme = "emerald";
    body.dataset.theme = theme;
    accentButtons.forEach((button) => button.classList.toggle("active", button.dataset.accent === theme));
    if (persist) setSaved("accent", theme);
  }
  accentButtons.forEach((button) => {
    button.addEventListener("click", () => setAccent(button.dataset.accent, true));
  });
  setAccent(getSaved("accent", body.dataset.theme || "emerald"));

  // Nine atmospheric wallpapers. The same image is used in the thumbnail
  // and as the page background so the preview matches the selected scene.
  const wallpaperImages = {
    emerald: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2200&q=85",
    ocean: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2200&q=85",
    midnight: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=2200&q=85",
    forest: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=2200&q=85",
    desert: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=2200&q=85",
    aurora: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=2200&q=85",
    lavender: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=2200&q=85",
    coast: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=2200&q=85",
    ember: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2200&q=85"
  };
  const scene = document.querySelector(".scene-bg");
  const wallpaperButtons = [...document.querySelectorAll("[data-wallpaper]")];
  function setWallpaper(key, persist = false) {
    if (!wallpaperImages[key]) key = "emerald";
    wallpaperButtons.forEach((button) => button.classList.toggle("active", button.dataset.wallpaper === key));
    const imageUrl = wallpaperImages[key];
    if (scene && imageUrl) {
      scene.style.background = `linear-gradient(115deg,rgba(4,17,12,.52),rgba(5,22,16,.22) 48%,rgba(13,15,20,.42)),url("${imageUrl}") center/cover no-repeat`;
    }
    if (persist) setSaved("wallpaper", key);
  }
  wallpaperButtons.forEach((button) => {
    const key = button.dataset.wallpaper;
    const imageUrl = wallpaperImages[key];
    const preview = button.querySelector(".theme-preview");
    if (preview && imageUrl) preview.style.backgroundImage = `linear-gradient(145deg,rgba(0,0,0,.05),rgba(0,0,0,.35)),url("${imageUrl}")`;
    button.addEventListener("click", () => setWallpaper(key, true));
  });
  setWallpaper(getSaved("wallpaper", "emerald"));

  // Glass levels and clear glass state

  const glassButtons = [...document.querySelectorAll("[data-glass]")];
  const clearGlassButton = document.getElementById("clearGlass");

  function applyClearGlass(on) {
    body.classList.toggle("clearGlass", Boolean(on));
    clearGlassButton?.classList.toggle("is-active", Boolean(on));
    clearGlassButton?.setAttribute("aria-pressed", String(Boolean(on)));
    setSaved("clearGlass", on ? "1" : "0");
  }

  function setGlass(level, persist = false) {
    if (!["high", "medium", "low"].includes(level)) level = "medium";
    body.dataset.glass = level;
    glassButtons.forEach((item) => item.classList.toggle("active", item.dataset.glass === level));
    if (persist) setSaved("glass", level);
  }

  // Restore saved blur level before the user interacts with the settings.
  setGlass(getSaved("glass", body.dataset.glass || "medium"));

  glassButtons.forEach((button) => {
    button.addEventListener("click", () => setGlass(button.dataset.glass, true));
  });

  clearGlassButton?.addEventListener("click", (e) => {
    e.preventDefault();
    applyClearGlass(!body.classList.contains("clearGlass"));
  });

  applyClearGlass(getSaved("clearGlass", "0") === "1");

  // Clear Glass is restored once above through applyClearGlass().
  // Keep the rest of the page initialization running normally.

  // Glow preview and persistence.
  const glowRange = document.getElementById("glowRange");
  const glowValue = document.getElementById("glowValue");
  function setGlow(rawValue, persist = false) {
    if (!glowRange) return;
    const value = Math.max(10, Math.min(100, Number(rawValue) || 70));
    glowRange.value = String(value);
    if (glowValue) glowValue.textContent = `${value}%`;
    document.documentElement.style.setProperty("--glow-power", value / 100);
    if (persist) setSaved("glow", value);
  }
  if (glowRange) {
    setGlow(getSaved("glow", glowRange.value || "70"));
    glowRange.addEventListener("input", () => setGlow(glowRange.value, true));
  }

  // Dual-source music engine: YouTube embeds + local audio files.
  const playlistGrid = document.getElementById("playlistGrid");
  const songList = document.getElementById("songList");
  const videoView = document.getElementById("videoView");
  const contentTitle = document.getElementById("contentTitle");
  const trackList = document.getElementById("trackList");
  const libraryEmpty = document.getElementById("libraryEmpty");
  const addYoutubeTrack = document.getElementById("addYoutubeTrack");
  const importAudioTracks = document.getElementById("importAudioTracks");
  const audioFilePicker = document.getElementById("audioFilePicker");
  const trackModal = document.getElementById("trackModal");
  const youtubeTrackForm = document.getElementById("youtubeTrackForm");
  const youtubeTrackTitle = document.getElementById("youtubeTrackTitle");
  const youtubeTrackArtist = document.getElementById("youtubeTrackArtist");
  const youtubeTrackUrl = document.getElementById("youtubeTrackUrl");
  const playerStage = document.getElementById("playerStage");
  const nowPlayingTitle = document.getElementById("nowPlayingTitle");
  const nowPlayingArtist = document.getElementById("nowPlayingArtist");
  const nowPlayingSource = document.getElementById("nowPlayingSource");
  const togglePlayback = document.getElementById("togglePlayback");
  const previousTrack = document.getElementById("previousTrack");
  const nextTrack = document.getElementById("nextTrack");
  const expandPlayer = document.getElementById("expandPlayer");

  const playlistNames = {
    romantic: "Romantic", relax: "Relax & Chill", arabic: "Arabic Hits",
    classic: "Classic Music", feeling: "Deep Feelings", energy: "Party Vibes"
  };
  const playlistKeys = Object.keys(playlistNames);
  let currentPlaylist = "romantic";
  let currentTrackId = null;
  let currentAudio = null;
  let currentObjectUrl = null;
  let youtubePlayer = null;
  let youtubeReadyPromise = null;
  let isPlaying = false;
  let tracks = loadTrackMetadata();

  function loadTrackMetadata() {
    try {
      const parsed = JSON.parse(localStorage.getItem("infMusic.tracks") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) { return []; }
  }
  function saveTrackMetadata() {
    try { localStorage.setItem("infMusic.tracks", JSON.stringify(tracks)); }
    catch (_) { alert("The browser could not save your music library metadata."); }
  }
  function makeId() {
    return `track-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
  function getCurrentTracks() {
    return tracks.filter((track) => track.playlist === currentPlaylist);
  }
  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return "—:—";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  }
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    }[char]));
  }
  function extractYoutubeId(raw) {
    const value = String(raw || "").trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;
    try {
      const url = new URL(value);
      if (url.hostname === "youtu.be" || url.hostname.endsWith(".youtu.be")) {
        return url.pathname.split("/").filter(Boolean)[0] || null;
      }
      if (url.hostname.includes("youtube.com")) {
        if (url.pathname === "/watch") return url.searchParams.get("v");
        const parts = url.pathname.split("/").filter(Boolean);
        if (["embed", "shorts", "live"].includes(parts[0])) return parts[1] || null;
      }
    } catch (_) { return null; }
    return null;
  }

  // IndexedDB stores actual audio bytes; localStorage stores only track metadata.
  const DB_NAME = "INFMusicLoungeLibrary";
  const DB_VERSION = 1;
  let dbPromise = null;
  function openMusicDB() {
    if (!("indexedDB" in window)) return Promise.reject(new Error("IndexedDB is not available in this WebView."));
    if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("audioFiles")) db.createObjectStore("audioFiles", { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open local music storage."));
    });
    return dbPromise;
  }
  async function saveAudioBlob(id, file) {
    const db = await openMusicDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("audioFiles", "readwrite");
      tx.objectStore("audioFiles").put({ id, blob: file, name: file.name, type: file.type });
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Could not save this audio file."));
    });
  }
  async function getAudioBlob(id) {
    const db = await openMusicDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("audioFiles", "readonly");
      const request = tx.objectStore("audioFiles").get(id);
      request.onsuccess = () => resolve(request.result?.blob || null);
      request.onerror = () => reject(request.error || new Error("Could not read this audio file."));
    });
  }
  async function deleteAudioBlob(id) {
    try {
      const db = await openMusicDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("audioFiles", "readwrite");
        tx.objectStore("audioFiles").delete(id);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  }

  function showSongs(key) {
    currentPlaylist = key;
    playlistGrid.classList.add("is-hidden");
    videoView.classList.add("is-hidden");
    songList.classList.remove("is-hidden");
    contentTitle.textContent = playlistNames[key] || "Playlist";
    renderTrackList();
  }
  function showPlaylists() {
    // Navigation changes the visible view only; playback continues in the background.
    songList.classList.add("is-hidden");
    videoView.classList.add("is-hidden");
    playlistGrid.classList.remove("is-hidden");
    contentTitle.textContent = "Our Playlists";
  }
  function showVideo() {
    songList.classList.add("is-hidden");
    playlistGrid.classList.add("is-hidden");
    videoView.classList.remove("is-hidden");
    contentTitle.textContent = "Now Playing";
  }
  document.querySelectorAll("[data-playlist]").forEach((card) => {
    card.addEventListener("click", () => showSongs(card.dataset.playlist));
  });
  document.getElementById("backToPlaylists")?.addEventListener("click", showPlaylists);
  document.getElementById("backToSongs")?.addEventListener("click", () => {
    videoView.classList.add("is-hidden");
    videoView.classList.remove("is-expanded");
    songList.classList.remove("is-hidden");
    contentTitle.textContent = playlistNames[currentPlaylist] || "Playlist";
  });

  function renderTrackList() {
    if (!trackList) return;
    const list = getCurrentTracks();
    if (!list.length) {
      trackList.innerHTML = `<div class="library-empty" id="libraryEmpty"><i data-lucide="music-4"></i><strong>This playlist is waiting for music</strong><span>Add a YouTube link or import audio files from this device</span></div>`;
      if (window.lucide) window.lucide.createIcons({ root: trackList });
      return;
    }
    trackList.innerHTML = list.map((track) => `
      <button class="track-row ${track.id === currentTrackId ? "is-playing" : ""}" type="button" data-track-id="${escapeHTML(track.id)}">
        <span class="track-row-art"><i data-lucide="${track.source === "youtube" ? "youtube" : "music-2"}"></i></span>
        <span class="track-row-meta"><strong>${escapeHTML(track.title)}</strong><small>${escapeHTML(track.artist || (track.source === "youtube" ? "YouTube" : "Local audio"))}</small></span>
        <span class="track-row-duration">${escapeHTML(track.duration || "—:—")}</span>
        <i data-lucide="${track.id === currentTrackId && isPlaying ? "volume-2" : "play-circle"}"></i>
      </button>`).join("");
    if (window.lucide) window.lucide.createIcons({ root: trackList });
    trackList.querySelectorAll("[data-track-id]").forEach((row) => {
      row.addEventListener("click", () => playTrack(row.dataset.trackId));
    });
  }

  function openTrackModal() {
    trackModal?.classList.remove("is-hidden");
    youtubeTrackForm?.reset();
    setTimeout(() => youtubeTrackTitle?.focus(), 30);
  }
  function closeTrackModal() { trackModal?.classList.add("is-hidden"); }
  addYoutubeTrack?.addEventListener("click", openTrackModal);
  trackModal?.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", closeTrackModal));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeTrackModal();
  });
  youtubeTrackForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const videoId = extractYoutubeId(youtubeTrackUrl.value);
    if (!videoId) {
      alert("Please enter a valid YouTube video link or 11-character video ID.");
      youtubeTrackUrl.focus();
      return;
    }
    const track = {
      id: makeId(), playlist: currentPlaylist, source: "youtube", videoId,
      title: youtubeTrackTitle.value.trim(), artist: youtubeTrackArtist.value.trim(),
      duration: "—:—", addedAt: Date.now()
    };
    if (!track.title) return;
    tracks.push(track);
    saveTrackMetadata();
    closeTrackModal();
    renderTrackList();
  });

  // The file input sits transparently over its visible label. This uses a
  // direct user activation, which is more reliable in Android WebViews than
  // calling input.click() from a separate button handler.
  // Open the native chooser from a direct trusted button gesture. This can
  // work around label-overlay handling differences in some Android WebViews.
  importAudioTracks?.addEventListener("click", () => {
    if (importAudioTracks.classList.contains("is-disabled")) return;
    try { audioFilePicker?.click(); }
    catch (error) { alert("This app container did not open the device file picker. Try opening the lounge in Chrome."); }
  });
  audioFilePicker?.addEventListener("change", async () => {
    const files = [...(audioFilePicker.files || [])];
    if (!files.length) return;
    importAudioTracks.classList.add("is-disabled");
    importAudioTracks.setAttribute("aria-disabled", "true");
    const importLabelText = importAudioTracks.querySelector("span");
    if (importLabelText) importLabelText.textContent = "Importing…";
    try {
      for (const file of files) {
        if (!file.type.startsWith("audio/") && !/\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(file.name)) continue;
        const id = makeId();
        await saveAudioBlob(id, file);
        const title = file.name.replace(/\.[^.]+$/, "");
        tracks.push({ id, playlist: currentPlaylist, source: "local", title, artist: "Local audio", duration: "—:—", addedAt: Date.now() });
      }
      saveTrackMetadata();
      renderTrackList();
    } catch (error) {
      alert(`Could not import audio: ${error.message}`);
    } finally {
      audioFilePicker.value = "";
      importAudioTracks.classList.remove("is-disabled");
      importAudioTracks.removeAttribute("aria-disabled");
      const importLabelText = importAudioTracks.querySelector("span");
      if (importLabelText) importLabelText.textContent = "Import audio";
    }
  });

  function clearPlayerStage() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.removeAttribute("src");
      currentAudio.load();
      currentAudio = null;
    }
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
    if (youtubePlayer) {
      try { youtubePlayer.destroy(); } catch (_) {}
      youtubePlayer = null;
    }
    playerStage.innerHTML = `<div class="player-empty" id="playerEmpty"><div class="video-art"><i data-lucide="audio-lines"></i></div><span class="video-label">INF AUDIO PLAYER</span><span class="video-note">Choose a track to begin listening</span></div>`;
    if (window.lucide) window.lucide.createIcons({ root: playerStage });
    isPlaying = false;
    updatePlaybackButton();
  }
  function updatePlaybackButton() {
    if (!togglePlayback) return;
    togglePlayback.innerHTML = `<i data-lucide="${isPlaying ? "pause" : "play"}"></i>`;
    togglePlayback.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
    if (window.lucide) window.lucide.createIcons({ root: togglePlayback });
  }
  function updateNowPlaying(track) {
    nowPlayingTitle.textContent = track.title;
    nowPlayingArtist.textContent = track.artist || (track.source === "youtube" ? "YouTube" : "Local audio");
    nowPlayingSource.textContent = track.source === "youtube" ? "YOUTUBE" : "LOCAL AUDIO";
  }
  async function ensureYoutubeAPI() {
    if (window.YT?.Player) return;
    if (!youtubeReadyPromise) {
      youtubeReadyPromise = new Promise((resolve, reject) => {
        const previousCallback = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          try { if (typeof previousCallback === "function") previousCallback(); } catch (_) {}
          resolve();
        };
        const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
        if (!existing) {
          const script = document.createElement("script");
          script.src = "https://www.youtube.com/iframe_api";
          script.onerror = () => reject(new Error("YouTube player API could not be loaded."));
          document.head.appendChild(script);
        }
      });
    }
    return youtubeReadyPromise;
  }

  // Preload the YouTube API while the user browses the library. This reduces
  // startup delay on mobile; Android/WebView may still enforce a user gesture.
  ensureYoutubeAPI().catch(() => {});

  async function playTrack(id, { navigateToVideo = true } = {}) {
    const track = tracks.find((item) => item.id === id);
    if (!track) return;
    currentTrackId = id;
    if (navigateToVideo) showVideo();
    updateNowPlaying(track);
    renderTrackList();
    clearPlayerStage();

    if (track.source === "youtube") {
      playerStage.innerHTML = '<div id="ytPlayer" class="yt-player-host"></div>';
      try {
        await ensureYoutubeAPI();
        youtubePlayer = new YT.Player("ytPlayer", {
          width: "100%", height: "100%", videoId: track.videoId,
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1, autoplay: 1 },
          events: {
            onReady: (event) => { event.target.playVideo(); },
            onStateChange: (event) => {
              if (event.data === YT.PlayerState.PLAYING) isPlaying = true;
              else if ([YT.PlayerState.PAUSED, YT.PlayerState.ENDED, YT.PlayerState.CUED].includes(event.data)) isPlaying = false;
              if (event.data === YT.PlayerState.ENDED) playAdjacent(1);
              updatePlaybackButton();
              renderTrackList();
            },
            onAutoplayBlocked: () => {
              isPlaying = false;
              nowPlayingArtist.textContent = "Autoplay was blocked. Tap Play to start the video.";
              updatePlaybackButton();
            },
            onError: (event) => {
              nowPlayingArtist.textContent = `YouTube playback error (${event.data}). This video may block embedding.`;
              isPlaying = false;
              updatePlaybackButton();
            }
          }
        });
      } catch (error) {
        playerStage.innerHTML = `<div class="player-empty"><strong>Could not load YouTube</strong><span class="video-note">${escapeHTML(error.message)}</span></div>`;
      }
    } else {
      try {
        const blob = await getAudioBlob(track.id);
        if (!blob) throw new Error("The original audio file is missing. Please import it again.");
        currentObjectUrl = URL.createObjectURL(blob);
        playerStage.innerHTML = `<audio id="localAudioPlayer" controls autoplay playsinline preload="metadata"></audio>`;
        currentAudio = playerStage.querySelector("audio");
        currentAudio.src = currentObjectUrl;
        currentAudio.addEventListener("play", () => { isPlaying = true; updatePlaybackButton(); });
        currentAudio.addEventListener("pause", () => { isPlaying = false; updatePlaybackButton(); });
        currentAudio.addEventListener("ended", () => playAdjacent(1));
        currentAudio.addEventListener("loadedmetadata", () => {
          track.duration = formatDuration(currentAudio.duration);
          saveTrackMetadata();
          renderTrackList();
        });
        currentAudio.addEventListener("error", () => {
          nowPlayingArtist.textContent = "This audio format could not be played by this browser.";
        });
        const playPromise = currentAudio.play();
        if (playPromise?.catch) playPromise.catch(() => {
          nowPlayingArtist.textContent = "Tap play in the audio controls to start playback.";
        });
      } catch (error) {
        playerStage.innerHTML = `<div class="player-empty"><strong>Could not open audio</strong><span class="video-note">${escapeHTML(error.message)}</span></div>`;
      }
    }
    renderTrackList();
  }
  function getCurrentTrackIndex() {
    return getCurrentTracks().findIndex((track) => track.id === currentTrackId);
  }
  function playAdjacent(direction) {
    const list = getCurrentTracks();
    if (!list.length) return;
    const index = getCurrentTrackIndex();
    const nextIndex = (index + direction + list.length) % list.length;

    // Previous/Next changes the active track without changing the user's
    // current library section. Track-row selection still opens the video view.
    const isVideoVisible = !videoView.classList.contains("is-hidden");
    const isSongsVisible = !songList.classList.contains("is-hidden");
    const isPlaylistsVisible = !playlistGrid.classList.contains("is-hidden");
    const hasVisibleLibraryView = isVideoVisible || isSongsVisible || isPlaylistsVisible;
    playTrack(list[nextIndex].id, { navigateToVideo: !hasVisibleLibraryView || isVideoVisible });
  }
  function stopCurrentPlayback() {
    clearPlayerStage();
    currentTrackId = null;
    nowPlayingTitle.textContent = "Nothing playing";
    nowPlayingArtist.textContent = "Choose a track from your library";
    nowPlayingSource.textContent = "READY";
    renderTrackList();
  }
  togglePlayback?.addEventListener("click", () => {
    if (currentAudio) {
      if (currentAudio.paused) currentAudio.play().catch(() => {});
      else currentAudio.pause();
    } else if (youtubePlayer?.getPlayerState) {
      const state = youtubePlayer.getPlayerState();
      if (state === YT.PlayerState.PLAYING) youtubePlayer.pauseVideo();
      else youtubePlayer.playVideo();
    }
  });
  previousTrack?.addEventListener("click", () => playAdjacent(-1));
  nextTrack?.addEventListener("click", () => playAdjacent(1));
  expandPlayer?.addEventListener("click", () => {
    videoView.classList.toggle("is-expanded");
    expandPlayer.innerHTML = `<i data-lucide="${videoView.classList.contains("is-expanded") ? "minimize-2" : "maximize-2"}"></i>`;
    if (window.lucide) window.lucide.createIcons({ root: expandPlayer });
  });

  // Initialize playlist counts and saved track library.
  function updatePlaylistCounts() {
    document.querySelectorAll("[data-playlist]").forEach((card) => {
      const key = card.dataset.playlist;
      const count = tracks.filter((track) => track.playlist === key).length;
      const countNode = card.querySelector(".playlist-count");
      if (countNode) countNode.textContent = `${count} ${count === 1 ? "song" : "songs"}`;
    });
  }
  updatePlaylistCounts();
  document.querySelectorAll("[data-playlist]").forEach((card) => {
    const originalHandler = card;
    // Counts are derived from the saved local library; no demo tracks are preloaded.
  });
  const originalSaveTracks = saveTrackMetadata;
  saveTrackMetadata = function() { originalSaveTracks(); updatePlaylistCounts(); };
  renderTrackList();

  // Live microphone-driven avatar. Audio is analysed locally and never recorded.
  const micOn = document.getElementById("micOn");
  const micOff = document.getElementById("micOff");
  const avatarStage = document.querySelector(".avatar-stage");
  const avatarFooter = document.querySelector(".avatar-footer");
  const soundStateTitle = document.querySelector(".sound-state strong");
  const soundStateHint = document.querySelector(".sound-state small");
  const ringBars = [...document.querySelectorAll(".audio-ring .ring-bar")];
  let micStream = null;
  let micContext = null;
  let micAnalyser = null;
  let micFrame = 0;
  let micActive = false;
  let smoothedLevel = 0;

  function setMicUI(active, title, hint) {
    micOn?.classList.toggle("is-on", active);
    micOff?.classList.toggle("is-on", !active);
    avatarStage?.classList.toggle("is-listening", active);
    avatarStage?.classList.toggle("is-muted", !active);
    avatarFooter?.classList.toggle("is-listening", active);
    if (soundStateTitle) soundStateTitle.textContent = title;
    if (soundStateHint) soundStateHint.textContent = hint;
    if (!active) {
      avatarStage?.style.setProperty("--audio-level", "0");
      ringBars.forEach((bar, index) => { bar.style.height = ""; bar.style.opacity = ""; });
    }
  }

  function stopMicrophone() {
    micActive = false;
    if (micFrame) cancelAnimationFrame(micFrame);
    micFrame = 0;
    if (micStream) micStream.getTracks().forEach((track) => track.stop());
    micStream = null;
    if (micContext) micContext.close().catch(() => {});
    micContext = null;
    micAnalyser = null;
    smoothedLevel = 0;
    setMicUI(false, "Sound response", "Microphone is off");
  }

  function animateAvatarAudio() {
    if (!micActive || !micAnalyser) return;
    const samples = new Uint8Array(micAnalyser.frequencyBinCount);
    micAnalyser.getByteFrequencyData(samples);
    let total = 0;
    for (let i = 0; i < samples.length; i++) total += samples[i];
    const raw = samples.length ? total / samples.length / 128 : 0;
    smoothedLevel += (Math.min(1, raw * 1.9) - smoothedLevel) * (raw > smoothedLevel ? .34 : .12);
    const level = Math.max(0, Math.min(1, smoothedLevel));
    avatarStage?.style.setProperty("--audio-level", level.toFixed(3));
    ringBars.forEach((bar, index) => {
      const sample = samples[(index * 3) % samples.length] / 255;
      const pulse = Math.max(.08, sample * .72 + level * .28);
      const base = index % 5 === 0 ? 21 : index % 3 === 0 ? 15 : 10;
      bar.style.height = `${base + pulse * (10 + level * 28)}px`;
      bar.style.opacity = String(.48 + pulse * .5);
    });
    if (soundStateTitle) soundStateTitle.textContent = level < .035 ? "Listening quietly" : level < .28 ? "Soft sound detected" : level < .62 ? "Sound in motion" : "High energy detected";
    if (soundStateHint) soundStateHint.textContent = level < .035 ? "Waiting for your rhythm" : "Avatar responding to your sound";
    micFrame = requestAnimationFrame(animateAvatarAudio);
  }

  async function startMicrophone() {
    if (micActive) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicUI(false, "Microphone unavailable", "Open in a secure browser or supported app");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
      micStream = stream;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("Audio analysis is not supported in this browser.");
      micContext = new AudioContextClass();
      if (micContext.state === "suspended") await micContext.resume();
      micAnalyser = micContext.createAnalyser();
      micAnalyser.fftSize = 256;
      micAnalyser.smoothingTimeConstant = .72;
      micContext.createMediaStreamSource(stream).connect(micAnalyser);
      micActive = true;
      setMicUI(true, "Microphone active", "Waiting for your rhythm");
      animateAvatarAudio();
    } catch (error) {
      stopMicrophone();
      setMicUI(false, "Microphone unavailable", error.name === "NotAllowedError" ? "Allow microphone access to activate" : "Could not start audio response");
    }
  }

  setMicUI(false, "Sound response", "Microphone is off");
  micOn?.addEventListener("click", startMicrophone);
  micOff?.addEventListener("click", stopMicrophone);
  document.addEventListener("visibilitychange", () => { if (document.hidden && micActive) stopMicrophone(); });
  window.addEventListener("pagehide", stopMicrophone);

  // The INF_Smart and INF_Clock destinations are not hard-coded without
  // confirmed URLs. Their anchors remain ready for the final addresses.
  document.querySelectorAll('[data-external]').forEach((link) => link.addEventListener("click", (event) => event.preventDefault()));
});
// Glass levels and clear glass state
