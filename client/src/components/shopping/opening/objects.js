import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// One unit is one metre: everything here is at its real size.

/** Skin a stack of rounded-square rings: { y, w, d, n } (n: 2 = round, 6 = boxy). */
function loft(rings, segments = 72) {
  const positions = [];
  const index = [];
  rings.forEach(({ y, w, d = w, n = 2 }) => {
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const r = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n);
      positions.push((c * r * w) / 2, y, (s * r * d) / 2);
    }
  });
  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < segments; i++) {
      const a = j * segments + i;
      const b = j * segments + ((i + 1) % segments);
      index.push(a, a + segments, b, b, a + segments, b + segments);
    }
  }
  const cap = (ring, flip) => {
    const centre = positions.length / 3;
    positions.push(0, rings[ring].y, 0);
    for (let i = 0; i < segments; i++) {
      const a = ring * segments + i;
      const b = ring * segments + ((i + 1) % segments);
      index.push(centre, ...(flip ? [a, b] : [b, a]));
    }
  };
  cap(0, true);
  cap(rings.length - 1, false);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A solid with straight sides and rounded top and bottom edges. */
function block({ w, d = w, h, r, n = 6, y = 0 }) {
  const rings = [];
  const arc = 6;
  const push = (yy, inset) => rings.push({ y: y + yy, w: w - inset * 2, d: d - inset * 2, n });
  push(0, r * 1.15);
  for (let i = 0; i <= arc; i++) {
    const a = (i / arc) * (Math.PI / 2);
    push(r - r * Math.cos(a), r - r * Math.sin(a));
  }
  push(r * 1.2, 0);
  push(h - r * 1.2, 0);
  for (let i = 0; i <= arc; i++) {
    const a = (i / arc) * (Math.PI / 2);
    push(h - r + r * Math.sin(a), r - r * Math.cos(a));
  }
  push(h, r * 1.15);
  return loft(rings);
}

function mesh(geometry, material, { shadow = true, order } = {}) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = shadow;
  if (order !== undefined) m.renderOrder = order;
  return m;
}

const EMBER = "#ff4a16";
const INK = "#15171a";

/** Clear glass that is cheap to draw: see-through face on, solid at its edges
 * and wherever it catches a light. */
function thinGlass(edge = 0.75) {
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#8d979d",
    roughness: 0.03,
    transparent: true,
    depthWrite: false,
    envMapIntensity: 1.6,
    ior: 1.6,
  });
  glass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float rimward = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.2);
      vec3 lit = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
      diffuseColor.a = clamp(.03 + rimward * ${edge.toFixed(2)} + max(lit.r, max(lit.g, lit.b)) * 1.1, 0., 1.);
      #include <opaque_fragment>`
    );
  };
  return glass;
}

/** A plain steel-and-black dial, drawn over the model's scuffed glass. */
function dialTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext("2d");
  c.translate(512, 512);
  const sun = c.createConicGradient(0.4, 0, 0);
  for (let i = 0; i <= 8; i++) sun.addColorStop(i / 8, i % 2 ? "#0b0c0e" : "#25282c");
  c.fillStyle = sun;
  c.fillRect(-512, -512, 1024, 1024);
  for (let i = 0; i < 60; i++) {
    c.save();
    c.rotate((i / 60) * Math.PI * 2);
    c.fillStyle = i % 5 ? "#8a9096" : "#eef0f2";
    if (i % 5) c.fillRect(-2, -440, 4, 18);
    else c.fillRect(-11, -440, 22, i % 15 ? 74 : 104);
    c.restore();
  }
  const hand = (turn, width, length, tail, colour) => {
    c.save();
    c.rotate(turn * Math.PI * 2);
    c.shadowColor = "rgba(0,0,0,.6)";
    c.shadowBlur = 14;
    c.shadowOffsetY = 6;
    c.fillStyle = colour;
    c.fillRect(-width / 2, -length, width, length + tail);
    c.restore();
  };
  hand((10 + 9 / 60) / 12, 26, 240, 40, "#f4f5f6");
  hand(9 / 60, 18, 370, 50, "#f4f5f6");
  hand(36 / 60, 6, 400, 90, "#ff5a2a");
  c.fillStyle = "#ff5a2a";
  c.beginPath();
  c.arc(0, 0, 20, 0, Math.PI * 2);
  c.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function dressWatch(group) {
  group.children.forEach((part) => {
    if (!part.material.name.includes("glass")) {
      part.material.roughnessMap = null;
      part.material.roughness = 0.24;
      return;
    }
    const p = part.geometry.attributes.position;
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = 0.5 + p.getX(i) / 0.0286;
      uv[i * 2 + 1] = 0.5 - p.getZ(i) / 0.0286;
    }
    part.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    part.material = new THREE.MeshPhysicalMaterial({
      map: dialTexture(),
      roughness: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
    });
  });
}

