import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import { loadModels, makeLaptop, makePerfume, makePolish, makeStudio } from "./objects";
import { makeBackdrop, makeFloor } from "./floor";

gsap.registerPlugin(ScrollTrigger);

const rad = THREE.MathUtils.degToRad;
const EMBER = new THREE.Color("#ff5a2a");
const EMBER_TOP = new THREE.Color("#ff6d40");
const NIGHT = new THREE.Color("#0b0c0e");

const POUR = [-0.03, 0.036]; // where the drop lands, x and z
const AT = {
  bottle: [0, 0, 0],
  perfume: [0.44, 0, -0.1],
  watch: [0.86, 0, 0.02],
  laptop: [1.62, 0, -0.16],
  motorbike: [-1.7, 0, -1.9],
  car: [1.5, 0, -4.6],
};

/**
 * Camera stops. from/to is the stretch of scroll the camera rests on, `at` what
 * it looks at, `d` how far away it is, az/el its angle, and x/y where the
 * subject sits in the frame (-1 to 1), leaving the rest free for words.
 */
const WIDE = {
  ratio: 16 / 9,
  fov: 26,
  stops: [
    { from: 0, to: 0.07, at: [-0.012, 0.031, 0.012], d: 0.232, az: -14, el: 3.4, x: 0.4, y: -0.2 },
    { from: 0.19, to: 0.27, at: [-0.02, 0.012, 0.02], d: 0.42, az: 8, el: 27, x: 0.36, y: -0.1 },
    { from: 0.35, to: 0.41, at: [0.44, 0.052, -0.1], d: 0.4, az: -24, el: 8, x: 0.4, y: -0.02 },
    { from: 0.475, to: 0.535, at: [0.86, 0.033, 0.02], d: 0.28, az: 20, el: 13, x: 0.4, y: -0.04 },
    { from: 0.6, to: 0.66, at: [1.62, 0.09, -0.16], d: 0.98, az: -27, el: 17, x: 0.38, y: -0.02 },
    { from: 0.76, to: 0.84, at: [-1.7, 0.52, -1.9], d: 5.4, az: 14, el: 5, x: 0.36, y: -0.1 },
    { from: 0.95, to: 1, at: [0.75, 0.62, -3.3], d: 11.6, az: 6, el: 6.5, x: 0.2, y: -0.3 },
  ],
};
const TALL = {
  ratio: 390 / 640,
  fov: 34,
  stops: [
    { from: 0, to: 0.07, at: [-0.012, 0.031, 0.012], d: 0.33, az: -14, el: 4, x: 0.14, y: -0.4 },
    { from: 0.19, to: 0.27, at: [-0.02, 0.012, 0.02], d: 0.54, az: 8, el: 37, x: 0, y: -0.28 },
    { from: 0.35, to: 0.41, at: [0.44, 0.052, -0.1], d: 0.42, az: -24, el: 8, x: 0, y: -0.28 },
    { from: 0.475, to: 0.535, at: [0.86, 0.033, 0.02], d: 0.31, az: 20, el: 13, x: 0, y: -0.28 },
    { from: 0.6, to: 0.66, at: [1.62, 0.09, -0.16], d: 1.24, az: -27, el: 17, x: 0, y: -0.26 },
    { from: 0.76, to: 0.84, at: [-1.7, 0.52, -1.9], d: 7.2, az: 24, el: 5, x: 0, y: -0.22 },
    { from: 0.95, to: 1, at: [0.95, 0.62, -3], d: 14.6, az: -14, el: 7, x: -0.05, y: -0.24 },
  ],
};

export const TALL_QUERY = "(max-aspect-ratio: 1/1)";

