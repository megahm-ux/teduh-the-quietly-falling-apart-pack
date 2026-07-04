import { createResponsePanel } from "../response/ResponseSystem.js";
import { createAudioPlayer } from "../audio/AudioPlayer.js";
import { exportPagesToPdf } from "../export/exportPdf.js";

// A simple line-art leaf crown standing in for the real Teduh logo mark.
// TODO: swap for the final brand logo (SVG or GLTF) once provided.
function logoMarkup() {
  return `
    <svg class="logo-mark" width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <circle cx="36" cy="36" r="34" stroke="currentColor" stroke-width="0.75" opacity="0.4" />
      ${[0, 45, 90, 135, 180, 225, 270, 315]
        .map((angle) => {
          return `<g transform="rotate(${angle} 36 36)">
            <path d="M36 10 C 42 16, 42 24, 36 30 C 30 24, 30 16, 36 10 Z"
              stroke="currentColor" stroke-width="1.1" fill="none" />
          </g>`;
        })
        .join("")}
    </svg>
  `;
}

function paragraphs(lines, className = "") {
  return lines.map((line) => `<p class="${className}">${line}</p>`).join("");
}

function buildTitle() {
  const el = document.createElement("div");
  el.className = "scene__content scene__content--title";
  el.innerHTML = `
    ${logoMarkup()}
    <p class="label" style="margin-top:var(--space-sm)">Gentle things for hard weeks.</p>
    <h1 class="display" style="margin-top:var(--space-md)">
      <span class="display__pre">The</span><br />
      <span class="display__hero"><em>Quietly Falling Apart</em></span><br />
      <span class="label display__pack">PACK</span>
    </h1>
    <hr class="hairline" />
  `;
  return el;
}

function buildNote(scene) {
  const el = document.createElement("div");
  el.className = "scene__content scene__content--note";
  el.innerHTML = `<div class="note-lines">${paragraphs(scene.lines, "note-line body-copy")}</div>`;
  return el;
}

function buildGentleNote(scene) {
  const el = document.createElement("div");
  el.className = "scene__content scene__content--gentle";
  el.innerHTML = `
    <p class="label">${scene.label}</p>
    <p class="body-copy body-copy--spaced">${scene.text}</p>
  `;
  return el;
}

function buildAudioScene(scene) {
  const el = document.createElement("div");
  el.className = "scene__content scene__content--audio";
  el.innerHTML = `
    <p class="label">${scene.label}</p>
    <h2 class="display" style="font-size:var(--type-display-md); margin-top:var(--space-sm)">${scene.headline}</h2>
    <div class="body-copy">${paragraphs(scene.body)}</div>
  `;
  el.appendChild(createAudioPlayer());
  return el;
}

function buildGuide(scene) {
  const el = document.createElement("div");
  el.className = "scene__content scene__content--guide";
  const [first, second] = scene.blocks;
  el.innerHTML = `
    <p class="label">${scene.label}</p>
    <div class="body-copy" style="margin-top:var(--space-sm)">
      <p><em>${first[0]}</em></p>
      ${paragraphs(first.slice(1))}
    </div>
    <hr class="hairline" />
    <div class="body-copy">${paragraphs(second)}</div>
  `;
  return el;
}

function buildPrompt(scene, index) {
  const { prompt } = scene;
  const el = document.createElement("div");
  el.className = "scene__content scene__content--prompt";
  el.innerHTML = `
    <span class="counter">${String(prompt.n).padStart(2, "0")} / 20</span>
    <h2 class="display display--prompt"><em>${prompt.question}</em></h2>
  `;
  el.appendChild(createResponsePanel(prompt.n));
  return el;
}

function filmCard(film) {
  return `
    <article class="film-card">
      <h3 class="film-card__title">${film.title}</h3>
      <p class="film-card__meta label">${film.country} · ${film.year}</p>
      <p class="film-card__synopsis">${film.synopsis}</p>
      <p class="film-card__for-when"><em>${film.forWhen}</em></p>
    </article>
  `;
}

function buildFilms(scene) {
  const el = document.createElement("div");
  el.className = "scene__content scene__content--films";
  el.innerHTML = `
    <p class="label">${scene.label}</p>
    <div class="body-copy">${paragraphs(scene.intro)}</div>
    <div class="film-grid">${scene.films.map(filmCard).join("")}</div>
  `;
  return el;
}

function buildClosing(scene) {
  const el = document.createElement("div");
  el.className = "scene__content scene__content--closing";
  el.innerHTML = `
    ${logoMarkup()}
    <div class="body-copy" style="margin-top:var(--space-md)">${paragraphs(scene.text)}</div>
    <p class="label" style="margin-top:var(--space-md)">Gentle things for hard weeks.</p>
    <button type="button" class="export-btn">Export my pages</button>
  `;
  el.querySelector(".export-btn").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    const original = btn.textContent;
    btn.textContent = "Gathering your pages…";
    btn.disabled = true;
    try {
      await exportPagesToPdf();
      btn.textContent = "Saved to your downloads";
    } finally {
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 2600);
    }
  });
  return el;
}

const builders = {
  title: buildTitle,
  note: buildNote,
  "gentle-note": buildGentleNote,
  audio: buildAudioScene,
  guide: buildGuide,
  prompt: buildPrompt,
  films: buildFilms,
  closing: buildClosing,
};

export function buildSceneElement(scene, index) {
  const section = document.createElement("section");
  section.className = `scene scene--${scene.type}`;
  section.id = scene.id;
  section.dataset.index = String(index);

  const content = builders[scene.type](scene, index);
  section.appendChild(content);
  return section;
}
