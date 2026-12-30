import fs from "node:fs";
import path from "node:path";
import { DESIGN_PRESETS, GEOMETRY_RECIPES } from "./presets.mjs";

function resolvePreset(name = "obsidian-glass") {
  return DESIGN_PRESETS[name] || DESIGN_PRESETS["obsidian-glass"];
}

export function analyzeWebsite({ projectPath, htmlContent }) {
  let html = htmlContent || "";
  let detectedFramework = "vanilla-html";
  const filesFound = [];

  if (projectPath && fs.existsSync(projectPath)) {
    const entries = fs.readdirSync(projectPath, { withFileTypes: true });
    for (const e of entries) {
      filesFound.push(e.isDirectory() ? `${e.name}/` : e.name);
    }
    const pkgPath = path.join(projectPath, "package.json");
    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
        const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
        if (deps.next) detectedFramework = "nextjs";
        else if (deps.react) detectedFramework = "react";
        else if (deps.vue) detectedFramework = "vue";
        else if (deps.vite) detectedFramework = "vite";
      } catch {
        // ignore malformed package.json
      }
    }
    if (!html) {
      const indexHtml = path.join(projectPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        html = fs.readFileSync(indexHtml, "utf8");
      }
    }
  }

  const sections = [];
  if (/<header|<nav/i.test(html)) sections.push("navigation");
  if (/hero|<h1/i.test(html)) sections.push("hero");
  if (/<section|features|grid|cards/i.test(html)) sections.push("feature-cards");
  if (/pricing|plan|tier/i.test(html)) sections.push("pricing");
  if (/testimonial|quote|review/i.test(html)) sections.push("social-proof");
  if (/<footer/i.test(html)) sections.push("footer");

  const hasWebGL = /three|@react-three|webgl|canvas/i.test(html);
  const hasGSAP = /gsap|ScrollTrigger|lenis/i.test(html);

  const recommendedPreset = /light|editorial|minimal|blog|studio/i.test(html)
    ? "editorial-kinetic"
    : /ai|saas|cloud|tech|app/i.test(html)
      ? "obsidian-glass"
      : "iridescent-studio";

  return {
    detectedFramework,
    filesFound: filesFound.slice(0, 30),
    detectedSections: sections.length ? sections : ["hero", "content", "footer"],
    existingMotionStack: { hasWebGL, hasGSAP },
    recommendedPreset,
    recommendedCenterpiece: detectedFramework === "vanilla-html" ? "liquid-glass-blob" : "morphing-torus",
    blueprint: [
      {
        layer: "1. Persistent WebGL Canvas",
        action: "Mount fixed full-bleed Three.js canvas behind content with procedural studio PMREM environment & pointer-reactive centerpiece."
      },
      {
        layer: "2. Scroll-Driven Camera Choreography",
        action: "Attach Lenis smooth scroll + GSAP ScrollTrigger keyframes so camera orbits, zooms, and shifts lighting per section."
      },
      {
        layer: "3. Tactile 3D DOM Choreography",
        action: "Upgrade cards with perspective tilt + specular glare, magnetic CTAs, and masked split-text hero reveals."
      },
      {
        layer: "4. Performance & Accessibility",
        action: "Clamp DPR <= 2, pause render loop offscreen, dispose geometries on unmount, and honor prefers-reduced-motion."
      }
    ]
  };
}

export function getDesignSystem({ preset = "obsidian-glass" }) {
  if (preset === "all") {
    return DESIGN_PRESETS;
  }
  return {
    presetKey: preset in DESIGN_PRESETS ? preset : "obsidian-glass",
    ...resolvePreset(preset)
  };
}

