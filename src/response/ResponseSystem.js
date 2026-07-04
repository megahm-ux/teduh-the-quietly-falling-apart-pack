import { getResponse, saveResponse } from "../db/db.js";

const BRUSH_COLORS = ["#3a3630", "#7c8a72", "#cbab6d", "#7c93a3"];

function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/**
 * Builds one prompt's response panel: write / draw / voice, all
 * autosaving locally, all quiet. Returns the mounted root element.
 * Each mode's data lives independently in the same DB row so a person
 * can freely mix writing, drawing, and a voice note on one page.
 */
export function createResponsePanel(promptNumber) {
  const root = document.createElement("div");
  root.className = "response-panel";
  root.innerHTML = `
    <div class="response-panel__tabs" role="tablist" aria-label="Response mode">
      <button type="button" class="response-panel__tab is-active" data-mode="write">Write</button>
      <button type="button" class="response-panel__tab" data-mode="draw">Draw</button>
      <button type="button" class="response-panel__tab" data-mode="voice">Voice</button>
      <span class="response-panel__saved" aria-live="polite"></span>
    </div>
    <div class="response-panel__body">
      <div class="response-panel__pane is-active" data-pane="write">
        <textarea class="response-panel__page" placeholder="Write as little or as much as you like…" rows="6"></textarea>
      </div>
      <div class="response-panel__pane" data-pane="draw">
        <div class="response-panel__draw-tools">
          <div class="response-panel__swatches"></div>
          <label class="response-panel__brush">
            <span class="visually-hidden">Brush size</span>
            <input type="range" min="2" max="28" value="8" />
          </label>
          <button type="button" class="response-panel__ghost-btn" data-action="undo">Undo</button>
          <button type="button" class="response-panel__ghost-btn" data-action="clear">Clear</button>
        </div>
        <canvas class="response-panel__canvas" width="640" height="360"></canvas>
      </div>
      <div class="response-panel__pane" data-pane="voice">
        <button type="button" class="response-panel__record" data-recording="false">
          <span class="response-panel__record-dot"></span>
          <span class="response-panel__record-label">Record a short reply</span>
        </button>
        <audio class="response-panel__voice-playback" controls hidden></audio>
      </div>
    </div>
  `;

  const savedLabel = root.querySelector(".response-panel__saved");
  const showSaved = () => {
    savedLabel.textContent = "saved quietly";
    savedLabel.classList.remove("is-visible");
    // restart the fade animation
    void savedLabel.offsetWidth;
    savedLabel.classList.add("is-visible");
  };

  // ---- tabs ----
  const tabs = root.querySelectorAll(".response-panel__tab");
  const panes = root.querySelectorAll(".response-panel__pane");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      panes.forEach((p) => p.classList.toggle("is-active", p.dataset.pane === tab.dataset.mode));
    });
  });

  // ---- write ----
  const textarea = root.querySelector(".response-panel__page");
  const autosaveText = debounce(async (value) => {
    await saveResponse(promptNumber, { text: value });
    showSaved();
  }, 600);
  textarea.addEventListener("input", () => autosaveText(textarea.value));

  // ---- draw ----
  const canvas = root.querySelector(".response-panel__canvas");
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f5f1e8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  let currentColor = BRUSH_COLORS[0];
  const swatchWrap = root.querySelector(".response-panel__swatches");
  BRUSH_COLORS.forEach((color, i) => {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = "response-panel__swatch" + (i === 0 ? " is-active" : "");
    swatch.style.background = color;
    swatch.addEventListener("click", () => {
      currentColor = color;
      swatchWrap.querySelectorAll(".response-panel__swatch").forEach((s) => s.classList.remove("is-active"));
      swatch.classList.add("is-active");
    });
    swatchWrap.appendChild(swatch);
  });

  const brushInput = root.querySelector('.response-panel__brush input');
  let brushSize = Number(brushInput.value);
  brushInput.addEventListener("input", () => {
    brushSize = Number(brushInput.value);
  });

  let drawing = false;
  let strokeHistory = [];
  const autosaveDrawing = debounce(async () => {
    await saveResponse(promptNumber, { drawingDataUrl: canvas.toDataURL("image/png") });
    showSaved();
  }, 500);

  function canvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function pushHistory() {
    if (strokeHistory.length > 20) strokeHistory.shift();
    strokeHistory.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  }

  canvas.addEventListener("pointerdown", (e) => {
    drawing = true;
    pushHistory();
    const { x, y } = canvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = brushSize;
    ctx.globalAlpha = 0.85;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const { x, y } = canvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  });
  const endStroke = () => {
    if (!drawing) return;
    drawing = false;
    autosaveDrawing();
  };
  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointerleave", endStroke);

  root.querySelector('[data-action="undo"]').addEventListener("click", () => {
    const prev = strokeHistory.pop();
    if (prev) {
      ctx.putImageData(prev, 0, 0);
      autosaveDrawing();
    }
  });
  root.querySelector('[data-action="clear"]').addEventListener("click", () => {
    pushHistory();
    ctx.fillStyle = "#f5f1e8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    autosaveDrawing();
  });

  // ---- voice ----
  const recordBtn = root.querySelector(".response-panel__record");
  const playback = root.querySelector(".response-panel__voice-playback");
  let mediaRecorder = null;
  let chunks = [];

  recordBtn.addEventListener("click", async () => {
    const isRecording = recordBtn.dataset.recording === "true";
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        chunks = [];
        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
        mediaRecorder.onstop = async () => {
          const blob = new Blob(chunks, { type: "audio/webm" });
          playback.src = URL.createObjectURL(blob);
          playback.hidden = false;
          await saveResponse(promptNumber, { voiceBlob: blob });
          showSaved();
          stream.getTracks().forEach((track) => track.stop());
        };
        mediaRecorder.start();
        recordBtn.dataset.recording = "true";
        recordBtn.querySelector(".response-panel__record-label").textContent = "Stop recording";
      } catch {
        recordBtn.querySelector(".response-panel__record-label").textContent = "Microphone unavailable";
      }
    } else {
      mediaRecorder?.stop();
      recordBtn.dataset.recording = "false";
      recordBtn.querySelector(".response-panel__record-label").textContent = "Record a short reply";
    }
  });

  // ---- load existing response ----
  (async () => {
    const existing = await getResponse(promptNumber);
    if (!existing) return;
    if (existing.text) textarea.value = existing.text;
    if (existing.drawingDataUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = existing.drawingDataUrl;
    }
    if (existing.voiceBlob) {
      playback.src = URL.createObjectURL(existing.voiceBlob);
      playback.hidden = false;
    }
  })();

  return root;
}