function buildTimeline(state, { stops }, bike) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: "none", immediateRender: false } });
  const put = (vars, from, to, ease = "sine.inOut") =>
    tl.to(state, { ...vars, duration: Math.max(0.0001, to - from), ease }, from);
  const pose = (s) => ({
    tx: s.at[0], ty: s.at[1], tz: s.at[2], ld: Math.log(s.d), az: s.az, el: s.el, sx: s.x, sy: s.y,
  });

  // Camera. It never fully stops: at each stop it keeps drifting a little.
  Object.assign(state, pose(stops[0]));
  stops.forEach((stop, i) => {
    if (i > 0) put(pose(stop), stops[i - 1].to, stop.from, i === 6 ? "power2.inOut" : "sine.inOut");
    const drift = { az: stop.az + (i % 2 ? -3 : 3), ld: Math.log(stop.d * (i === 6 ? 1 : 1.03)) };
    put(drift, stop.from, stop.to, "none");
  });

  // The drop swells, lets go, lands and spreads
  put({ bead: 1 }, 0, 0.075, "sine.in");
  put({ fall: 1 }, 0.075, 0.105, "power2.in");
  put({ pour: Math.log(0.0075) }, 0.105, 0.12, "power3.out");
  put({ pour: Math.log(0.032) }, 0.12, 0.17, "sine.inOut");
  put({ pour: Math.log(0.15) }, 0.17, 0.27, "sine.inOut");
  put({ pour: Math.log(40) }, 0.27, 0.36, "power1.in");
  put({ ripple: 1 }, 0.105, 0.112);
  put({ ripple: 0 }, 0.112, 0.19, "power1.out");
  put({ dry: 1 }, 0.25, 0.345);
  // The brush leaves, then closes the bottle while nobody is looking
  put({ lift: 1 }, 0.1, 0.17, "power1.in");
  put({ close: 1 }, 0.31, 0.345, "power1.out");

  // Lights go down for the motorbike, one light travels along it, lights up
  put({ dark: 1 }, 0.67, 0.74);
  put({ dark: 0 }, 0.86, 0.945);
  put({ sweep: 1 }, 0.72, 0.865, "none");
  put({ bikeLight: 1 }, 0.72, 0.76);
  put({ bikeLight: 0 }, 0.86, 0.9);
  tl.set(bike, { visible: true }, 0.715);
  tl.set(state, { big: 1 }, 0.862);
  tl.set({}, {}, 1);
  return tl;
}

/**
 * Runs the live scene inside `stage`, driven by the scroll of `section`.
 * Resolves when the first frame has been drawn.
 */
