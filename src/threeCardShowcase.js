// Lazy, isolated Three.js card presentation. The game remains fully usable without WebGL.
const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const CARD_FIT_MARGIN = 1.15;
const CARD_DISPLAY_SCALE = 1.15;
let threePromise;
const instances = new WeakMap();
const generations = new WeakMap();

function loadThree() {
  if (!threePromise) threePromise = import(/* @vite-ignore */ THREE_CDN);
  return threePromise;
}

function reducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.body.classList.contains('low-vfx') ||
    document.body.classList.contains('flash-off');
}

export async function mountThreeCard(host, { src, backSrc = '/assets/ui/card_hidden.png', rarity = 'standard', interactive = true } = {}) {
  if (!host || !src || !host.isConnected) return false;
  const isDetail = host.id === 'cardDetailFrame';
  const existing = instances.get(host);
  if (existing && existing.src === src) { resumeThreeCard(host); return true; }
  if (reducedMotion()) { if (isDetail) host.classList.remove('three-card-sizing-pending'); return false; }
  disposeThreeCard(host);
  if (isDetail) host.classList.add('three-card-sizing-pending');
  const generation = (generations.get(host) || 0) + 1;
  generations.set(host, generation);
  if (!host.style.position || host.style.position === 'static') host.style.position = 'relative';

  const fallback = host.querySelector('img') || host.parentElement?.querySelector('img') || null;
  let THREE;
  try {
    if (!('WebGLRenderingContext' in window)) { if (isDetail) host.classList.remove('three-card-sizing-pending'); return false; }
    THREE = await loadThree();
  } catch (error) {
    console.warn('[ThreeCard] Three.js unavailable; keeping CSS card.', error);
    if (isDetail) host.classList.remove('three-card-sizing-pending');
    return false;
  }
  if (!host.isConnected || generations.get(host) !== generation) { if (isDetail && host.isConnected) host.classList.remove('three-card-sizing-pending'); return false; }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (error) {
    console.warn('[ThreeCard] WebGL initialization failed; keeping CSS card.', error);
    if (isDetail) host.classList.remove('three-card-sizing-pending');
    return false;
  }

  const canvas = renderer.domElement;
  canvas.className = 'three-card-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:-12%;width:124%;height:124%;display:block;overflow:visible;z-index:4;pointer-events:none;background:transparent;border:0;outline:0;box-shadow:none;';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  scene.add(new THREE.AmbientLight(0xffffff, 1.45));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(-2.5, 3.5, 5);
  scene.add(key);
  const rim = new THREE.PointLight(rarity === 'mythic' ? 0x9c5cff : rarity === 'elite' ? 0xffc45e : 0x64dfff, 2.2, 12);
  rim.position.set(2, -1, 3);
  scene.add(rim);

  const group = new THREE.Group();
  scene.add(group);
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  const loadTexture = url => new Promise((resolve, reject) => loader.load(url, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(1, 1);
    texture.offset.set(0, 0);
    resolve(texture);
  }, undefined, reject));

  let frontTexture, backTexture;
  try {
    [frontTexture, backTexture] = await Promise.all([loadTexture(src), loadTexture(backSrc)]);
  } catch (error) {
    renderer.dispose();
    canvas.remove();
    console.warn('[ThreeCard] Card texture failed; keeping CSS card.', error);
    if (isDetail) host.classList.remove('three-card-sizing-pending');
    return false;
  }
  if (!host.isConnected || generations.get(host) !== generation) {
    frontTexture.dispose(); backTexture.dispose(); renderer.dispose(); canvas.remove();
    return false;
  }

  // Match the physical plane to the source artwork's real pixel ratio.
  const image = frontTexture.image;
  const imageWidth = Number(image?.naturalWidth || image?.videoWidth || image?.width) || 2;
  const imageHeight = Number(image?.naturalHeight || image?.videoHeight || image?.height) || 3;
  const cardHeight = 3.5;
  const cardWidth = cardHeight * (imageWidth / imageHeight);
  const geometry = new THREE.PlaneGeometry(cardWidth, cardHeight, 1, 1);

  // Inspection host is a card-sized layout box, not a tall viewport.
  // Keep the reveal stage's existing host sizing untouched.
  if (host.id === 'cardDetailFrame') {
    host.style.width = '47.3%';
    host.style.aspectRatio = imageWidth + ' / ' + imageHeight;
    host.style.height = 'auto';
    host.style.maxHeight = 'none';
    host.style.maxWidth = 'none';
    host.style.minHeight = '0';
    host.style.margin = '0 auto';
    host.style.flex = '0 0 auto';
  }

  const front = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial({
    map: frontTexture, roughness: 0.3, metalness: 0.12, clearcoat: 0.85, clearcoatRoughness: 0.2
  }));
  const back = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial({
    map: backTexture, roughness: 0.34, metalness: 0.18, clearcoat: 0.75, side: THREE.FrontSide
  }));
  back.rotation.y = Math.PI;
  back.position.z = -0.012;
  group.add(front, back);

  const foil = new THREE.Mesh(new THREE.PlaneGeometry(cardWidth, cardHeight), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: rarity === 'mythic' ? new THREE.Color('#b77aff') : rarity === 'elite' ? new THREE.Color('#ffcb68') : new THREE.Color('#5bdcff') } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying vec2 vUv; uniform float uTime; uniform vec3 uColor; void main(){float phase=fract(uTime*0.22);float diagonal=vUv.x+vUv.y*0.42;float center=mix(-0.55,1.55,phase);float band=exp(-pow((diagonal-center)*5.2,2.0));float core=exp(-pow((diagonal-center)*13.0,2.0));float edge= smoothstep(0.0,0.12,vUv.x)*smoothstep(0.0,0.12,1.0-vUv.x)*smoothstep(0.0,0.12,vUv.y)*smoothstep(0.0,0.12,1.0-vUv.y);float glint=(band*0.20+core*0.34)*edge;float base=0.025*edge;gl_FragColor=vec4(mix(uColor,vec3(1.0),core*0.72),base+glint);}'
  }));
  foil.position.z = 0.018;
  group.add(foil);

  const state = { renderer, scene, camera, group, geometry, frontTexture, backTexture, materials: [front.material, back.material, foil.material], foil, raf: 0, observer: null, resize: null, pointer: null, pointerLeave: null, visible: true, paused: false, src, interactive, start: performance.now(), host, fallback, cardWidth, cardHeight };
  instances.set(host, state);

  // One deterministic fit function is used for the initial reveal and every
  // subsequent ResizeObserver notification. The 1.10 zoom is the requested
  // 10% visible-card increase; expanded transparent canvas is compensated.
  const resize = () => {
    if (!host.isConnected) return false;
    const hostWidth = Math.max(1, host.clientWidth);
    const hostHeight = Math.max(1, host.clientHeight);
    const canvasRect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(canvasRect.width || hostWidth * 1.24));
    const height = Math.max(1, Math.round(canvasRect.height || hostHeight * 1.24));
    const aspect = width / height;
    renderer.setSize(width, height, false);
    camera.aspect = aspect;
    const fitFraction = Math.min(hostWidth / width, hostHeight / height) * 0.92;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const fitDistance = Math.max(
      cardHeight / 2 / (half * fitFraction),
      cardWidth / 2 / (half * aspect * fitFraction)
    ) * CARD_FIT_MARGIN;
    camera.position.z = fitDistance / CARD_DISPLAY_SCALE;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    return true;
  };
  state.resize = resize;
  // Modal is already display:flex and the image texture is decoded. Fit once
  // before revealing the host, then observe only future size changes.
  resize();
  renderer.render(scene, camera);
  if (isDetail) host.classList.remove('three-card-sizing-pending');
  const ro = new ResizeObserver(() => resize());
  ro.observe(host);
  state.observer = ro;

  if (interactive) {
    state.pointer = event => {
      const rect = host.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(1, rect.width);
      const y = (event.clientY - rect.top) / Math.max(1, rect.height);
      group.userData.targetX = (0.5 - y) * 0.22;
      group.userData.targetY = (x - 0.5) * 0.3;
    };
    state.pointerLeave = () => { group.userData.targetX = 0; group.userData.targetY = 0; };
    host.addEventListener('pointermove', state.pointer, { passive: true });
    host.addEventListener('pointerleave', state.pointerLeave, { passive: true });
  }

  const tick = now => {
    if (!instances.has(host) || !state.visible || state.paused || document.hidden) return;
    const elapsed = (now - state.start) / 1000;
    foil.material.uniforms.uTime.value = elapsed;
    group.rotation.x += ((group.userData.targetX || 0) - group.rotation.x) * 0.075;
    group.rotation.y += ((group.userData.targetY || 0) - group.rotation.y) * 0.075;
    group.position.y = Math.sin(elapsed * 1.15) * 0.035;
    renderer.render(scene, camera);
    state.raf = requestAnimationFrame(tick);
  };
  state.tick = tick;
  const visibility = () => {
    if (document.hidden) cancelAnimationFrame(state.raf);
    else if (instances.has(host) && !state.paused) state.raf = requestAnimationFrame(tick);
  };
  state.visibility = visibility;
  document.addEventListener('visibilitychange', visibility);
  state.raf = requestAnimationFrame(tick);
  if (fallback) fallback.classList.add('three-card-fallback-hidden');
  host.classList.add('three-card-active');
  return true;
}


