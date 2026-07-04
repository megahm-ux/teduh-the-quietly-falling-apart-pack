import "./styles/tokens.css";
import "./styles/fonts.css";
import "./styles/base.css";
import "./styles/scenes.css";
import "./styles/response.css";
import "./styles/audio.css";
import "./styles/nav.css";

import { SceneManager } from "./three/SceneManager.js";
import { ScrollController } from "./scroll/ScrollController.js";
import { buildScenes } from "./scenes/sceneData.js";
import { buildSceneElement } from "./scenes/SceneDOM.js";
import { createDotNav } from "./nav/DotNav.js";

const scenes = buildScenes();
const scrollTrack = document.getElementById("scroll-track");

const sceneElements = scenes.map((scene, i) => {
  const el = buildSceneElement(scene, i);
  scrollTrack.appendChild(el);
  return el;
});

const canvas = document.getElementById("scene-canvas");
const sceneManager = new SceneManager(canvas);

const { root: navRoot, setActive } = createDotNav(scenes);
document.body.appendChild(navRoot);

const scrollController = new ScrollController({
  scenes,
  sceneElements,
  sceneManager,
  onActiveChange: (index) => setActive(index),
});

navRoot.addEventListener("click", (e) => {
  const dot = e.target.closest(".scene-nav__dot");
  if (!dot) return;
  scrollController.goTo(Number(dot.dataset.index));
});

// Show the very first moment immediately rather than waiting on scroll.
sceneManager.showMoment(scenes[0].moment, scenes[0].mood, { duration: 0 });
setActive(0);