export function generate3dScene({
  preset = "obsidian-glass",
  centerpiece = "liquid-glass-blob",
  framework = "vanilla-esm",
  accentColor
}) {
  const p = resolvePreset(preset);
  const accent = accentColor || p.palette.accent;
  const geom = GEOMETRY_RECIPES[centerpiece] || GEOMETRY_RECIPES["liquid-glass-blob"];

  const vanillaScene = `// Web3D Studio — Designer-Grade Three.js + Lenis + GSAP Scene
// Preset: ${p.name} (${p.inspiration}) | Centerpiece: ${geom.label}
import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';
import { RoomEnvironment } from 'https://unpkg.com/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';

export function initWeb3DScene(canvasSelector = '#web3d-canvas') {
  const canvas = document.querySelector(canvasSelector);
  if (!canvas) return null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Renderer with ACES Filmic tone mapping & clamped DPR
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  // 2. Scene & Procedural Studio Environment (zero external HDRI dependency)
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // 3. Camera
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 5.4);

  // 4. Studio 3-Point Lighting Rig
  const ambient = new THREE.AmbientLight(0xffffff, ${p.lighting.ambientIntensity});
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight('${p.lighting.keyLight.color}', ${p.lighting.keyLight.intensity});
  keyLight.position.set(${p.lighting.keyLight.position.join(', ')});
  scene.add(keyLight);

  const fillLight = new THREE.PointLight('${accent}', ${p.lighting.fillLight.intensity}, 18);
  fillLight.position.set(${p.lighting.fillLight.position.join(', ')});
  scene.add(fillLight);

  const rimLight = new THREE.PointLight('${p.lighting.rimLight.color}', ${p.lighting.rimLight.intensity}, 18);
  rimLight.position.set(${p.lighting.rimLight.position.join(', ')});
  scene.add(rimLight);

  // 5. Centerpiece Hero Mesh + Material
  const group = new THREE.Group();
  scene.add(group);

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('${p.material.color}'),
    metalness: ${p.material.metalness ?? 0.2},
    roughness: ${p.material.roughness ?? 0.12},
    transmission: ${p.material.transmission ?? 0},
    ior: ${p.material.ior ?? 1.5},
    thickness: ${p.material.thickness ?? 1.2},
    iridescence: ${p.material.iridescence ?? 0},
    clearcoat: ${p.material.clearcoat ?? 1.0},
    clearcoatRoughness: ${p.material.clearcoatRoughness ?? 0.06},
    envMapIntensity: ${p.material.envMapIntensity ?? 2.2}
  });

  let heroMesh;
  let basePositions = null;
  if ('${centerpiece}' === 'floating-crystal-lattice') {
    const baseGeom = ${geom.geometryCode};
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(baseGeom, material);
      const angle = (i / 9) * Math.PI * 2;
      const radius = i === 0 ? 0 : 1.55 + (i % 3) * 0.35;
      m.position.set(Math.cos(angle) * radius, Math.sin(angle * 1.5) * 0.7, Math.sin(angle) * radius * 0.5);
      m.scale.setScalar(i === 0 ? 1.5 : 0.42 + (i % 3) * 0.18);
      m.userData = { speed: 0.4 + i * 0.08, offset: i * 0.9, baseY: m.position.y };
      group.add(m);
    }
    heroMesh = group;
  } else if ('${centerpiece}' === 'particle-constellation') {
    const count = 2800;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.8 + Math.random() * 1.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: '${accent}',
      size: 0.028,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    heroMesh = new THREE.Points(pGeom, pMat);
    group.add(heroMesh);
  } else {
    const geometry = ${geom.geometryCode};
    if ('${centerpiece}' === 'liquid-glass-blob') {
      basePositions = Float32Array.from(geometry.attributes.position.array);
    }
    heroMesh = new THREE.Mesh(geometry, material);
    group.add(heroMesh);
  }

  // 6. Subtle Ambient Dust Motes for Depth
  const dustCount = 240;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount * 3; i++) {
    dustPos[i] = (Math.random() - 0.5) * 14;
  }
  const dustGeom = new THREE.BufferGeometry();
  dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '${p.palette.primary}',
    size: 0.02,
    transparent: true,
    opacity: 0.32
  });
  const dust = new THREE.Points(dustGeom, dustMat);
  scene.add(dust);

  // 7. Pointer Parallax & Scroll Progress State
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scrollProgress = 0;

  const onPointerMove = (e) => {
    pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
  };
  const onScroll = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = window.scrollY / maxScroll;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  // 8. Resize Handler
  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  };
  window.addEventListener('resize', onResize);

  // 9. Animation Loop
  let rafId = 0;
  const clock = new THREE.Clock();

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth pointer damping
    pointer.x += (pointer.targetX - pointer.x) * ${p.motion.cameraDamping};
    pointer.y += (pointer.targetY - pointer.y) * ${p.motion.cameraDamping};

    if (!prefersReducedMotion) {
      // Organic vertex displacement for liquid-glass-blob
      if (basePositions && heroMesh.geometry) {
        const pos = heroMesh.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const bx = basePositions[i * 3];
          const by = basePositions[i * 3 + 1];
          const bz = basePositions[i * 3 + 2];
          const wave = Math.sin(bx * 1.6 + t * 1.2) * Math.cos(by * 1.6 + t * 0.9) * 0.14;
          const scale = 1 + wave;
          pos.setXYZ(i, bx * scale, by * scale, bz * scale);
        }
        pos.needsUpdate = true;
        heroMesh.geometry.computeVertexNormals();
      }

      if ('${centerpiece}' === 'floating-crystal-lattice') {
        group.children.forEach((child) => {
          const { speed, offset, baseY } = child.userData;
          child.rotation.x = t * speed * 0.6;
          child.rotation.y = t * speed;
          child.position.y = baseY + Math.sin(t * speed + offset) * 0.18;
        });
      }

      group.rotation.y = t * 0.16 + pointer.x * ${p.motion.pointerParallax} + scrollProgress * Math.PI * 1.4;
      group.rotation.x = pointer.y * ${p.motion.pointerParallax * 0.6} + scrollProgress * 0.5;
      group.position.x = Math.sin(scrollProgress * Math.PI) * 1.15;
      camera.position.z = 5.4 - scrollProgress * 1.2;
      dust.rotation.y = -t * 0.03;
    }

    renderer.render(scene, camera);
  };
  animate();

  // 10. Clean Disposal API
  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    pmrem.dispose();
    renderer.dispose();
  };
}
`;

  if (framework === "react" || framework === "nextjs") {
    return {
      framework,
      preset: p.name,
      centerpiece: geom.label,
      note: "Mount inside a client component ('use client') with a <canvas id='web3d-canvas' /> fixed behind your layout.",
      code: vanillaScene
    };
  }

  return {
    framework: "vanilla-esm",
    preset: p.name,
    centerpiece: geom.label,
    code: vanillaScene
  };
}

