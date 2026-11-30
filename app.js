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
  const navTimerDelay = 5000;

  if (window.lucide) window.lucide.createIcons();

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
  // Start collapsed: the handle is the only visible navigation affordance.
  hideNav();

  // Accent palette — nine options. CSS variables recolor the avatar,
  // infinity artwork, ring, navigation and active controls together.
  document.querySelectorAll("[data-accent]").forEach((button) => {
    button.addEventListener("click", () => {
      body.dataset.theme = button.dataset.accent;
      document.querySelectorAll("[data-accent]").forEach((item) => {
        item.classList.toggle("active", item === button);
      });
    });
  });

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
  document.querySelectorAll("[data-wallpaper]").forEach((button) => {
    const key = button.dataset.wallpaper;
    const imageUrl = wallpaperImages[key];
    const preview = button.querySelector(".theme-preview");
    if (preview && imageUrl) preview.style.backgroundImage = `linear-gradient(145deg,rgba(0,0,0,.05),rgba(0,0,0,.35)),url("${imageUrl}")`;
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-wallpaper]").forEach((item) => item.classList.toggle("active", item === button));
      if (scene && imageUrl) {
        scene.style.background = `linear-gradient(115deg,rgba(4,17,12,.52),rgba(5,22,16,.22) 48%,rgba(13,15,20,.42)),url("${imageUrl}") center/cover no-repeat`;
      }
    });
  });

  // Glass levels and clear glass state
  const glassButtons = [...document.querySelectorAll("[data-glass]")];
  const clearGlassButton = document.getElementById("clearGlass");
  function setGlass(level) {
    body.dataset.glass = level;
    body.classList.remove("clear-glass");
    clearGlassButton?.classList.remove("active");
    glassButtons.forEach((item) => item.classList.toggle("active", item.dataset.glass === level));
  }
  glassButtons.forEach((button) => button.addEventListener("click", () => setGlass(button.dataset.glass)));
  clearGlassButton?.addEventListener("click", () => {
    const enabled = !body.classList.contains("clear-glass");
    body.classList.toggle("clear-glass", enabled);
    clearGlassButton.classList.toggle("active", enabled);
    glassButtons.forEach((item) => item.classList.toggle("active", !enabled && item.dataset.glass === body.dataset.glass));
  });

  // Glow preview
  const glowRange = document.getElementById("glowRange");
  const glowValue = document.getElementById("glowValue");
  glowRange?.addEventListener("input", () => {
    const value = Number(glowRange.value);
    if (glowValue) glowValue.textContent = `${value}%`;
    document.documentElement.style.setProperty("--glow-power", value / 100);
  });

  // Playlist -> songs -> video preview. Keep this interaction flow intact.
  const playlistGrid = document.getElementById("playlistGrid");
  const songList = document.getElementById("songList");
  const videoView = document.getElementById("videoView");
  const contentTitle = document.getElementById("contentTitle");
  const playlistNames = {
    romantic: "Romantic", relax: "Relax & Chill", arabic: "Arabic Hits",
    classic: "Classic Music", feeling: "Deep Feelings", energy: "Party Vibes"
  };
  let currentPlaylist = "Romantic";
  function showSongs(name) {
    currentPlaylist = name;
    playlistGrid.classList.add("is-hidden");
    videoView.classList.add("is-hidden");
    songList.classList.remove("is-hidden");
    contentTitle.textContent = name;
  }
  function showPlaylists() {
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
  document.querySelectorAll("[data-playlist]").forEach((card) => card.addEventListener("click", () => showSongs(playlistNames[card.dataset.playlist] || "Playlist")));
  document.getElementById("backToPlaylists")?.addEventListener("click", showPlaylists);
  document.querySelectorAll("[data-song]").forEach((song) => song.addEventListener("click", showVideo));
  document.getElementById("backToSongs")?.addEventListener("click", () => {
    videoView.classList.add("is-hidden");
    songList.classList.remove("is-hidden");
    contentTitle.textContent = currentPlaylist;
  });

  // Microphone visual state only; actual audio capture comes in the next phase.
  const micOn = document.getElementById("micOn");
  const micOff = document.getElementById("micOff");
  micOn?.addEventListener("click", () => { micOn.classList.add("is-on"); micOff?.classList.remove("is-on"); });
  micOff?.addEventListener("click", () => { micOn?.classList.remove("is-on"); micOff.classList.add("is-on"); });

  // The INF_Smart and INF_Clock destinations are not hard-coded without
  // confirmed URLs. Their anchors remain ready for the final addresses.
  document.querySelectorAll('[data-external]').forEach((link) => link.addEventListener("click", (event) => event.preventDefault()));
});