export function pauseThreeCard(host) {
  const state = host && instances.get(host);
  if (!state) { if (host) generations.set(host, (generations.get(host) || 0) + 1); return; }
  state.paused = true;
  cancelAnimationFrame(state.raf);
  state.raf = 0;
  state.observer?.disconnect();
  state.observer = null;
  if (state.pointer) host.removeEventListener('pointermove', state.pointer);
  if (state.pointerLeave) host.removeEventListener('pointerleave', state.pointerLeave);
  document.removeEventListener('visibilitychange', state.visibility);
}

export function resumeThreeCard(host) {
  const state = host && instances.get(host);
  if (!state || document.hidden) return false;
  state.paused = false;
  state.resize?.();
  if (!state.observer) { state.observer = new ResizeObserver(() => state.resize?.()); state.observer.observe(host); }
  if (state.interactive && state.pointer) {
    host.addEventListener('pointermove', state.pointer, { passive:true });
    host.addEventListener('pointerleave', state.pointerLeave, { passive:true });
  }
  document.addEventListener('visibilitychange', state.visibility);
  cancelAnimationFrame(state.raf);
  state.raf = requestAnimationFrame(state.tick);
  return true;
}

export function disposeThreeCard(host) {
  if (!host) return;
  generations.set(host, (generations.get(host) || 0) + 1);
  const state = instances.get(host);
  if (!state) return;
  cancelAnimationFrame(state.raf);
  state.observer?.disconnect();
  if (state.pointer) host.removeEventListener('pointermove', state.pointer);
  if (state.pointerLeave) host.removeEventListener('pointerleave', state.pointerLeave);
  document.removeEventListener('visibilitychange', state.visibility);
  state.scene.traverse(object => {
    if (object.geometry) object.geometry.dispose();
    if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => material.dispose());
  });
  state.frontTexture.dispose();
  state.backTexture.dispose();
  state.renderer.dispose();
  state.renderer.forceContextLoss?.();
  state.renderer.domElement.remove();
  state.fallback?.classList.remove('three-card-fallback-hidden');
  host.classList.remove('three-card-active', 'three-card-sizing-pending');
  instances.delete(host);
}
