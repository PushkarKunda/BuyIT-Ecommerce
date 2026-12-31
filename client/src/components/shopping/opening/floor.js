import * as THREE from "three";

/**
 * The lacquer floor. A standard lit material, with three things added:
 * a puddle that grows from the drop, a real reflection of the scene, and a
 * fade into the backdrop so the studio has no visible corner.
 */
export function makeFloor({ centre, shadows, reflectionSize }) {
  const uniforms = {
    uCentre: { value: new THREE.Vector2(...centre) },
    uRadius: { value: 0 },
    uRim: { value: 0.0034 }, // thickness of the puddle at its edge
    uRipple: { value: 0 },
    uDry: { value: 0 }, // 0 wet, 1 satin
    uReflection: { value: null },
    uReflectionMatrix: { value: new THREE.Matrix4() },
    uReflect: { value: 1 },
    uHorizon: { value: new THREE.Color() },
    uFade: { value: new THREE.Vector2(1, 4) },
    uFocus: { value: new THREE.Vector2() },
    uLacquer: { value: new THREE.Color("#ff4e12") },
    // xz centre, half width, half depth of the soft shadow under each object
    uContact: { value: shadows.map((s) => new THREE.Vector4(...s)) },
    uContactTurn: { value: shadows.map(() => 0) },
    uContactOn: { value: shadows.map(() => 1) },
  };

  const material = new THREE.MeshStandardMaterial({ color: "#e6e9ec", roughness: 0.6 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFloor;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFloor = (modelMatrix * vec4(position, 1.)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        #define CONTACTS ${shadows.length}
        varying vec3 vFloor;
        uniform vec2 uCentre, uFade, uFocus;
        uniform float uRadius, uRim, uRipple, uDry, uReflect;
        uniform sampler2D uReflection;
        uniform mat4 uReflectionMatrix;
        uniform vec3 uHorizon, uLacquer;
        uniform vec4 uContact[CONTACTS];
        uniform float uContactTurn[CONTACTS];
        uniform float uContactOn[CONTACTS];

        float puddle(vec2 p) {
          // Distance to the lobed edge, positive inside. The lobes are thick
          // liquid finding its way: slow, few, and never sharp.
          vec2 q = p - uCentre;
          float a = atan(q.y, q.x);
          float r = length(q);
          float lobes = .10 * sin(a * 3. + 1.1) + .055 * sin(a * 5. - .6 + uRadius * 3.)
                      + .03 * sin(a * 8. + 2.4);
          return uRadius * (1. + lobes) - r;
        }
        float lacquerHeight(vec2 p) {
          float d = puddle(p);
          float rim = min(uRim, uRadius * .45);
          float t = clamp(d / (rim * 3.2), 0., 1.);
          float h = rim * sqrt(max(0., 1. - (1. - t) * (1. - t)));
          float r = length(p - uCentre);
          h += uRipple * .0011 * sin(r * 900. - uRadius * 260.) * exp(-r * 26.);
          return d > 0. ? h : 0.;
        }`
      )
      .replace(
        "#include <map_fragment>",
        /* glsl */ `#include <map_fragment>
        vec2 fp = vFloor.xz;
        float eps = max(length(fwidth(fp)) * .5, .00006);
        float edge = puddle(fp);
        float wet = smoothstep(-eps, eps, edge);
        if (uRadius <= 0.) wet = 0.;
        // The liquid shades the paper just outside its edge
        float skirt = uRadius > 0. ? exp(-max(0., -edge) / .0016) * (1. - wet) : 0.;
        diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .45 * skirt), uLacquer, wet);
        float contact = 1.;
        for (int i = 0; i < CONTACTS; i++) {
          vec2 c = fp - uContact[i].xy;
          float s = sin(uContactTurn[i]), k = cos(uContactTurn[i]);
          c = vec2(k * c.x - s * c.y, s * c.x + k * c.y) / uContact[i].zw;
          float box = pow(pow(abs(c.x), 4.) + pow(abs(c.y), 4.), .25);
          contact *= 1. - uContactOn[i] * .78 * (1. - smoothstep(.55, 1.45, box));
        }
        diffuseColor.rgb *= contact;`
      )
      .replace(
        "#include <roughnessmap_fragment>",
        /* glsl */ `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, mix(.05, .34, uDry), wet);`
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `#include <normal_fragment_maps>
        vec3 lacquerN = vec3(0., 1., 0.);
        if (wet > 0. && uRadius < 6.) {
          float hx = lacquerHeight(fp + vec2(eps, 0.)) - lacquerHeight(fp - vec2(eps, 0.));
          float hz = lacquerHeight(fp + vec2(0., eps)) - lacquerHeight(fp - vec2(0., eps));
          lacquerN = normalize(vec3(-hx, 2. * eps, -hz));
          lacquerN = normalize(mix(vec3(0., 1., 0.), lacquerN, wet));
        }
        normal = normalize((viewMatrix * vec4(lacquerN, 0.)).xyz);`
      )
      .replace(
        "#include <lights_fragment_end>",
        /* glsl */ `#include <lights_fragment_end>
        // Lamps only glint on wet lacquer; on dry floor they are just glare
        reflectedLight.directSpecular *= wet * (1. - min(uDry, 1.));`
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        vec3 toEye = normalize(cameraPosition - vFloor);
        float facing = clamp(dot(lacquerN, toEye), 0., 1.);
        float fresnel = .04 + .96 * pow(1. - facing, 5.);
        vec4 rp = uReflectionMatrix * vec4(vFloor, 1.);
        vec2 ruv = rp.xy / rp.w + lacquerN.xz * .12;
        // Rougher floor, blurrier reflection
        float blur = mix(.4, 3.4, uDry) + (1. - wet) * 3.;
        vec3 mirror = textureLod(uReflection, ruv, blur).rgb * .5
          + (textureLod(uReflection, ruv + vec2(.0028, 0.) * (1. + blur), blur).rgb
          + textureLod(uReflection, ruv - vec2(.0028, 0.) * (1. + blur), blur).rgb) * .25;
        float shine = fresnel * mix(.12, mix(1., .62, uDry), wet) * uReflect;
        outgoingLight = mix(outgoingLight, mirror, clamp(shine * 1.6, 0., 1.));
        float away = length(vFloor.xz - uFocus);
        outgoingLight = mix(outgoingLight, uHorizon, smoothstep(uFade.x, uFade.y, away));
        #include <opaque_fragment>`
      );
  };

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), material);
  floor.receiveShadow = true;

  // The mirror image: the same scene seen from under the floor
  const target = new THREE.WebGLRenderTarget(reflectionSize, reflectionSize, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });
  uniforms.uReflection.value = target.texture;
  const mirrorCamera = new THREE.PerspectiveCamera();
  const look = new THREE.Vector3();
  const position = new THREE.Vector3();
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

  function reflect(renderer, scene, camera) {
    camera.updateMatrixWorld();
    position.setFromMatrixPosition(camera.matrixWorld);
    look.set(0, 0, -1).transformDirection(camera.matrixWorld).add(position);
    mirrorCamera.position.set(position.x, -position.y, position.z);
    mirrorCamera.up.set(0, -1, 0);
    mirrorCamera.lookAt(look.x, -look.y, look.z);
    mirrorCamera.updateMatrixWorld();
    mirrorCamera.projectionMatrix.copy(camera.projectionMatrix);
    mirrorCamera.projectionMatrix.elements[8] *= -1; // left and right swap
    mirrorCamera.projectionMatrixInverse.copy(mirrorCamera.projectionMatrix).invert();
    uniforms.uReflectionMatrix.value
      .copy(bias)
      .multiply(mirrorCamera.projectionMatrix)
      .multiply(mirrorCamera.matrixWorldInverse);

    const tone = renderer.toneMapping;
    const shadowUpdate = renderer.shadowMap.autoUpdate;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.autoUpdate = false;
    floor.visible = false;
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, mirrorCamera);
    renderer.setRenderTarget(null);
    floor.visible = true;
    renderer.shadowMap.autoUpdate = shadowUpdate;
    renderer.toneMapping = tone;
  }

  return { floor, material, uniforms, reflect, dispose: () => target.dispose() };
}

/** The paper backdrop: one colour at the floor line, lighter where the key hits. */
export function makeBackdrop() {
  const uniforms = {
    uHorizon: { value: new THREE.Color() },
    uTop: { value: new THREE.Color() },
    uGlow: { value: 0 },
    uGlowDir: { value: new THREE.Vector3(0, 0.2, -1).normalize() },
  };
  const backdrop = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      uniforms,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
          gl_Position.z = 0.;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        uniform vec3 uHorizon, uTop, uGlowDir;
        uniform float uGlow;
        void main() {
          vec3 d = normalize(vDir);
          vec3 c = mix(uHorizon, uTop, smoothstep(0., .55, d.y));
          c += uHorizon * uGlow * pow(max(0., dot(d, uGlowDir)), 24.) * smoothstep(0., .3, d.y);
          // A little noise hides banding in the smooth colour
          float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
          gl_FragColor = vec4(c + (n - .5) * .008 * (c + .02), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  return { backdrop, uniforms };
}
