// TODO: swap public/audio/voice-note-placeholder.wav for the final bundled
// voice note (e.g. voice-note.mp3) once it's provided. Update VOICE_NOTE_SRC
// below — everything else (player chrome, analyser-driven pulse) stays the same.
// Resolved relative to the document (works both under Vite dev server and
// when Electron loads dist/index.html directly from disk via file://).
const VOICE_NOTE_SRC = `${import.meta.env.BASE_URL}audio/voice-note-placeholder.wav`;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A minimal, custom audio player for the "Before You Write" voice note.
 * No native browser controls — just a single soft play/pause circle that
 * breathes with the audio's real amplitude via an AnalyserNode, plus a
 * slow idle pulse while paused so it never looks inert.
 */
export function createAudioPlayer() {
  const root = document.createElement("div");
  root.className = "audio-player";
  root.innerHTML = `
    <button type="button" class="audio-player__button" aria-label="Play the voice note">
      <span class="audio-player__ring"></span>
      <span class="audio-player__icon" data-state="play"></span>
    </button>
    <span class="audio-player__caption">press play, and let it sit with you a while</span>
  `;

  const audio = new Audio(VOICE_NOTE_SRC);
  audio.preload = "auto";
  audio.loop = false;

  const button = root.querySelector(".audio-player__button");
  const ring = root.querySelector(".audio-player__ring");
  const icon = root.querySelector(".audio-player__icon");

  let audioCtx = null;
  let analyser = null;
  let source = null;
  let dataArray = null;
  let rafId = null;

  function ensureAnalyser() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    dataArray = new Uint8Array(analyser.frequencyBinCount);
    source = audioCtx.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
  }

  function tick() {
    if (!prefersReducedMotion && analyser) {
      analyser.getByteFrequencyData(dataArray);
      const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      const scale = 1 + (avg / 255) * 0.35;
      ring.style.transform = `scale(${scale})`;
    }
    rafId = requestAnimationFrame(tick);
  }

  button.addEventListener("click", async () => {
    ensureAnalyser();
    if (audioCtx.state === "suspended") await audioCtx.resume();

    if (audio.paused) {
      await audio.play();
      icon.dataset.state = "pause";
      root.classList.add("is-playing");
      button.setAttribute("aria-label", "Pause the voice note");
      if (!rafId) tick();
    } else {
      audio.pause();
      icon.dataset.state = "play";
      root.classList.remove("is-playing");
      button.setAttribute("aria-label", "Play the voice note");
    }
  });

  audio.addEventListener("ended", () => {
    icon.dataset.state = "play";
    root.classList.remove("is-playing");
    button.setAttribute("aria-label", "Play the voice note");
  });

  return root;
}
