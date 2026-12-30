// Sky, distance layers, swaying grass and the post pipeline
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';

export function createSky() {
  const uniforms = { dusk: { value: 0 }, time: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(350, 32, 24), new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform float dusk, time; varying vec3 d;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9,78.2,37.7))) * 43758.5); }
      void main(){
        float h = max(d.y, 0.);
        vec3 low = mix(vec3(1.,.36,.12), vec3(.09,.03,.16), dusk);
        vec3 mid = mix(vec3(.55,.08,.24), vec3(.02,.015,.09), dusk);
        vec3 col = mix(low, mid, smoothstep(0., .22, h));
        col = mix(col, vec3(.015,.012,.07), smoothstep(.2, .7, h));
        float s = max(dot(d, normalize(vec3(.12, .09 - dusk*.14, -1.))), 0.);
        col += vec3(1.,.55,.2) * (pow(s, 40.)*.5 + smoothstep(.9985, .999, s)*4.) * (1.-dusk*.7);
        col += vec3(.5,.1,.3) * smoothstep(.6, 1., sin(d.x*7.+time*.03)*sin(d.y*38.+d.x*9.)) * smoothstep(.05,.2,h) * (1.-h) * .6;
        col += step(.997, hash(floor(d*220.))) * dusk * h * 2.5;
        gl_FragColor = vec4(col, 1.);
      }`,
  }));
  dome.material.userData.outlineParameters = { visible: false };
  return { dome, uniforms };
}

// Three rows of mountains, paler with distance
export function createRidges() {
  const group = new THREE.Group();
  [['#2a1740', 190], ['#56244f', 240], ['#93395a', 290]].forEach(([color, far], row) => {
    const m = new THREE.MeshBasicMaterial({ color, fog: false });
    m.userData.outlineParameters = { visible: false };
    for (let i = -9; i <= 9; i++) {
      const h = 16 + row * 10 + ((i * i * 7 + row * 13) % 17);
      const peak = new THREE.Mesh(new THREE.ConeGeometry(h * 1.3, h, 5), m);
      peak.position.set(i * 30 + row * 11, h / 2 - 3, -far); group.add(peak);
    }
  });
  return group;
}

export function createGrass(gradientMap) {
  const time = { value: 0 };
  const geo = new THREE.ConeGeometry(0.09, 0.8, 3).translate(0, 0.4, 0);
  const mat = new THREE.MeshToonMaterial({ color: '#8fae45', gradientMap });
  mat.userData.outlineParameters = { visible: false };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.time = time;
    shader.vertexShader = 'uniform float time;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.x += sin(time*2. + instanceMatrix[3].z*.5 + instanceMatrix[3].x) * position.y * position.y * .3;');
  };
  const dummy = new THREE.Object3D();
  const patches = [0, 1].map(() => {
    const mesh = new THREE.InstancedMesh(geo, mat, 4000);
    for (let i = 0; i < 4000; i++) {
      dummy.position.set((i % 2 ? 1 : -1) * (5.3 + Math.random() ** 1.5 * 24), 0, -Math.random() * 90);
      dummy.scale.setScalar(0.5 + Math.random()); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.frustumCulled = false; return mesh;
  });
  return { patches, update(t, z) {
    time.value = t;
    const base = Math.floor((z + 15) / 90) * 90;
    patches[0].position.z = base; patches[1].position.z = base - 90;
    // keep a patch behind the car while it crosses a boundary
    if (z + 15 - base > 60) patches[1].position.z = base + 90;
  } };
}

// Ink outlines -> bloom (bright HDR only) -> tone map
class InkPass extends Pass {
  constructor(effect, scene, camera) { super(); Object.assign(this, { effect, scene, camera, needsSwap: false }); }
  render(renderer, _write, read) { renderer.setRenderTarget(read); this.effect.render(this.scene, this.camera); }
}
export function createPipeline(renderer, scene, camera) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new InkPass(new OutlineEffect(renderer, { defaultThickness: 0.0035 }), scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.5, 0.95));
  composer.addPass(new OutputPass());
  let size = '';
  return {
    render(w, h) {
      if (size !== `${w}x${h}`) {
        size = `${w}x${h}`; renderer.setSize(w, h, false);
        composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h);
      }
      composer.render();
    },
  };
}