export async function createOpening({ section, stage, headerHeight, onProgress, whenReady, signal, grey }) {
  const tall = window.matchMedia(TALL_QUERY);
  const small = tall.matches || window.innerWidth < 768;
  const quality = { refraction: !small, reflection: small ? 512 : 1024, shadow: small ? 1024 : 2048 };

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.transmissionResolutionScale = 0.6;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "absolute inset-0 h-full w-full";

  const cleanups = [];
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  const studio = makeStudio(renderer);
  scene.environment = studio.texture;

  let models;
  try {
    models = await loadModels();
  } catch (error) {
    studio.dispose();
    renderer.dispose();
    throw error;
  }
  const { bottle, brush, drop } = makePolish();
  const perfume = makePerfume(quality);
  const laptop = makeLaptop();
  const objects = {
    bottle,
    perfume: perfume.group,
    watch: models.watch,
    laptop: laptop.group,
    motorbike: models.motorbike,
    car: models.car,
  };
  for (const [name, object] of Object.entries(objects)) {
    object.position.set(...AT[name]);
    scene.add(object);
  }
  scene.add(brush, drop);
  bottle.rotation.y = rad(28);
  perfume.group.rotation.y = rad(-6);
  models.watch.rotation.y = rad(-4);
  laptop.group.rotation.y = rad(-6);
  models.motorbike.rotation.y = rad(20);
  models.car.rotation.y = rad(-24);

  const turns = { bottle: 28, perfume: -6, watch: -4, laptop: -6, motorbike: 20, car: -24 };
  const footprints = [
    ["bottle", 0.0155, 0.0155],
    ["perfume", 0.031, 0.015],
    ["watch", 0.011, 0.02],
    ["laptop", 0.152, 0.108],
    ["motorbike", 0.9, 0.16],
    ["car", 2.25, 0.86],
  ];
  const ground = makeFloor({
    centre: POUR,
    reflectionSize: quality.reflection,
    shadows: footprints.map(([name, w, d]) => [AT[name][0], AT[name][2], w, d]),
  });
  footprints.forEach(([name], i) => (ground.uniforms.uContactTurn.value[i] = rad(turns[name])));
  scene.add(ground.floor);
  const { backdrop, uniforms: sky } = makeBackdrop();
  scene.add(backdrop);
  sky.uHorizon = ground.uniforms.uHorizon;
  backdrop.material.uniforms.uHorizon = ground.uniforms.uHorizon;

  const key = new THREE.DirectionalLight("#fff4ea", 3);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(quality.shadow);
  key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight("#ffffff", 1.6);
  const strip = new THREE.SpotLight("#fff1e2", 0, 0, rad(30), 0.9, 1.6);
  const stripBack = new THREE.SpotLight("#ffd2b8", 0, 0, rad(34), 1, 1.6);
  scene.add(key, key.target, rim, rim.target, strip, strip.target, stripBack, stripBack.target);
  if (grey) scene.overrideMaterial = new THREE.MeshStandardMaterial({ color: "#b9bcc0", roughness: 0.8 });

  // Everything the scroll changes lives here, so any scroll position always
  // gives the same picture, forwards or backwards.
  const initial = {
    bead: 0, fall: 0, pour: Math.log(0.0001), ripple: 0, dry: 0, lift: 0, close: 0,
    dark: 0, sweep: 0, bikeLight: 0, big: 0,
  };
  const state = { ...initial };
  const bikeFlag = { visible: false };
  let framing = tall.matches ? TALL : WIDE;
  let timeline = buildTimeline(state, framing, bikeFlag);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const target = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const horizon = ground.uniforms.uHorizon.value;
  let progress = 0;
  let dirty = true;
  let width = 1;
  let height = 1;

  function applyCamera() {
    const d = Math.exp(state.ld);
    const az = rad(state.az + pointer.x * 1.6);
    const el = rad(Math.max(1.5, state.el - pointer.y * 1));
    target.set(state.tx, state.ty, state.tz);
    offset.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d);
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
    camera.near = d * 0.08;
    camera.far = d * 60 + 40;

    // Always fit the height; a wider window only shows more at the sides. The
    // still images are extra wide and cropped the same way, so they line up.
    camera.fov = framing.fov;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = (-state.sx * framing.ratio) / camera.aspect;
    camera.projectionMatrix.elements[9] = -state.sy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    return d;
  }

  function applyScene(d) {
    const f = ground.uniforms;
    const radius = Math.exp(state.pour);
    f.uRadius.value = progress > 0.105 ? radius : 0;
    f.uRim.value = Math.min(0.0034, radius * 0.4);
    f.uRipple.value = state.ripple;
    // In the dark the floor goes matt, so the bike's lights do not glare
    f.uDry.value = state.dry + state.dark * 1.1;
    ground.material.envMapIntensity = THREE.MathUtils.lerp(1, 0.3, state.dry);
    f.uReflect.value = progress > 0.86 ? 0.35 : 1;
    f.uFocus.value.set(state.tx, state.tz);
    f.uFade.value.set(d * 0.9, d * 2.4);

    horizon.copy(EMBER).lerp(NIGHT, state.dark);
    sky.uTop.value.copy(EMBER_TOP).lerp(NIGHT, state.dark);
    sky.uGlow.value = 0.1 * (1 - state.dark);

    // Brush: above the pour, then out of frame, then closed on the bottle
    const open = 1 - state.close;
    const tilt = rad(17) * open;
    brush.rotation.set(tilt * 0.35, rad(28) * state.close, -tilt);
    brush.position.set(
      (POUR[0] - 0.0018) * open,
      (0.0225 + state.lift * 0.32) * open,
      (POUR[1] + 0.001) * open
    );

    const away = state.lift > 0.3 && state.close < 0.97;
    brush.children.forEach((part) => (part.castShadow = !away));

    // Drop: hangs from the tip, then falls
    const size = 0.0022 + state.bead * 0.0012;
    const tip = 0.0286 - state.bead * 0.0028;
    const y = THREE.MathUtils.lerp(tip, size * 0.4, state.fall);
    drop.visible = progress < 0.1055;
    drop.position.set(POUR[0], y, POUR[1]);
    const stretch = 1 + state.bead * 0.25 + Math.sin(state.fall * Math.PI) * 0.35;
    drop.scale.set(size / Math.sqrt(stretch), size * stretch, size / Math.sqrt(stretch));

    const night = progress > 0.715;
    // On a phone the frame only has room for the car
    models.motorbike.visible = night && !(framing === TALL && progress > 0.885);
    models.car.visible = state.big > 0.5;
    // The bike's lights skim the floor; in the dark it should stay deep
    f.uLacquer.value.set("#ff4e12").multiplyScalar(1 - state.dark * 0.8);
    laptop.screen.emissiveIntensity = 0.95 * (1 - state.dark * 0.98);
    f.uContactOn.value[4] = models.motorbike.visible ? 1 : 0;
    f.uContactOn.value[5] = models.car.visible ? 1 : 0;

    // The lights follow the camera's subject and scale with it
    const px = pointer.x * 0.5;
    const py = pointer.y * 0.3;
    const reach = d * (progress > 0.86 ? 0.62 : 0.5);
    key.target.position.copy(target).setY(0);
    key.position.set(-0.75 + px, 1.25 - py, 0.72).normalize().multiplyScalar(d * 3).add(key.target.position);
    key.intensity = 2.9 * (1 - state.dark);
    const cam = key.shadow.camera;
    cam.left = cam.bottom = -reach;
    cam.right = cam.top = reach;
    cam.near = d * 0.5;
    cam.far = d * 6;
    cam.updateProjectionMatrix();
    key.shadow.normalBias = (reach / quality.shadow) * 3;
    key.shadow.bias = -0.0004;
    rim.target.position.copy(target);
    rim.position.set(1.1 + px, 0.55, -0.9).multiplyScalar(d).add(target);
    rim.intensity = 1.5 * (1 - state.dark);

    const along = THREE.MathUtils.lerp(-2.6, 2.4, state.sweep);
    const [bx, , bz] = AT.motorbike;
    strip.position.set(bx + along + px, 2.6, bz + 1.1);
    strip.target.position.set(bx + along * 0.75, 0.35, bz);
    strip.intensity = 42 * state.bikeLight;
    stripBack.position.set(bx + along * 0.4 + 0.6, 1.9, bz - 2.4);
    stripBack.target.position.set(bx, 0.5, bz);
    stripBack.intensity = 48 * state.bikeLight;

    scene.environmentIntensity = THREE.MathUtils.lerp(0.62, 0.035, state.dark);
    scene.environmentRotation.set(0, pointer.x * 0.35 + state.sweep * 1.2, 0);
  }

  let frame = 0;
  let reflectEvery = 1;
  function draw() {
    const d = applyCamera();
    applyScene(d);
    if (!grey) {
      // Refraction inside a reflection costs a lot and nobody can see it
      const { transmission } = perfume.body.material;
      perfume.body.visible = !transmission;
      if (frame++ % reflectEvery === 0) ground.reflect(renderer, scene, camera);
      perfume.body.visible = true;
    }
    renderer.render(scene, camera);
  }

  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2);
  function resize() {
    width = Math.max(1, stage.clientWidth);
    height = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    dirty = true;
  }
  function reframe() {
    framing = tall.matches ? TALL : WIDE;
    timeline.kill();
    Object.assign(state, initial);
    bikeFlag.visible = false;
    timeline = buildTimeline(state, framing, bikeFlag);
    timeline.progress(progress);
    dirty = true;
  }

  function dispose() {
    cleanups.forEach((clean) => clean());
    timeline.kill();
    canvas.remove();
    scene.traverse((node) => {
      node.geometry?.dispose();
      for (const material of [node.material].flat().filter(Boolean)) {
        Object.values(material).forEach((value) => value?.isTexture && value.dispose());
        material.dispose();
      }
      node.dispose?.();
    });
    ground.dispose();
    studio.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    return null;
  }

  // First frame, drawn before the canvas is shown, so nothing pops
  resize();
  timeline.progress(0.0001).progress(0);
  if (signal.aborted) return dispose();
  await renderer.compileAsync(scene, camera);
  // Visit every stop once, unseen, so nothing has to be prepared mid-scroll
  for (const p of [0.25, ...framing.stops.slice(2).map((stop) => stop.to), 0]) {
    if (signal.aborted) return dispose();
    progress = p;
    timeline.progress(p);
    draw();
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  await whenReady();
  if (signal.aborted) return dispose();

  const sizeWatcher = new ResizeObserver(resize);
  sizeWatcher.observe(stage);
  tall.addEventListener("change", reframe);

  const lenis = new Lenis({
    lerp: 0.12,
    allowNestedScroll: true,
    // Menus and dialogs lock the page; leave their scrolling alone
    prevent: () => document.body.hasAttribute("data-scroll-locked"),
  });
  lenis.on("scroll", ScrollTrigger.update);

  const trigger = ScrollTrigger.create({
    trigger: section,
    start: () => `top ${headerHeight()}px`,
    end: "bottom bottom",
    invalidateOnRefresh: true,
  });

  // Start where the page already is, for people coming back with "back"
  progress = trigger.progress || 0;
  timeline.progress(progress);
  onProgress(progress);
  draw();

  let onScreen = true;
  const screenWatcher = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    dirty = true;
  });
  screenWatcher.observe(stage);

  const onPointer = (event) => {
    if (event.pointerType !== "mouse") return;
    pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  // If frames are slow, draw fewer pixels rather than fewer frames
  let slow = 0;
  let quick = 0;
  function watchSpeed(delta) {
    if (delta > 200) return;
    if (delta > 24) slow++;
    else quick++;
    if (slow + quick < 45) return;
    const least = small ? 1.1 : 0.8;
    if (slow > 18 && ratio > least) {
      ratio = Math.max(least, ratio * 0.8);
      resize();
    } else if (slow > 18) {
      reflectEvery = 2;
    }
    slow = quick = 0;
  }

  let wasDrawing = false;
  function tick(time, delta) {
    lenis.raf(time * 1000);
    if (!onScreen) return;
    const goal = trigger.progress;
    const step = 1 - Math.exp(-delta / 90);
    const next = Math.abs(goal - progress) < 0.00004 ? goal : progress + (goal - progress) * step;
    if (next !== progress) {
      progress = next;
      timeline.progress(progress);
      onProgress(progress);
      dirty = true;
    }
    const dx = pointer.tx - pointer.x;
    const dy = pointer.ty - pointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 0.002) {
      pointer.x += dx * step * 0.6;
      pointer.y += dy * step * 0.6;
      dirty = true;
    }
    if (dirty) {
      dirty = false;
      draw();
      if (wasDrawing) watchSpeed(delta);
      wasDrawing = true;
    } else {
      wasDrawing = false;
    }
  }
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);
  stage.firstElementChild.after(canvas); // over the still image, under the words

  cleanups.push(
    () => gsap.ticker.remove(tick),
    () => window.removeEventListener("pointermove", onPointer),
    () => tall.removeEventListener("change", reframe),
    () => sizeWatcher.disconnect(),
    () => screenWatcher.disconnect(),
    () => trigger.kill(),
    () => lenis.destroy()
  );

  return {
    canvas,
    dispose,
    scrollTo(p) {
      const y = trigger.start + (trigger.end - trigger.start) * p;
      lenis.scrollTo(y, { duration: 1.2 });
    },
    // Used to check stops and capture the still images during development
    still(p) {
      progress = p;
      timeline.progress(p);
      pointer.x = pointer.y = pointer.tx = pointer.ty = 0;
      draw();
      return canvas.toDataURL("image/png");
    },
    info: renderer.info,
  };
}
