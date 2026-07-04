/**
 * A minimal scene index, styled as a soft column of moon phases rather
 * than a typical progress bar. Each dot's "phase" drifts across the full
 * cycle over the course of the pack — pure decoration, but it echoes the
 * crescent-moon motif and never reads as a completion metric.
 */
export function createDotNav(scenes, { onNavigate } = {}) {
  const root = document.createElement("nav");
  root.className = "scene-nav";
  root.setAttribute("aria-label", "Scene index");

  const dots = scenes.map((scene, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "scene-nav__dot";
    button.dataset.index = String(i);
    button.setAttribute("aria-label", scene.navLabel || `Scene ${i + 1}`);

    const phase = (i / Math.max(1, scenes.length - 1)) * 2 - 1; // -1..1
    const limb = document.createElement("span");
    limb.className = "scene-nav__limb";
    limb.style.transform = `translateX(${phase * 55}%)`;
    button.appendChild(limb);

    button.addEventListener("click", () => onNavigate?.(i));
    root.appendChild(button);
    return button;
  });

  function setActive(index) {
    dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
  }

  return { root, setActive };
}