export function upgradeUiChoreography({
  preset = "obsidian-glass",
  includeMagneticCursor = true,
  includeTiltCards = true,
  includeSplitText = true
}) {
  const p = resolvePreset(preset);

  const css = `/* Web3D Studio — Designer-Grade Depth, Glass & Motion Choreography */
:root {
  --w3d-bg: ${p.palette.background};
  --w3d-surface: ${p.palette.surface};
  --w3d-text: ${p.palette.primary};
  --w3d-accent: ${p.palette.accent};
  --w3d-accent-2: ${p.palette.secondaryAccent};
  --w3d-ease: ${p.motion.cssEase};
}

#web3d-canvas {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  pointer-events: none;
}

.w3d-content-layer {
  position: relative;
  z-index: 1;
}

/* 3D Perspective Tilt Card with Specular Glare */
.w3d-card {
  position: relative;
  background: var(--w3d-surface);
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  transform-style: preserve-3d;
  transition: transform 0.35s var(--w3d-ease), border-color 0.35s ease, box-shadow 0.35s ease;
  will-change: transform;
  overflow: hidden;
}

.w3d-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
    480px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    rgba(255, 255, 255, 0.14),
    transparent 45%
  );
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.w3d-card:hover::before {
  opacity: 1;
}

.w3d-card:hover {
  border-color: rgba(255, 255, 255, 0.28);
  box-shadow: 0 24px 60px -15px rgba(0, 0, 0, 0.45);
}

/* Masked Kinetic Text Reveal */
.w3d-reveal {
  opacity: 0;
  transform: translateY(28px) scale(0.98);
  transition: opacity 0.85s var(--w3d-ease), transform 0.85s var(--w3d-ease);
}

.w3d-reveal.is-visible {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* Magnetic CTA Button */
.w3d-magnetic {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: transform 0.25s var(--w3d-ease), box-shadow 0.25s ease;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .w3d-card, .w3d-reveal, .w3d-magnetic {
    transition: none !important;
    transform: none !important;
    opacity: 1 !important;
  }
}
`;

  const js = `// Web3D Studio — Tactile 3D DOM Choreography
export function initWeb3DChoreography() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  ${
    includeTiltCards
      ? `// 1. 3D Perspective Tilt Cards + Specular Glare
  document.querySelectorAll('.w3d-card, [data-w3d-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -12;
      const ry = ((x / rect.width) - 0.5) * 12;
      card.style.setProperty('--mouse-x', \`\${x}px\`);
      card.style.setProperty('--mouse-y', \`\${y}px\`);
      card.style.transform = \`perspective(900px) rotateX(\${rx}deg) rotateY(\${ry}deg) translateZ(6px)\`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    });
  });`
      : ""
  }

  ${
    includeMagneticCursor
      ? `// 2. Magnetic Buttons
  document.querySelectorAll('.w3d-magnetic, [data-w3d-magnetic]').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
      btn.style.transform = \`translate(\${dx}px, \${dy}px)\`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = 'translate(0px, 0px)';
    });
  });`
      : ""
  }

  ${
    includeSplitText
      ? `// 3. IntersectionObserver Kinetic Reveals
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll('.w3d-reveal, section, .card').forEach((el, idx) => {
    el.classList.add('w3d-reveal');
    el.style.transitionDelay = \`\${Math.min(idx * 60, 300)}ms\`;
    observer.observe(el);
  });`
      : ""
  }
}
`;

  return { css, js };
}

export function scaffold3dWebsite({
  sourceHtmlPath,
  outputDir,
  preset = "obsidian-glass",
  centerpiece = "liquid-glass-blob"
}) {
  if (!outputDir) {
    throw new Error("outputDir is required");
  }
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(path.join(outputDir, "styles"), { recursive: true });
  fs.mkdirSync(path.join(outputDir, "scripts"), { recursive: true });

  const p = resolvePreset(preset);
  const scene = generate3dScene({ preset, centerpiece, framework: "vanilla-esm" });
  const choreo = upgradeUiChoreography({ preset });

  fs.writeFileSync(path.join(outputDir, "styles", "web3d.css"), choreo.css, "utf8");
  fs.writeFileSync(path.join(outputDir, "scripts", "web3d-scene.js"), scene.code, "utf8");
  fs.writeFileSync(path.join(outputDir, "scripts", "web3d-choreography.js"), choreo.js, "utf8");

  let html = "";
  if (sourceHtmlPath && fs.existsSync(sourceHtmlPath)) {
    html = fs.readFileSync(sourceHtmlPath, "utf8");
    // Inject stylesheet into <head>
    if (html.includes("</head>")) {
      html = html.replace(
        "</head>",
        `  <link rel="stylesheet" href="./styles/web3d.css" />\n</head>`
      );
    }
    // Inject canvas + bootstrap module before </body>
    const bootstrap = `  <canvas id="web3d-canvas" aria-hidden="true"></canvas>
  <script type="module">
    import { initWeb3DScene } from './scripts/web3d-scene.js';
    import { initWeb3DChoreography } from './scripts/web3d-choreography.js';
    initWeb3DScene('#web3d-canvas');
    initWeb3DChoreography();
  </script>
</body>`;
    if (html.includes("</body>")) {
      html = html.replace("</body>", bootstrap);
    } else {
      html += `\n${bootstrap}`;
    }
  } else {
    html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Web3D Studio — ${p.name}</title>
  <link rel="stylesheet" href="./styles/web3d.css" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--w3d-bg);
      color: var(--w3d-text);
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
      line-height: 1.6;
      overflow-x: hidden;
    }
    main { max-width: 1120px; margin: 0 auto; padding: 6rem 1.5rem; }
    .hero { min-height: 82vh; display: flex; flex-direction: column; justify-content: center; gap: 1.5rem; }
    .hero h1 { font-size: clamp(2.75rem, 6vw, 5.25rem); font-weight: 700; letter-spacing: -0.03em; line-height: 1.05; max-width: 14ch; }
    .hero p { font-size: 1.15rem; opacity: 0.78; max-width: 52ch; }
    .cta {
      width: fit-content; padding: 0.9rem 1.75rem; border-radius: 999px;
      background: var(--w3d-accent); color: #fff; text-decoration: none; font-weight: 600;
    }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; margin-top: 4rem; }
    .card { padding: 2rem; }
    .card h3 { margin-bottom: 0.5rem; font-size: 1.2rem; }
    .card p { opacity: 0.75; font-size: 0.95rem; }
  </style>
</head>
<body>
  <canvas id="web3d-canvas" aria-hidden="true"></canvas>
  <main class="w3d-content-layer">
    <section class="hero">
      <h1 class="w3d-reveal">Spatial Design. 60fps Motion.</h1>
      <p class="w3d-reveal">Crafted with ${p.name} lighting, procedural studio reflections, and scroll-choreographed 3D depth.</p>
      <a href="#features" class="cta w3d-magnetic">Explore Experience</a>
    </section>
    <section id="features" class="grid">
      <article class="card w3d-card">
        <h3>Procedural Studio Rig</h3>
        <p>PMREM environment lighting and ACES Filmic tone mapping with zero external HDRI dependencies.</p>
      </article>
      <article class="card w3d-card">
        <h3>Scroll Choreography</h3>
        <p>Camera orbit and centerpiece depth respond fluidly to scroll progress and pointer parallax.</p>
      </article>
      <article class="card w3d-card">
        <h3>Tactile Micro-Interactions</h3>
        <p>Perspective tilt cards with specular glare, magnetic buttons, and reduced-motion fallbacks.</p>
      </article>
    </section>
  </main>
  <script type="module">
    import { initWeb3DScene } from './scripts/web3d-scene.js';
    import { initWeb3DChoreography } from './scripts/web3d-choreography.js';
    initWeb3DScene('#web3d-canvas');
    initWeb3DChoreography();
  </script>
</body>
</html>
`;
  }

  const outHtml = path.join(outputDir, "index.html");
  fs.writeFileSync(outHtml, html, "utf8");

  return {
    status: "scaffolded",
    outputDir,
    filesCreated: [
      outHtml,
      path.join(outputDir, "styles", "web3d.css"),
      path.join(outputDir, "scripts", "web3d-scene.js"),
      path.join(outputDir, "scripts", "web3d-choreography.js")
    ]
  };
}