/** Swap the stained cloth for clean pale cotton, keeping its folds. */
function dressCar(group) {
  group.children.forEach((part) => {
    part.material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vUp;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvUp = position.y;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vUp;")
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          float cloth = smoothstep(.27, .31, vUp);
          float fold = smoothstep(.015, .07, dot(diffuseColor.rgb, vec3(.333)));
          diffuseColor.rgb = mix(diffuseColor.rgb * .5, vec3(.68, .69, .7) * mix(.8, 1., fold), cloth);`
        );
    };
  });
}

export function makePolish() {
  const lacquer = new THREE.MeshPhysicalMaterial({
    color: EMBER,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
  });
  const black = new THREE.MeshPhysicalMaterial({
    color: "#0d0e10",
    roughness: 0.32,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
  });

  const bottle = new THREE.Group();
  bottle.add(mesh(block({ w: 0.0262, h: 0.0275, r: 0.0045, n: 4.6, y: 0.0042 }), lacquer));
  const shell = { w: 0.0315, h: 0.0365, r: 0.0062, n: 4.6 };
  const back = thinGlass(0.4);
  back.side = THREE.BackSide;
  bottle.add(mesh(block(shell), back, { shadow: false, order: 1 }));
  bottle.add(mesh(block(shell), thinGlass(), { order: 2 }));
  // Neck, with two threads for the cap to catch on
  const neck = [
    [0, 0.0132], [0.0012, 0.0128], [0.0022, 0.0122], [0.0028, 0.0134], [0.0036, 0.0134],
    [0.0042, 0.0122], [0.005, 0.0122], [0.0056, 0.0134], [0.0064, 0.0134], [0.007, 0.0122],
    [0.0082, 0.0122], [0.0088, 0.0118], [0.009, 0.0108], [0.0086, 0.0086],
  ].map(([y, w]) => ({ y: 0.036 + y, w }));
  bottle.add(mesh(loft(neck, 48), lacquer));

  // Cap, stem and brush: one piece, lifted out for the first shot
  const brush = new THREE.Group();
  brush.add(
    mesh(
      loft(
        [
          { y: 0.0382, w: 0.0128 },
          { y: 0.0376, w: 0.0142 },
          { y: 0.038, w: 0.0152 },
          { y: 0.039, w: 0.0156 },
          { y: 0.055, w: 0.0146 },
          { y: 0.0715, w: 0.0136 },
          { y: 0.0727, w: 0.0131 },
          { y: 0.0732, w: 0.012 },
          { y: 0.0733, w: 0.009 },
        ],
        64
      ),
      black
    )
  );
  brush.add(mesh(loft([{ y: 0.0195, w: 0.0026 }, { y: 0.039, w: 0.003 }], 24), black));
  brush.add(
    mesh(
      loft(
        [
          { y: 0.0062, w: 0.0008, d: 0.0006 },
          { y: 0.0066, w: 0.0026, d: 0.0016 },
          { y: 0.008, w: 0.0042, d: 0.0027 },
          { y: 0.0115, w: 0.005, d: 0.0036 },
          { y: 0.0165, w: 0.0044, d: 0.0038 },
          { y: 0.02, w: 0.0034, d: 0.0034 },
          { y: 0.0212, w: 0.0026, d: 0.0026 },
        ],
        40
      ),
      lacquer
    )
  );

  const drop = mesh(new THREE.SphereGeometry(1, 40, 32), lacquer);
  // Pull the top of the sphere into a teardrop; uStretch blends it in
  const p = drop.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y > 0) {
      const k = 1 - y * y * 0.55;
      p.setXYZ(i, p.getX(i) * k, y * 1.55, p.getZ(i) * k);
    }
  }
  drop.geometry.computeVertexNormals();

  return { bottle, brush, drop };
}

export function makePerfume(quality) {
  const group = new THREE.Group();
  const shell = { w: 0.062, d: 0.03, h: 0.082, r: 0.0045, n: 9 };
  const glass = quality.refraction
    ? new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        roughness: 0.01,
        transmission: 1,
        thickness: 0.018,
        ior: 1.5,
        attenuationColor: new THREE.Color("#ffe9d6"),
        attenuationDistance: 0.25,
        dispersion: 0.4,
        envMapIntensity: 1.3,
      })
    : thinGlass(0.85);
  const liquid = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.1,
    envMapIntensity: 0.5,
  });
  // Amber gets deeper where you look through more of it, and glows at the foot
  liquid.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vIn;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvIn = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vIn;")
      .replace(
        "#include <map_fragment>",
        `float side = smoothstep(.45, 1., abs(vIn.x) / .025);
        float up = clamp((vIn.y - .009) / .054, 0., 1.);
        vec3 amber = mix(vec3(1., .72, .34), vec3(.98, .42, .11), smoothstep(0., .9, up));
        amber = mix(amber, vec3(.52, .13, .015), side * .8);
        diffuseColor.rgb = mix(amber, vec3(1., .8, .5), smoothstep(.95, 1., up) * .7);`
      )
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = diffuseColor.rgb * .28;");
  };
  const metal = new THREE.MeshStandardMaterial({ color: "#d9dcdf", metalness: 1, roughness: 0.16 });
  const dark = new THREE.MeshPhysicalMaterial({
    color: "#101113",
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
  });
  group.add(mesh(block({ w: 0.05, d: 0.019, h: 0.054, r: 0.002, n: 9, y: 0.009 }), liquid));
  group.add(mesh(loft([{ y: 0.013, w: 0.0014 }, { y: 0.082, w: 0.0014 }], 16), metal));
  const body = mesh(block(shell), glass, { order: 2 });
  group.add(body);
  group.add(mesh(block({ w: 0.0165, h: 0.006, r: 0.0008, n: 2, y: 0.0815 }), metal));
  group.add(mesh(block({ w: 0.027, d: 0.022, h: 0.028, r: 0.0018, n: 9, y: 0.0868 }), dark));
  return { group, body };
}

function screenTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const c = canvas.getContext("2d");
  c.fillStyle = INK;
  c.fillRect(0, 0, 1024, 640);
  // The same pour the visitor has just watched, as a wallpaper
  const blob = (x, y, r, from, to) => {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x, y, r);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    c.fillStyle = g;
    c.beginPath();
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * Math.PI * 2;
      const k = r * (1 + 0.09 * Math.sin(a * 3 + x) + 0.05 * Math.sin(a * 5 + y));
      c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    c.fill();
  };
  blob(700, 420, 330, "#ff8a5c", "#d93c0c");
  blob(330, 180, 92, "#ff8a5c", "#d93c0c");
  blob(205, 330, 34, "#ff8a5c", "#d93c0c");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function makeLaptop() {
  const W = 0.312;
  const D = 0.221;
  const group = new THREE.Group();
  const aluminium = new THREE.MeshStandardMaterial({ color: "#a9adb2", metalness: 1, roughness: 0.34 });
  const well = new THREE.MeshStandardMaterial({ color: "#1b1d20", roughness: 0.7 });
  const keyMaterial = new THREE.MeshStandardMaterial({ color: "#0f1012", roughness: 0.55 });
  const bezel = new THREE.MeshPhysicalMaterial({ color: "#050506", roughness: 0.08, clearcoat: 1 });

  const base = mesh(new RoundedBoxGeometry(W, 0.0112, D, 5, 0.0045), aluminium);
  base.position.y = 0.0076;
  group.add(base);
  const foot = mesh(new RoundedBoxGeometry(W * 0.94, 0.003, D * 0.9, 2, 0.001), well);
  foot.position.y = 0.0015;
  group.add(foot);

  const top = 0.01325;
  const deck = mesh(new RoundedBoxGeometry(0.276, 0.0006, 0.106, 2, 0.0003), well, { shadow: false });
  deck.position.set(0, top, -0.036);
  group.add(deck);

  const rows = [
    Array(14).fill(1),
    [...Array(13).fill(1), 1.5],
    [1.5, ...Array(13).fill(1)],
    [1.75, ...Array(11).fill(1), 1.75],
    [2.3, ...Array(10).fill(1), 2.2],
    [1, 1, 1, 1.25, 5.25, 1.25, 1, 1, 1, 1],
  ];
  const keys = new THREE.InstancedMesh(
    new RoundedBoxGeometry(1, 1, 1, 2, 0.09),
    keyMaterial,
    rows.flat().length
  );
  const matrix = new THREE.Matrix4();
  let k = 0;
  rows.forEach((row, r) => {
    const units = row.reduce((a, b) => a + b, 0);
    const unit = 0.272 / units;
    const depth = r === 0 ? 0.011 : 0.0162;
    const z = r === 0 ? -0.0818 : -0.0665 + (r - 1) * 0.0177;
    let x = -0.136;
    row.forEach((w) => {
      matrix.makeScale(unit * w - 0.0026, 0.0011, depth - 0.0004);
      matrix.setPosition(x + (unit * w) / 2, top + 0.0007, z);
      keys.setMatrixAt(k++, matrix);
      x += unit * w;
    });
  });
  group.add(keys);

  const pad = mesh(
    new RoundedBoxGeometry(0.125, 0.0005, 0.073, 2, 0.00024),
    new THREE.MeshStandardMaterial({ color: "#9da1a6", metalness: 1, roughness: 0.42 }),
    { shadow: false }
  );
  pad.position.set(0, top, 0.064);
  group.add(pad);

  const lid = new THREE.Group();
  lid.position.set(0, 0.0125, -D / 2 + 0.004);
  lid.rotation.x = -0.33;
  const shell = mesh(new RoundedBoxGeometry(W, D - 0.004, 0.0046, 5, 0.0022), aluminium);
  shell.position.set(0, (D - 0.004) / 2, 0);
  lid.add(shell);
  const glass = mesh(new RoundedBoxGeometry(W - 0.004, D - 0.008, 0.0006, 2, 0.0002), bezel, { shadow: false });
  glass.position.set(0, (D - 0.004) / 2, 0.0024);
  lid.add(glass);
  const texture = screenTexture();
  const screen = mesh(
    new THREE.PlaneGeometry(W - 0.014, D - 0.024),
    new THREE.MeshStandardMaterial({
      color: "#000000",
      emissive: "#ffffff",
      emissiveMap: texture,
      emissiveIntensity: 0.95,
      roughness: 0.12,
    }),
    { shadow: false }
  );
  screen.position.set(0, (D - 0.004) / 2 + 0.003, 0.0029);
  lid.add(screen);
  group.add(lid);
  const hinge = mesh(new THREE.CylinderGeometry(0.0042, 0.0042, W * 0.8, 20).rotateZ(Math.PI / 2), well);
  hinge.position.set(0, 0.0125, -D / 2 + 0.003);
  group.add(hinge);
  return { group, screen: screen.material };
}

/** Merge a loaded model into world-space meshes with plain float positions. */
function flatten(root) {
  root.updateMatrixWorld(true);
  const group = new THREE.Group();
  root.traverse((node) => {
    if (!node.isMesh) return;
    const g = node.geometry.clone();
    for (const name of ["position", "normal"]) {
      const a = g.attributes[name];
      const out = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) {
        out[i * 3] = a.getX(i);
        out[i * 3 + 1] = a.getY(i);
        out[i * 3 + 2] = a.getZ(i);
      }
      g.setAttribute(name, new THREE.BufferAttribute(out, 3));
    }
    g.deleteAttribute("tangent");
    g.applyMatrix4(node.matrixWorld);
    group.add(mesh(g, node.material));
  });
  return group;
}

/** The watch model lies flat. Close its strap into a loop, as if worn. */
function buckle(group) {
  const flat = 0.021; // half the case, which stays rigid
  const from = -0.0894;
  const to = 0.1278;
  const radius = (to - from - flat * 2) / (Math.PI * 2) + 0.0035;
  const start = Math.asin(Math.min(1, flat / radius));
  group.children.forEach(({ geometry }) => {
    const p = geometry.attributes.position;
    const nrm = geometry.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      const over = Math.abs(z) - flat;
      if (over <= 0) continue;
      const side = Math.sign(z);
      const length = (z > 0 ? to : -from) - flat;
      const reach = z > 0 ? Math.PI * 1.16 - start : Math.PI * 0.93 - start;
      const a = start + (over / length) * reach;
      // The long end tucks under the short one near the buckle
      const tuck = z > 0 ? -0.0028 * THREE.MathUtils.smoothstep(over / length, 0.55, 0.8) : 0;
      const h = p.getY(i) + tuck;
      const cy = -radius * Math.cos(start);
      p.setXYZ(i, p.getX(i), cy + Math.cos(a) * (radius + h), side * Math.sin(a) * (radius + h));
      const ny = nrm.getY(i);
      const nz = nrm.getZ(i) * side;
      nrm.setXYZ(
        i,
        nrm.getX(i),
        ny * Math.cos(a) - nz * Math.sin(a),
        side * (ny * Math.sin(a) + nz * Math.cos(a))
      );
    }
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  });
  return group;
}

export async function loadModels(onProgress) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let done = 0;
  const load = (file) =>
    loader.loadAsync(`/opening/${file}.glb`).then((gltf) => {
      onProgress?.(++done / 3);
      return flatten(gltf.scene);
    });
  const [watch, motorbike, car] = await Promise.all([load("watch"), load("motorbike"), load("car")]);

  const place = (group, { size, axis = "z", turn = 0 }) => {
    const wrap = new THREE.Group();
    group.rotation.y = turn;
    wrap.add(group);
    let box = new THREE.Box3().setFromObject(group, true);
    if (size) group.scale.multiplyScalar(size / (box.max[axis] - box.min[axis]));
    group.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(group, true);
    const c = box.getCenter(new THREE.Vector3());
    group.position.sub(new THREE.Vector3(c.x, box.min.y, c.z));
    return wrap;
  };

  dressWatch(watch);
  dressCar(car);
  buckle(watch);
  watch.rotation.x = Math.PI / 2 - 0.42;
  return {
    watch: place(watch, {}),
    motorbike: place(motorbike, { size: 2.1, axis: "x", turn: Math.PI / 2 }),
    car: place(car, { size: 4.7, axis: "x", turn: Math.PI / 2 }),
  };
}

/** Softboxes in a dark room: what every shiny surface reflects. */
export function makeStudio(renderer) {
  const room = new THREE.Scene();
  const panel = (w, h, power, position, color = "#ffffff") => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })
    );
    m.position.set(...position);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader:
        "varying vec3 d; void main(){ vec3 floorC = vec3(1., .1, .02) * .55; vec3 wall = vec3(.55, .09, .03) * .5; vec3 top = vec3(.05); float y = normalize(d).y; gl_FragColor = vec4(mix(mix(floorC, wall, smoothstep(-.25, .1, y)), top, smoothstep(.1, .7, y)), 1.); }",
    })
  );
  room.add(shell);
  panel(9, 6, 7, [-7, 8, 5]); // the large key
  panel(1.2, 11, 9, [9, 3.5, 2]); // strip for the edges
  panel(1, 9, 5, [-9, 3, -5]);
  // A window low behind the set, which shows up in the wet lacquer
  panel(3.4, 0.9, 7, [-1.6, 4.4, -9]);
  panel(3.4, 0.9, 7, [2.4, 4.4, -9]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.012);
  pmrem.dispose();
  room.traverse((n) => {
    n.geometry?.dispose();
    n.material?.dispose();
  });
  return target;
}
