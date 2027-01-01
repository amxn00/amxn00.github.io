const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const ENV_CDN = 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/environments/RoomEnvironment.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

async function loadThree() {
  const [THREE, envMod] = await Promise.all([import(THREE_CDN), import(ENV_CDN)]);
  return { THREE, RoomEnvironment: envMod.RoomEnvironment };
}

/**
 * Software-projected 3D Canvas2D fallback for Hero Kinetic Core
 * Used automatically if WebGL or CDN is unavailable.
 */
function startHero2DFallback(canvas, stageEl) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Golden-ratio icosahedron vertices & edges
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  const edges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const d = Math.hypot(
        rawVerts[i][0] - rawVerts[j][0],
        rawVerts[i][1] - rawVerts[j][1],
        rawVerts[i][2] - rawVerts[j][2]
      );
      if (d < 1.15) edges.push([i, j]);
    }
  }

  const stars = Array.from({ length: 140 }, () => ({
    x: (Math.random() - 0.5) * 3.6,
    y: (Math.random() - 0.5) * 3.6,
    z: (Math.random() - 0.5) * 3.6,
    s: 0.7 + Math.random() * 1.6,
  }));

  const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
  stageEl.addEventListener('pointermove', (e) => {
    if (reducedMotion.matches) return;
    const r = stageEl.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 1.3;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 1.1;
  });
  stageEl.addEventListener('pointerleave', () => {
    pointer.tx = 0;
    pointer.ty = 0;
  });

  let w = 0;
  let h = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = stageEl.clientWidth || 320;
    h = stageEl.clientHeight || 320;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const project = ([x, y, z], rx, ry, scale) => {
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    const dist = 4.2 / (4.2 - z2);
    return {
      x: w * 0.5 + x1 * scale * dist,
      y: h * 0.5 + y2 * scale * dist,
      z: z2,
      s: dist,
    };
  };

  let visible = true;
  let raf = 0;
  const start = performance.now();

  const draw = (now) => {
    raf = 0;
    if (!visible) return;
    const t = reducedMotion.matches ? 0 : (now - start) * 0.001;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    ctx.clearRect(0, 0, w, h);
    const scale = Math.min(w, h) * 0.29;
    const rx = Math.sin(t * 0.45) * 0.35 + pointer.y;
    const ry = t * 0.42 + pointer.x;

    // Ambient core glow
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, scale * 1.6);
    grad.addColorStop(0, 'rgba(245, 158, 86, 0.24)');
    grad.addColorStop(0.55, 'rgba(94, 234, 212, 0.08)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 3D Starfield
    stars.forEach((st) => {
      const p = project([st.x, st.y, st.z], rx * 0.3, ry * 0.35, scale);
      ctx.globalAlpha = Math.max(0.12, Math.min(0.85, (p.z + 1.8) * 0.28));
      ctx.fillStyle = '#f4f1ea';
      ctx.beginPath();
      ctx.arc(p.x, p.y, st.s * p.s * 0.85, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gyroscopic 3D orbital rings
    [
      { r: 1.42, tiltX: 0.9, tiltZ: t * 0.4, color: 'rgba(245, 158, 86, 0.55)' },
      { r: 1.65, tiltX: -0.7, tiltZ: -t * 0.32, color: 'rgba(94, 234, 212, 0.45)' },
    ].forEach((ring) => {
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const px = Math.cos(a) * ring.r;
        const py = Math.sin(a) * ring.r * Math.cos(ring.tiltX);
        const pz = Math.sin(a) * ring.r * Math.sin(ring.tiltX);
        const p = project([px, py, pz], rx * 0.6, ry * 0.7 + ring.tiltZ, scale);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    });

    // Geodesic wireframe edges
    const projected = rawVerts.map((v) => project(v, rx, ry, scale));
    edges.forEach(([a, b]) => {
      const p1 = projected[a];
      const p2 = projected[b];
      const depth = (p1.z + p2.z) * 0.5;
      ctx.globalAlpha = Math.max(0.22, Math.min(0.95, (depth + 1.2) * 0.45));
      ctx.strokeStyle = depth > 0 ? '#f59e56' : '#5eead4';
      ctx.lineWidth = depth > 0 ? 1.7 : 1.0;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    });

    // Vertices
    projected.forEach((p) => {
      ctx.globalAlpha = Math.max(0.3, Math.min(1, (p.z + 1.3) * 0.5));
      ctx.fillStyle = '#f4f1ea';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.8 * p.s, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (!reducedMotion.matches) {
      raf = requestAnimationFrame(draw);
    }
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(draw);
    else if (!visible && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  observer.observe(stageEl);
  raf = requestAnimationFrame(draw);
}

/**
 * Software-projected 3D Canvas2D fallback for Odyssey Tunnel
 */
function startOdyssey2DFallback(wrap, stage, canvas, setBeat, progressFromScroll) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
    w = stage.clientWidth || 320;
    h = stage.clientHeight || 320;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const draw = () => {
    const p = progressFromScroll();
    setBeat(p);
    ctx.clearRect(0, 0, w, h);

    const cx = w > 820 ? w * 0.72 : w * 0.5;
    const cy = w > 820 ? h * 0.5 : h * 0.32;
    const baseR = Math.min(w, h) * 0.22;

    // Perspective tunnel hoops
    for (let i = 0; i < 6; i++) {
      const z = ((i / 6 + p * 1.8) % 1);
      const r = baseR * (0.4 + z * 2.1);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(245, 158, 86, 0.24)' : 'rgba(94, 234, 212, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 1 - z * 0.75;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.72, p * 0.8 + i * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Central morphing 3D-style sculpture
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#f59e56';
    ctx.lineWidth = 1.6;
    const rings = 5;
    for (let k = 0; k < rings; k++) {
      const rot = p * Math.PI * 3 + (k * Math.PI) / rings;
      ctx.beginPath();
      ctx.ellipse(cx, cy, baseR * 0.75, baseR * (0.28 + 0.45 * Math.abs(Math.sin(rot))), rot, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  draw();
  window.addEventListener('scroll', draw, { passive: true });
}

/**
 * Interactive 3D Kinetic AI Core for the Hero stage.
 */
export async function initHero3D(canvas, stageEl) {
  if (!canvas || !stageEl) return;

  try {
    const { THREE, RoomEnvironment } = await loadThree();

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: window.innerWidth > 640,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    camera.position.set(0, 0, 7.2);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new RoomEnvironment();
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    env.dispose();
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xffb470, 2.4);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x5eead4, 24, 20);
    rimLight.position.set(-4, -3, 3);
    scene.add(rimLight);

    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const innerGeo = new THREE.IcosahedronGeometry(1.18, 2);
    const innerMat = new THREE.MeshPhysicalMaterial({
      color: 0x161a26,
      metalness: 0.85,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      iridescence: 0.85,
      iridescenceIOR: 1.35,
      envMapIntensity: 1.5,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    const cageGeo = new THREE.IcosahedronGeometry(1.52, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xf59e56,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    coreGroup.add(cageMesh);

    const ringMatAmber = new THREE.MeshStandardMaterial({
      color: 0xf59e56,
      metalness: 0.92,
      roughness: 0.2,
      emissive: 0xf59e56,
      emissiveIntensity: 0.22,
    });
    const ringMatCyan = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      metalness: 0.9,
      roughness: 0.22,
      emissive: 0x5eead4,
      emissiveIntensity: 0.18,
    });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.022, 16, 120), ringMatAmber);
    ring1.rotation.set(0.65, 0.25, 0);
    coreGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.016, 16, 120), ringMatCyan);
    ring2.rotation.set(-0.5, 0.9, 0.3);
    coreGroup.add(ring2);

    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.012, 12, 100), ringMatAmber);
    ring3.rotation.set(1.2, -0.4, 0.6);
    coreGroup.add(ring3);

    const particleCount = window.innerWidth < 640 ? 420 : 900;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.6 + Math.random() * 4.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ptsMat = new THREE.PointsMaterial({
      color: 0xf4f1ea,
      size: 0.028,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(ptsGeo, ptsMat);
    scene.add(particles);

    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    stageEl.addEventListener('pointermove', (e) => {
      if (reducedMotion.matches) return;
      const rect = stageEl.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 1.4;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 1.1;
    });
    stageEl.addEventListener('pointerleave', () => {
      pointer.tx = 0;
      pointer.ty = 0;
    });

    function resize() {
      const w = stageEl.clientWidth || 320;
      const h = stageEl.clientHeight || 320;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let visible = true;
    let raf = 0;
    const clock = new THREE.Clock();

    function renderFrame() {
      raf = 0;
      if (!visible) return;
      const t = clock.getElapsedTime();

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      if (!reducedMotion.matches) {
        coreGroup.rotation.y = t * 0.22 + pointer.x;
        coreGroup.rotation.x = Math.sin(t * 0.35) * 0.14 + pointer.y;
        cageMesh.rotation.y = -t * 0.18;
        ring1.rotation.z = t * 0.32;
        ring2.rotation.x = -0.5 + t * 0.24;
        ring3.rotation.y = -0.4 - t * 0.28;
        particles.rotation.y = t * 0.04 + pointer.x * 0.2;
      }

      renderer.render(scene, camera);
      if (!reducedMotion.matches) {
        raf = requestAnimationFrame(renderFrame);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        renderFrame();
      } else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    observer.observe(stageEl);
    renderFrame();
  } catch (err) {
    console.warn('Hero 3D WebGL unavailable, using 3D-projected Canvas2D fallback:', err);
    startHero2DFallback(canvas, stageEl);
  }
}

/**
 * Scroll-driven 3D Project Odyssey tunnel.
 */
export async function initOdyssey3D(wrap) {
  if (!wrap) return;
  const stage = wrap.querySelector('.odyssey__stage');
  const canvas = wrap.querySelector('.odyssey__canvas');
  const beats = [...wrap.querySelectorAll('.odyssey__beat')];
  const currentEl = wrap.querySelector('.odyssey__current');
  const barEl = wrap.querySelector('.odyssey__progress i');

  const count = beats.length;
  const progressFromScroll = () => {
    const r = wrap.getBoundingClientRect();
    return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight)));
  };

  const setBeat = (p) => {
    const idx = Math.min(count - 1, Math.floor(p * count));
    beats.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    if (currentEl) currentEl.textContent = String(idx + 1).padStart(2, '0');
    if (barEl) barEl.style.width = `${((idx + 1) / count) * 100}%`;
  };

  setBeat(progressFromScroll());

  try {
    const { THREE, RoomEnvironment } = await loadThree();

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: window.innerWidth > 650,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06070b);
    scene.fog = new THREE.FogExp2(0x06070b, 0.024);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 8;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new RoomEnvironment();
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    env.dispose();
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0xd9d2c6, 0x151822, 1.25));
    const spot = new THREE.SpotLight(0xf59e56, 175, 55, Math.PI / 5, 0.55, 1.4);
    spot.position.set(-4, 7, 7);
    spot.target.position.set(0, 0, -14);
    scene.add(spot, spot.target);

    const cyanRim = new THREE.PointLight(0x5eead4, 48, 35);
    cyanRim.position.set(5, -3, -18);
    scene.add(cyanRim);

    const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e56, metalness: 0.9, roughness: 0.2, envMapIntensity: 1.35 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xd4d8e2, metalness: 0.94, roughness: 0.16, envMapIntensity: 1.45 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x262c3d, metalness: 0.85, roughness: 0.28, envMapIntensity: 1.2 });

    const kinds = ['ledger', 'lens', 'focus', 'systems'];
    const rigs = [];
    const portals = [];

    kinds.forEach((kind, i) => {
      const group = new THREE.Group();
      const xOffset = window.innerWidth > 820 ? 1.55 : 0;
      group.position.set(xOffset, window.innerWidth > 820 ? 0 : 0.65, -2 - i * 8);
      const shell = new THREE.Group();
      group.add(shell);

      let geo;
      if (kind === 'ledger') {
        geo = new THREE.BoxGeometry(2.05, 2.7, 0.34, 4, 4, 1);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 0.38), amberMat);
        spine.position.x = -0.98;
        shell.add(spine);
      } else if (kind === 'lens') {
        geo = new THREE.TorusGeometry(1.05, 0.24, 24, 96);
        const inner = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 12, 80), amberMat);
        inner.position.z = 0.08;
        shell.add(inner);
      } else if (kind === 'focus') {
        geo = new THREE.TorusKnotGeometry(0.88, 0.25, 150, 24, 2, 3);
        const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.032, 8, 96), amberMat);
        orbit.rotation.x = 0.7;
        shell.add(orbit);
      } else {
        geo = new THREE.OctahedronGeometry(1.4, 1);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.032, 8, 96), amberMat);
        ring.rotation.y = 0.8;
        shell.add(ring);
      }

      const mat = i === 1 ? silverMat : i === 2 ? slateMat : amberMat;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.z = 0.16;
      shell.add(mesh);

      const wire = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: 0x5eead4, wireframe: true, transparent: true, opacity: 0.08 })
      );
      wire.scale.setScalar(1.02);
      shell.add(wire);

      rigs.push(group);
      scene.add(group);
    });

    for (let i = 0; i < 5; i++) {
      const hoop = new THREE.Mesh(
        new THREE.TorusGeometry(3.6, 0.018, 8, 120),
        new THREE.MeshBasicMaterial({ color: 0xf59e56, transparent: true, opacity: 0.2 })
      );
      hoop.position.set(0, 0, -4 - i * 8);
      hoop.scale.y = 0.72;
      scene.add(hoop);
      portals.push(hoop);
    }

    const dustPositions = [];
    for (let i = 0; i < 950; i++) {
      dustPositions.push((Math.random() - 0.5) * 15, (Math.random() - 0.5) * 9, -Math.random() * 42);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dustPositions, 3));
    scene.add(
      new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({ color: 0x989ab0, size: 0.02, transparent: true, opacity: 0.55 })
      )
    );

    function resize() {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
      renderer.setSize(stage.clientWidth, stage.clientHeight, false);
      camera.aspect = stage.clientWidth / stage.clientHeight;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let visible = false;
    let raf = 0;
    let last = 0;
    let progress = 0;
    let fresh = true;

    function frame(now) {
      raf = 0;
      if (!visible) return;
      const target = progressFromScroll();
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      if (reducedMotion.matches) {
        progress = Math.round(target * (count - 1)) / (count - 1);
      } else if (fresh) {
        progress = target;
      } else {
        progress += (target - progress) * (1 - Math.exp(-5.2 * dt));
      }

      fresh = false;
      setBeat(progress);

      const travel = progress * 32;
      camera.position.set(Math.sin(progress * Math.PI * 2) * 0.16, Math.sin(progress * 4) * 0.12, 8 - travel);
      camera.lookAt(Math.sin(progress * Math.PI * 2) * 0.12, 0, camera.position.z - 4.5);

      rigs.forEach((o, i) => {
        const focus = 1 - Math.min(1, Math.abs(travel - i * 8) / 5);
        o.rotation.x = 0.12 + progress * 0.4 + i * 0.31;
        o.rotation.y = progress * 0.55 + i * 0.5;
        o.scale.setScalar(0.86 + focus * 0.2);
      });

      portals.forEach((p, i) => {
        p.rotation.z = progress * 0.18 + i * 0.12;
        p.material.opacity = 0.14 + 0.16 * (0.5 + 0.5 * Math.sin(progress * 5 + i));
      });

      renderer.render(scene, camera);
      if (!reducedMotion.matches) {
        raf = requestAnimationFrame(frame);
      }
    }

    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        fresh = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    watcher.observe(wrap);

    window.addEventListener(
      'scroll',
      () => {
        if (reducedMotion.matches) setBeat(progressFromScroll());
      },
      { passive: true }
    );
  } catch (err) {
    console.warn('Odyssey 3D WebGL unavailable, using 3D-projected Canvas2D fallback:', err);
    startOdyssey2DFallback(wrap, stage, canvas, setBeat, progressFromScroll);
  }
}
