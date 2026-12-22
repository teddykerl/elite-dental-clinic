/* Elite Dental Clinic: the hero molar.
   A glossy molar modelled from metaballs (three.js MarchingCubes), standing on a glowing blue ring on a deep blue
   stage, with a twinkling sparkle on the crown. app.js writes window.toothScroll (0..1) while the hero scrolls away. */
import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('tooth');
const reduce = /[?&]static\b/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;

function fallback() { canvas.classList.add('is-fallback'); document.documentElement.classList.add('tooth-ready'); }

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { fallback(); }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  camera.position.set(0, 0, 7);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), .04).texture;

  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-3, 4, 5); scene.add(key);
  const rimL = new THREE.DirectionalLight(0x6aa8ff, 2.2); rimL.position.set(-4, 1, -3); scene.add(rimL);
  const rimR = new THREE.DirectionalLight(0x6aa8ff, 2.2); rimR.position.set(4, 1, -3); scene.add(rimR);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x0a1a50, .5));

  // ---------- the molar ----------
  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xf8f9fc, roughness: .2, metalness: 0, clearcoat: 1, clearcoatRoughness: .06,
    sheen: .6, sheenRoughness: .45, sheenColor: new THREE.Color(0xcfe0ff), envMapIntensity: 1.25
  });
  const RES = matchMedia('(max-width: 760px)').matches ? 64 : 84;
  const mc = new MarchingCubes(RES, enamel, false, false, 400000);
  mc.isolation = 80;
  const SUB = 36;
  const ball = (x, y, z, r, sign = 1) => mc.addBall(x, y, z, sign * r * r * (mc.isolation + SUB), SUB);
  const chain = (pts, steps) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        ball(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t);
      }
    }
    const l = pts[pts.length - 1]; ball(l[0], l[1], l[2], l[3]);
  };
  mc.reset();
  // crown: a broad body with four rounded lobes and cusps, a soft central groove
  ball(.5, .63, .5, .16);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ball(.5 + dx * .088, .655, .5 + dz * .072, .12);
    ball(.5 + dx * .1, .75, .5 + dz * .082, .074);
  }
  ball(.5, .795, .5, .07, -1);
  ball(.5, .785, .44, .045, -1); ball(.5, .785, .56, .045, -1);
  // neck
  ball(.5, .52, .5, .118); ball(.45, .52, .49, .1); ball(.55, .52, .49, .1);
  // three roots: two buccal, one palatal, tapering and slightly splayed
  chain([[.43, .5, .45, .088], [.4, .38, .44, .07], [.37, .27, .445, .055], [.355, .19, .45, .041], [.35, .13, .455, .026]], 5);
  chain([[.57, .5, .45, .088], [.6, .38, .44, .07], [.63, .27, .445, .055], [.645, .19, .45, .041], [.65, .13, .455, .026]], 5);
  chain([[.5, .48, .57, .08], [.5, .37, .605, .062], [.5, .28, .625, .05], [.5, .2, .635, .038], [.5, .15, .64, .026]], 5);
  mc.update();
  mc.position.y = .06;

  const tooth = new THREE.Group();
  tooth.add(mc);
  // ---------- glowing blue ring under the tooth ----------
  const tex = draw => { const c = document.createElement('canvas'); c.width = c.height = 512; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const ringTex = tex(x => { const g = x.createRadialGradient(256, 256, 150, 256, 256, 256);
    g.addColorStop(0, 'rgba(60,140,255,0)'); g.addColorStop(.62, 'rgba(70,160,255,0)'); g.addColorStop(.8, 'rgba(120,195,255,.95)'); g.addColorStop(.86, 'rgba(70,150,255,.45)'); g.addColorStop(1, 'rgba(30,90,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512); });
  const poolTex = tex(x => { const g = x.createRadialGradient(256, 256, 0, 256, 256, 256); g.addColorStop(0, 'rgba(90,160,255,.4)'); g.addColorStop(.5, 'rgba(40,110,255,.12)'); g.addColorStop(1, 'rgba(0,40,160,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); });
  const starTex = tex(x => { const g = x.createRadialGradient(256, 256, 0, 256, 256, 120); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(200,230,255,.55)'); g.addColorStop(1, 'rgba(120,180,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(256, 256, 120, 0, 7); x.fill(); x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(255,255,255,.95)';
    for (const [w, h, a] of [[5, 240, 0], [240, 5, 0], [3, 110, Math.PI / 4], [3, 110, -Math.PI / 4]]) { x.beginPath(); x.ellipse(256, 256, w, h, a, 0, 7); x.fill(); } });
  const add = map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const floor = new THREE.Group();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.25), add(ringTex));
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), add(poolTex));
  const core = new THREE.Mesh(new THREE.TorusGeometry(.85, .006, 8, 180), new THREE.MeshBasicMaterial({ color: 0xbfe2ff, transparent: true, opacity: 0 }));
  glow.rotation.x = pool.rotation.x = -Math.PI / 2; core.rotation.x = Math.PI / 2;
  floor.add(pool, glow, core); floor.position.y = -.7; floor.rotation.x = .24;
  // sparkle on the crown
  const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  star.position.set(.36, .66, .45);
  const star2 = star.clone(); star2.material = star.material.clone(); star2.position.set(-.5, .15, .5);

  const rig = new THREE.Group();
  rig.add(tooth, floor, star, star2);
  scene.add(rig);

  // ---------- layout ----------
  let phone = false, base = { x: 0, y: 0, s: 1 };
  // The tooth is fitted into the space the headline leaves free, measured on every resize,
  // so the copy and the molar never overlap at any screen size.
  const copyEl = document.querySelector('.hero__copy'), navEl = document.querySelector('.nav');
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), vw = vh * camera.aspect;
    const u = vw / w;                                   // world units per CSS pixel
    // layout boxes without animation transforms (offset* ignores GSAP's moves while the hero scrolls)
    const cRight = copyEl.offsetLeft + copyEl.offsetWidth, cTop = copyEl.offsetTop;
    const TW = 2.4, TH = 2.25;                         // tooth + ring footprint at scale 1 (world units)
    phone = w < 1080;
    if (!phone) {
      const left = cRight + 40, right = w - 32;
      const top = 150, bottom = h - 90;                 // clear of the facts row and the address pill
      const s = Math.max(.45, Math.min(1.1, (right - left) * u / TW, (bottom - top) * u / TH));
      base = { x: ((left + right) / 2 / w - .5) * vw, y: (.5 - (top + bottom) / 2 / h) * vh, s };
    } else {
      const top = (navEl ? navEl.offsetTop + navEl.offsetHeight : 70) + 16, bottom = cTop - 18;
      const avail = Math.max(60, bottom - top);
      const s = Math.max(.3, Math.min(1, w * .86 * u / TW, avail * u / TH));
      base = { x: 0, y: (.5 - (top + avail / 2) / h) * vh, s };
    }
    if (reduce && window.toothRender) window.toothRender();   // no animation loop: redraw after layout changes
  }
  resize(); addEventListener('resize', resize);
  if (document.fonts) document.fonts.ready.then(resize);
  addEventListener('load', resize);

  // pointer tilt
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!reduce) addEventListener('pointermove', e => { tilt.tx = (e.clientX / innerWidth - .5); tilt.ty = (e.clientY / innerHeight - .5); }, { passive: true });

  // entrance
  const born = performance.now();
  let running = true;
  new IntersectionObserver(([en]) => { running = en.isIntersecting; if (running) loop(); }, { threshold: 0 }).observe(canvas);

  const clock = new THREE.Clock();
  let raf = 0;
  function frame() {
    const t = clock.getElapsedTime();
    const intro = reduce ? 1 : Math.min(1, (performance.now() - born) / 1800);
    const ease = 1 - Math.pow(1 - intro, 4);
    const p = Math.max(0, Math.min(1, window.toothScroll || 0));
    tilt.x += (tilt.tx - tilt.x) * .05; tilt.y += (tilt.ty - tilt.y) * .05;

    const s = base.s * (.72 + .28 * ease) * (1 + p * .55);
    rig.position.set(base.x * (1 - p * .9), base.y + (reduce ? 0 : Math.sin(t * .9) * .05) - (1 - ease) * .35 + p * .25, 0);
    rig.scale.setScalar(s);
    tooth.rotation.y = (reduce ? .5 : t * .28) + tilt.x * .5;
    tooth.rotation.x = .08 + tilt.y * .25 + p * .35;
    tooth.rotation.z = -.06;
    // the ring opens and fades as the hero scrolls away; the sparkle twinkles
    const ra = ease * (1 - p * .8);
    floor.scale.setScalar(1 + p * .35);
    floor.rotation.x = .24 + tilt.y * .08;
    glow.material.opacity = ra; pool.material.opacity = ra * .9; core.material.opacity = ra * .85;
    const tw = reduce ? .8 : .55 + .45 * Math.pow(Math.sin(t * 1.6), 2);
    star.material.opacity = ra * tw; star.scale.setScalar(.62 * (.8 + .4 * tw)); star.material.rotation = reduce ? 0 : t * .25;
    const tw2 = reduce ? .6 : .4 + .6 * Math.pow(Math.sin(t * 1.1 + 1.7), 2);
    star2.material.opacity = ra * tw2 * .8; star2.scale.setScalar(.3 * (.8 + .4 * tw2));
    renderer.render(scene, camera);
  }
  function loop() {
    cancelAnimationFrame(raf);
    const step = () => { frame(); if (running && !reduce) raf = requestAnimationFrame(step); };
    step();
  }
  window.toothRender = frame;   // lets app.js redraw on scroll when motion is reduced
  loop();
  document.documentElement.classList.add('tooth-ready');
}