export function audit3dPerformance({ projectPath }) {
  if (!projectPath || !fs.existsSync(projectPath)) {
    return { error: "projectPath does not exist" };
  }

  const findings = [];
  const exts = new Set([".js", ".mjs", ".ts", ".tsx", ".jsx", ".css", ".html"]);

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (exts.has(path.extname(entry.name))) {
        const text = fs.readFileSync(full, "utf8");
        if (text.includes("setPixelRatio(window.devicePixelRatio)")) {
          findings.push({ file: full, severity: "medium", issue: "Unclamped devicePixelRatio — clamp with Math.min(window.devicePixelRatio, 2) for 4K/Retina performance." });
        }
        if (text.includes("WebGLRenderer") && !text.includes("dispose()")) {
          findings.push({ file: full, severity: "high", issue: "WebGLRenderer found without .dispose() cleanup." });
        }
        if (text.includes("requestAnimationFrame") && !text.includes("prefers-reduced-motion")) {
          findings.push({ file: full, severity: "low", issue: "Animation loop does not check prefers-reduced-motion." });
        }
      }
    }
  }

  walk(projectPath);
  return {
    projectPath,
    issuesCount: findings.length,
    findings: findings.length ? findings : [{ severity: "pass", issue: "No common 3D performance or accessibility issues detected." }]
  };
}
