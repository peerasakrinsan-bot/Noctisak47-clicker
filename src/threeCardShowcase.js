// Lazy, isolated Three.js card presentation. The game remains fully usable without WebGL.
const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const CARD_FIT_MARGIN = 1.08;
const INSPECTION_CARD_WIDTH = '47.3%';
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
  if (!host || !src || !host.isConnected || reducedMotion()) return false;
  disposeThreeCard(host);
  const generation = (generations.get(host) || 0) + 1;
  generations.set(host, generation);
  if (!host.style.position || host.style.position === 'static') host.style.position = 'relative';

  const fallback = host.querySelector('img') || host.parentElement?.querySelector('img') || null;
  let THREE;
  try {
    if (!('WebGLRenderingContext' in window)) return false;
    THREE = await loadThree();
  } catch (error) {
    console.warn('[ThreeCard] Three.js unavailable; keeping CSS card.', error);
    return false;
  }
  if (!host.isConnected || generations.get(host) !== generation) return false;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (error) {
    console.warn('[ThreeCard] WebGL initialization failed; keeping CSS card.', error);
    return false;
  }

  const canvas = renderer.domElement;
  canvas.className = 'three-card-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible;z-index:4;pointer-events:none;';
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
    return false;
  }
  if (!host.isConnected || generations.get(host) !== generation) {
    frontTexture.dispose(); backTexture.dispose(); renderer.dispose(); canvas.remove();
    return false;
  }

  // Scan alpha to exclude only transparent padding. Opaque white card borders
  // remain because this checks alpha, not color or brightness.
  const image = frontTexture.image;
  const naturalWidth = Number(image?.naturalWidth || image?.videoWidth || image?.width) || 2;
  const naturalHeight = Number(image?.naturalHeight || image?.videoHeight || image?.height) || 3;
  let contentBounds = { x:0, y:0, width:naturalWidth, height:naturalHeight, scanned:false };
  try {
    const scanCanvas = document.createElement('canvas');
    scanCanvas.width = naturalWidth;
    scanCanvas.height = naturalHeight;
    const context = scanCanvas.getContext('2d', { willReadFrequently:true });
    if (!context) throw new Error('2D canvas context unavailable');
    context.drawImage(image, 0, 0, naturalWidth, naturalHeight);
    const pixels = context.getImageData(0, 0, naturalWidth, naturalHeight).data;
    let left=naturalWidth, top=naturalHeight, right=-1, bottom=-1;
    for (let y=0; y<naturalHeight; y++) for (let x=0; x<naturalWidth; x++) {
      if (pixels[(y*naturalWidth+x)*4+3] > 0) {
        left=Math.min(left,x); top=Math.min(top,y); right=Math.max(right,x); bottom=Math.max(bottom,y);
      }
    }
    if (right>=left && bottom>=top) {
      contentBounds={x:left,y:top,width:right-left+1,height:bottom-top+1,scanned:true};
      frontTexture.repeat.set(contentBounds.width/naturalWidth,contentBounds.height/naturalHeight);
      frontTexture.offset.set(contentBounds.x/naturalWidth,1-(contentBounds.y+contentBounds.height)/naturalHeight);
    }
    scanCanvas.width=0; scanCanvas.height=0;
  } catch (error) {
    console.warn('[ThreeCard] Alpha scan unavailable (likely CORS); using full image bounds.', error);
    frontTexture.repeat.set(1,1);
    frontTexture.offset.set(0,0);
  }
  const imageWidth=contentBounds.width, imageHeight=contentBounds.height;
  const cardHeight=3.5;
  const cardWidth=cardHeight*(imageWidth/imageHeight);
  const geometry=new THREE.PlaneGeometry(cardWidth,cardHeight,1,1);

  if (host.id==='cardDetailFrame') {
    host.style.setProperty('width', INSPECTION_CARD_WIDTH, 'important');
    host.style.setProperty('max-width', '320px', 'important');
    host.style.setProperty('min-width', '0', 'important');
    host.style.setProperty('aspect-ratio', imageWidth + ' / ' + imageHeight, 'important');
    host.style.setProperty('height', 'auto', 'important');
    host.style.setProperty('max-height', 'none', 'important');
    host.style.setProperty('min-height', '0', 'important');
    host.style.setProperty('margin', '0 auto', 'important');
    host.style.setProperty('flex', '0 0 auto', 'important');
    host.style.boxSizing = 'border-box';
    host.dataset.alphaBounds=contentBounds.scanned
      ? [contentBounds.x,contentBounds.y,contentBounds.width,contentBounds.height].join(',')
      : 'full-image';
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

  const foil = new THREE.Mesh(new THREE.PlaneGeometry(cardWidth * 1.004, cardHeight * 1.004), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: rarity === 'mythic' ? new THREE.Color('#b77aff') : rarity === 'elite' ? new THREE.Color('#ffcb68') : new THREE.Color('#5bdcff') } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying vec2 vUv; uniform float uTime; uniform vec3 uColor; void main(){float sweep=pow(max(0.0,1.0-abs(vUv.x-(fract(uTime*0.16)*1.5-0.25))*3.2),3.0);float bands=0.5+0.5*sin((vUv.x+vUv.y+uTime*0.08)*18.0);float alpha=(0.035+sweep*0.17)*bands;gl_FragColor=vec4(uColor,alpha);}'
  }));
  foil.position.z = 0.018;
  group.add(foil);

  const state = { renderer, scene, camera, group, geometry, frontTexture, backTexture, materials: [front.material, back.material, foil.material], foil, raf: 0, observer: null, resize: null, pointer: null, pointerLeave: null, visible: true, start: performance.now(), host, fallback, cardWidth, cardHeight };
  instances.set(host, state);

  const resize = () => {
    if (!host.isConnected) return;
    const parentWidth = host.parentElement?.getBoundingClientRect().width || host.getBoundingClientRect().width;
    if (host.id === 'cardDetailFrame' && parentWidth > 0) {
      const targetWidth = Math.min(parentWidth * 0.473, 352);
      // Set an explicit height as well as aspect-ratio: older grid/flex rules
      // otherwise leave this absolute-canvas host at the former tall-stage size.
      host.style.setProperty('width', targetWidth + 'px', 'important');
      host.style.setProperty('height', (targetWidth * cardHeight / cardWidth) + 'px', 'important');
    }
    const rect = host.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const aspect = width / height;
    renderer.setSize(width, height, false);
    camera.aspect = aspect;

    // Fit the card's projected bounds at the maximum interactive tilt.
    // This preserves a large card without using its diagonal on both axes.
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const maxTiltX = 0.22;
    const maxTiltY = 0.30;
    const fitHalfHeight = Math.abs(Math.cos(maxTiltX)) * cardHeight * 0.5 +
      Math.abs(Math.sin(maxTiltX)) * cardWidth * 0.5;
    const fitHalfWidth = Math.abs(Math.cos(maxTiltY)) * cardWidth * 0.5 +
      Math.abs(Math.sin(maxTiltY)) * cardHeight * 0.5;
    const verticalDistance = fitHalfHeight / half;
    const horizontalDistance = fitHalfWidth / (half * camera.aspect);
    // The inspection host is already sized to the target card footprint.
    // Use the measured viewport fit, then apply a calibrated fill factor so
    // the rendered plane occupies ~90% of that host instead of appearing
    // as a small card floating inside an oversized empty frame.
    const fitDistance = Math.max(verticalDistance, horizontalDistance) * CARD_FIT_MARGIN;
    camera.position.z = fitDistance * 0.70;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  state.resize = resize;
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  state.observer = ro;
  resize();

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
    if (!instances.has(host) || !state.visible || document.hidden) return;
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
    else if (instances.has(host)) state.raf = requestAnimationFrame(tick);
  };
  state.visibility = visibility;
  document.addEventListener('visibilitychange', visibility);
  state.raf = requestAnimationFrame(tick);
  if (fallback) fallback.classList.add('three-card-fallback-hidden');
  host.classList.add('three-card-active');
  host.classList.remove('three-card-pending');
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
  host.classList.remove('three-card-active');
  instances.delete(host);
}
