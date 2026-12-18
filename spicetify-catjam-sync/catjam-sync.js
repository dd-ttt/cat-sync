// Cat-Jam Sync - a Spicetify extension
// The Cat-Jam cat in Spotify's bottom bar follows EVERY beat of the song,
// using Spotify's audio analysis (Spicetify.getAudioData).
// https://github.com/dd-ttt/spicetify-catjam-sync
//
// Cat video and original idea: BlafKing/spicetify-cat-jam-synced (MIT)
// https://github.com/BlafKing/spicetify-cat-jam-synced

(async function catjamSync() {
  // ---------------------------------------------------------------------------
  // Settings
  // ---------------------------------------------------------------------------
  const VIDEO_URL = "https://github.com/BlafKing/spicetify-cat-jam-synced/raw/main/src/resources/catjam.webm";
  const VIDEO_BPM = 135.48;   // native tempo of the cat video
  const VIDEO_BEATS = 22;     // number of head bobs in one loop of the video
  const OFFSET_MS = 0;        // shift the cat in time: positive = earlier, negative = later
  const SIZE_PX = 65;         // width and height of the cat, in pixels
  const HALF_TIME = false;    // true = the cat bobs on every other beat (half speed)

  // Wait until the Spicetify APIs we need are ready.
  while (!Spicetify?.Player?.addEventListener || !Spicetify?.getAudioData) {
    await new Promise(r => setTimeout(r, 100));
  }

  let beats = [], tempo = 0, video = null, loading = false;

  // Load the beat grid of the current track (retries a few times,
  // because the analysis is not always ready right after a song change).
  async function loadAnalysis() {
    beats = []; tempo = 0;
    for (let i = 0; i < 15; i++) {
      try {
        const a = await Spicetify.getAudioData();
        if (a) {
          tempo = a.track?.tempo || 0;
          let b = (a.beats || []).filter(x => x.duration > 0);
          // Half time: keep every other beat and stretch it to reach the next kept one.
          if (HALF_TIME) b = b.filter((_, i) => i % 2 === 0).map((x, i, arr) => ({
            start: x.start,
            duration: (arr[i + 1]?.start ?? x.start + x.duration * 2) - x.start,
          }));
          beats = b;
          console.log(`[CATJAM-SYNC] ${beats.length} beats, tempo ${tempo}`);
          return;
        }
      } catch (e) {}
      await new Promise(r => setTimeout(r, 300));
    }
    console.warn("[CATJAM-SYNC] No audio analysis for this track");
  }

  // Create the <video> element in the right side of the now-playing bar
  // (or return the existing one).
  async function ensureVideo() {
    if (video && document.body.contains(video)) return video;
    if (loading) return null;
    loading = true;
    try {
      let host = null;
      for (let i = 0; i < 100 && !host; i++) {
        host = document.querySelector(".main-nowPlayingBar-right");
        if (!host) await new Promise(r => setTimeout(r, 100));
      }
      if (!host) return null;
      document.getElementById("catjam-sync")?.remove();
      video = document.createElement("video");
      video.id = "catjam-sync";
      video.src = VIDEO_URL;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preservesPitch = false;
      video.style.cssText = `width:${SIZE_PX}px;height:${SIZE_PX}px;pointer-events:none;`;
      host.insertBefore(video, host.firstChild);
      return video;
    } finally { loading = false; }
  }

  // Binary search: index of the last beat that starts at or before time t (seconds).
  function beatAt(t) {
    let lo = 0, hi = beats.length - 1, idx = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (beats[mid].start <= t) { idx = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return idx;
  }

  // Set the playback rate within the browser's limits, skipping tiny changes.
  const setRate = (v, r) => {
    r = Math.min(16, Math.max(0.0625, r));
    if (Math.abs(v.playbackRate - r) > 0.002) v.playbackRate = r;
  };

  // Runs every frame: maps the song position to a position in the video loop.
  function tick() {
    requestAnimationFrame(tick);
    const v = video;
    if (!v || !v.duration || isNaN(v.duration)) return;
    if (!Spicetify.Player.isPlaying()) { if (!v.paused) v.pause(); return; }
    if (v.paused) v.play().catch(() => {});
    const loopLen = v.duration;
    const vBeat = loopLen / VIDEO_BEATS;               // length of one bob in the video
    const t = (Spicetify.Player.getProgress() + OFFSET_MS) / 1000;
    const i = beatAt(t);
    // No beat data (or before the first beat): fall back to the track's average BPM.
    if (i < 0) { setRate(v, (tempo || VIDEO_BPM) / VIDEO_BPM); return; }
    const b = beats[i];
    const dur = (beats[i + 1]?.start ?? b.start + b.duration) - b.start;
    const phase = Math.min(1, (t - b.start) / dur);   // 0..1 progress inside the current beat
    const target = (((i % VIDEO_BEATS) + phase) * vBeat) % loopLen;
    // Phase error, wrapped around the loop.
    let err = target - v.currentTime;
    if (err > loopLen / 2) err -= loopLen;
    if (err < -loopLen / 2) err += loopLen;
    // Big error (seek, song change): jump. Small error: correct it smoothly via the speed.
    if (Math.abs(err) > vBeat * 0.6) { v.currentTime = target; setRate(v, vBeat / dur); }
    else setRate(v, (vBeat / dur) * (1 + 0.8 * err / vBeat));
  }

  async function onSong() { await ensureVideo(); await loadAnalysis(); }

  Spicetify.Player.addEventListener("songchange", onSong);
  // Spotify sometimes re-renders the bottom bar: put the cat back if it disappears.
  new MutationObserver(() => { if (video && !document.body.contains(video)) { video = null; ensureVideo(); } })
    .observe(document.body, { childList: true, subtree: true });

  await onSong();
  requestAnimationFrame(tick);
  console.log("[CATJAM-SYNC] active");
})();
