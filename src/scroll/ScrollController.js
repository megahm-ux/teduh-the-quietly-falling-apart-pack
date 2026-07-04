import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Wires Lenis's inertial scroll to GSAP ScrollTrigger, and drives:
 *  - the SceneManager's moment/mood cross-fades on scene enter,
 *  - each scene's DOM content fading in as it's approached,
 *  - the opening note's line-by-line reveal, scrubbed to scroll position,
 *  - the dot-nav's active state.
 *
 * Every scene is briefly pinned so its floating object and text have room
 * to breathe before the next scene morphs in — this is what makes the
 * experience feel like drifting through rooms rather than scrolling a page.
 */
export class ScrollController {
  constructor({ scenes, sceneElements, sceneManager, onActiveChange }) {
    this.scenes = scenes;
    this.sceneElements = sceneElements;
    this.sceneManager = sceneManager;
    this.onActiveChange = onActiveChange;
    this.activeIndex = -1;

    this.lenis = new Lenis({
      duration: prefersReducedMotion ? 0.6 : 1.6,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: prefersReducedMotion ? 1 : 0.75,
      touchMultiplier: prefersReducedMotion ? 1 : 0.9,
    });

    this.lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => this.lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    this._buildTriggers();
  }

  _activate(index) {
    if (index === this.activeIndex) return;
    this.activeIndex = index;
    const scene = this.scenes[index];
    this.sceneManager.showMoment(scene.moment, scene.mood, {
      duration: prefersReducedMotion ? 0.4 : 1.8,
    });
    this.onActiveChange?.(index);
  }

  _buildTriggers() {
    const pinDistance = prefersReducedMotion ? "+=10%" : "+=55%";

    this.sceneElements.forEach((el, i) => {
      const content = el.querySelector(".scene__content");

      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: pinDistance,
        pin: !prefersReducedMotion,
        pinSpacing: true,
        onEnter: () => this._activate(i),
        onEnterBack: () => this._activate(i),
      });

      if (this.scenes[i].type === "note") {
        const lines = content.querySelectorAll(".note-line");
        gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: pinDistance,
            scrub: prefersReducedMotion ? false : 1,
          },
        }).to(lines, {
          opacity: 1,
          y: 0,
          stagger: 0.5,
          ease: "power2.inOut",
          duration: 1,
        });
        if (prefersReducedMotion) {
          gsap.set(lines, { opacity: 1, y: 0 });
        }
      } else {
        gsap.fromTo(
          content,
          { opacity: 0, y: prefersReducedMotion ? 0 : 28 },
          {
            opacity: 1,
            y: 0,
            duration: prefersReducedMotion ? 0.3 : 1.4,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: el,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );

        // The response panel (write/draw/voice) fades in a beat after the
        // question itself, so it never feels like a jarring modal dropping in.
        const responsePanel = content.querySelector(".response-panel");
        if (responsePanel) {
          gsap.fromTo(
            responsePanel,
            { opacity: 0, y: prefersReducedMotion ? 0 : 16 },
            {
              opacity: 1,
              y: 0,
              duration: prefersReducedMotion ? 0.3 : 1.2,
              delay: prefersReducedMotion ? 0 : 0.4,
              ease: "power2.inOut",
              scrollTrigger: {
                trigger: el,
                start: "top 80%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }
      }
    });
  }

  goTo(index) {
    const el = this.sceneElements[index];
    if (!el) return;
    this.lenis.scrollTo(el, {
      offset: 2, // nudge past the ScrollTrigger "top top" start so onEnter reliably fires
      duration: prefersReducedMotion ? 0.6 : 1.8,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
  }
}
