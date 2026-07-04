import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import gsap from "gsap";
import { createMoment } from "./objects/momentFactory.js";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Owns the single WebGL "room": renderer, camera, lighting, fog, and the
 * subtle bloom post-process pipeline. Scenes don't get their own
 * THREE.Scene each — instead the ScrollController tells this manager to
 * cross-fade the current "moment" group for the next one, which keeps the
 * whole experience feeling like one continuous dim room rather than a
 * slideshow of separate scenes.
 */
export class SceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this.pointer = { x: 0, y: 0 };
    this.reducedMotion = prefersReducedMotion;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf5f1e8);
    this.scene.fog = new THREE.FogExp2(0xf5f1e8, 0.055);

    this.camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 0.3, 5);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this._setupLights();
    this._setupPostFX();

    this.currentMoment = null;
    this.momentGroup = new THREE.Group();
    this.scene.add(this.momentGroup);

    window.addEventListener("resize", () => this._onResize());
    if (!this.reducedMotion) {
      window.addEventListener("pointermove", (e) => this._onPointerMove(e));
    }

    this._animate = this._animate.bind(this);
    this._raf = requestAnimationFrame(this._animate);
  }

  _setupLights() {
    this.keyLight = new THREE.DirectionalLight(0xf3e4bd, 1.6);
    this.keyLight.position.set(3, 3, 4);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xb9bfc2, 0.6);
    this.rimLight.position.set(-4, 1, -3);
    this.scene.add(this.rimLight);

    this.ambient = new THREE.AmbientLight(0xece5d6, 0.4);
    this.scene.add(this.ambient);
  }

  _setupPostFX() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    // Kept deliberately subtle — dusk-light bloom, not a "gamer aesthetic" glow.
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.45, // strength
      0.6, // radius
      0.82 // threshold
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  /**
   * Cross-fades from whatever moment is currently showing to a new one,
   * and tweens fog / light color to match the new scene's mood. Called by
   * the ScrollController on scene enter.
   */
  showMoment(moment, mood, { duration = 1.8 } = {}) {
    const dur = this.reducedMotion ? Math.min(duration, 0.4) : duration;
    const ease = "power2.inOut";

    const outgoing = this.currentMoment;
    const incoming = createMoment(moment, mood.accent);
    incoming.traverse((child) => {
      if (child.isMesh || child.isPoints || child.isLineSegments) {
        child.material = child.material.clone();
        child.material.transparent = true;
        child.material.opacity = 0;
      }
    });
    this.momentGroup.add(incoming);
    this.currentMoment = incoming;

    incoming.position.z = -0.6;
    gsap.to(incoming.position, { z: 0, duration: dur, ease });
    incoming.traverse((child) => {
      if (child.material) {
        gsap.to(child.material, { opacity: 1, duration: dur, ease });
      }
    });

    if (outgoing) {
      gsap.to(outgoing.position, { z: 0.6, duration: dur, ease });
      outgoing.traverse((child) => {
        if (child.material) {
          gsap.to(child.material, {
            opacity: 0,
            duration: dur,
            ease,
            onComplete: () => {
              if (outgoing.parent) outgoing.parent.remove(outgoing);
            },
          });
        }
      });
    }

    gsap.to(this.scene.fog.color, {
      r: ((mood.fog >> 16) & 255) / 255,
      g: ((mood.fog >> 8) & 255) / 255,
      b: (mood.fog & 255) / 255,
      duration: dur,
      ease,
    });
    gsap.to(this.keyLight.color, {
      r: ((mood.light >> 16) & 255) / 255,
      g: ((mood.light >> 8) & 255) / 255,
      b: (mood.light & 255) / 255,
      duration: dur,
      ease,
    });
    gsap.to(this.scene.background, {
      r: ((mood.fog >> 16) & 255) / 255,
      g: ((mood.fog >> 8) & 255) / 255,
      b: (mood.fog & 255) / 255,
      duration: dur,
      ease,
    });
  }

  _onPointerMove(e) {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  _animate() {
    this._raf = requestAnimationFrame(this._animate);
    const t = this.clock.getElapsedTime();

    if (!this.reducedMotion) {
      // Gentle idle motion + mouse parallax — never still, never fast.
      this.camera.position.x += (this.pointer.x * 0.25 - this.camera.position.x) * 0.02;
      this.camera.position.y += (0.3 - this.pointer.y * 0.15 - this.camera.position.y) * 0.02;
      this.camera.lookAt(0, 0.1, 0);

      if (this.currentMoment) {
        this.currentMoment.rotation.y = Math.sin(t * 0.15) * 0.06;
        this.currentMoment.position.y = Math.sin(t * 0.4) * 0.05;

        this.currentMoment.traverse((child) => {
          if (child.userData.driftSeed !== undefined) {
            child.position.y += Math.sin(t * 0.6 + child.userData.driftSeed) * 0.0015;
            child.rotation.z += 0.0008;
          }
          if (child.userData.flapSeed !== undefined) {
            child.rotation.x = Math.sin(t * 3 + child.userData.flapSeed) * 0.3;
          }
        });

        if (this.currentMoment.userData.bars) {
          this.currentMoment.userData.bars.forEach((bar, i) => {
            bar.scale.y = bar.userData.baseHeight * (0.7 + Math.abs(Math.sin(t * 2 + i)) * 0.6);
          });
        }
        if (this.currentMoment.userData.flame) {
          this.currentMoment.userData.flame.scale.setScalar(1 + Math.sin(t * 8) * 0.08);
        }
        if (this.currentMoment.userData.drops) {
          const pos = this.currentMoment.userData.drops.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            let y = pos.getY(i) - 0.01;
            if (y < -0.8) y = 0.8;
            pos.setY(i, y);
          }
          pos.needsUpdate = true;
        }
      }
    } else if (this.currentMoment) {
      this.camera.lookAt(0, 0.1, 0);
    }

    this.composer.render();
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    this.renderer.dispose();
  }
}
