// Designer-grade 3D Design Systems, Lighting Rigs, Shaders, and Motion Curves

export const DESIGN_PRESETS = {
  "obsidian-glass": {
    name: "Obsidian Glass",
    inspiration: "Apple Pro / Linear / Stripe Dark Luxury",
    palette: {
      background: "#050507",
      surface: "rgba(255, 255, 255, 0.04)",
      primary: "#e2e8f0",
      accent: "#6366f1",
      secondaryAccent: "#22d3ee",
      rimLight: "#818cf8"
    },
    material: {
      type: "MeshPhysicalMaterial",
      color: "#0f172a",
      metalness: 0.15,
      roughness: 0.08,
      transmission: 0.85,
      ior: 1.52,
      thickness: 1.4,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 2.2
    },
    lighting: {
      ambientIntensity: 0.3,
      keyLight: { color: "#ffffff", intensity: 2.8, position: [5, 6, 4] },
      fillLight: { color: "#6366f1", intensity: 1.6, position: [-5, 2, 3] },
      rimLight: { color: "#22d3ee", intensity: 2.4, position: [0, -4, -5] }
    },
    motion: {
      lenisDuration: 1.25,
      lenisEasing: "(t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))",
      cameraDamping: 0.045,
      pointerParallax: 0.45,
      cssEase: "cubic-bezier(0.16, 1, 0.3, 1)"
    },
    postProcessing: {
      bloomStrength: 0.35,
      bloomRadius: 0.65,
      bloomThreshold: 0.82
    }
  },
  "iridescent-studio": {
    name: "Iridescent Studio",
    inspiration: "Lusion / Active Theory / Holographic Editorial",
    palette: {
      background: "#09080f",
      surface: "rgba(255, 255, 255, 0.06)",
      primary: "#f8fafc",
      accent: "#f472b6",
      secondaryAccent: "#38bdf8",
      rimLight: "#a855f7"
    },
    material: {
      type: "MeshPhysicalMaterial",
      color: "#1e1b4b",
      metalness: 0.35,
      roughness: 0.12,
      iridescence: 1.0,
      iridescenceIOR: 1.8,
      iridescenceThicknessRange: [120, 680],
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 2.6
    },
    lighting: {
      ambientIntensity: 0.4,
      keyLight: { color: "#fdf4ff", intensity: 2.5, position: [4, 5, 5] },
      fillLight: { color: "#f472b6", intensity: 2.0, position: [-5, -2, 3] },
      rimLight: { color: "#38bdf8", intensity: 2.6, position: [2, 4, -5] }
    },
    motion: {
      lenisDuration: 1.35,
      lenisEasing: "(t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))",
      cameraDamping: 0.038,
      pointerParallax: 0.6,
      cssEase: "cubic-bezier(0.22, 1, 0.36, 1)"
    },
    postProcessing: {
      bloomStrength: 0.52,
      bloomRadius: 0.75,
      bloomThreshold: 0.75
    }
  },
  "editorial-kinetic": {
    name: "Editorial Kinetic",
    inspiration: "Swiss Brutalism / Architectural Studio",
    palette: {
      background: "#f4f3ef",
      surface: "rgba(15, 15, 15, 0.04)",
      primary: "#111111",
      accent: "#ff3b00",
      secondaryAccent: "#18181b",
      rimLight: "#ff6b35"
    },
    material: {
      type: "MeshPhysicalMaterial",
      color: "#18181b",
      metalness: 0.88,
      roughness: 0.22,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.8
    },
    lighting: {
      ambientIntensity: 0.75,
      keyLight: { color: "#fff7ed", intensity: 3.0, position: [6, 7, 5] },
      fillLight: { color: "#ff3b00", intensity: 1.2, position: [-4, 1, 4] },
      rimLight: { color: "#ffffff", intensity: 2.0, position: [0, 5, -5] }
    },
    motion: {
      lenisDuration: 1.1,
      lenisEasing: "(t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))",
      cameraDamping: 0.06,
      pointerParallax: 0.35,
      cssEase: "cubic-bezier(0.19, 1, 0.22, 1)"
    },
    postProcessing: {
      bloomStrength: 0.18,
      bloomRadius: 0.4,
      bloomThreshold: 0.9
    }
  },
  "cyber-neon": {
    name: "Cyber Neon",
    inspiration: "Futuristic Product Launch / Spatial UI",
    palette: {
      background: "#020617",
      surface: "rgba(15, 23, 42, 0.65)",
      primary: "#f1f5f9",
      accent: "#00f5d4",
      secondaryAccent: "#7b2cbf",
      rimLight: "#00bbf9"
    },
    material: {
      type: "MeshPhysicalMaterial",
      color: "#0f172a",
      metalness: 0.92,
      roughness: 0.14,
      emissive: "#00f5d4",
      emissiveIntensity: 0.12,
      clearcoat: 1.0,
      envMapIntensity: 2.4
    },
    lighting: {
      ambientIntensity: 0.25,
      keyLight: { color: "#00f5d4", intensity: 2.6, position: [4, 5, 4] },
      fillLight: { color: "#7b2cbf", intensity: 2.2, position: [-5, -1, 3] },
      rimLight: { color: "#00bbf9", intensity: 2.8, position: [0, 4, -5] }
    },
    motion: {
      lenisDuration: 1.15,
      lenisEasing: "(t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))",
      cameraDamping: 0.05,
      pointerParallax: 0.55,
      cssEase: "cubic-bezier(0.16, 1, 0.3, 1)"
    },
    postProcessing: {
      bloomStrength: 0.65,
      bloomRadius: 0.8,
      bloomThreshold: 0.7
    }
  }
};

export const GEOMETRY_RECIPES = {
  "liquid-glass-blob": {
    label: "Liquid Glass Morphing Sphere",
    description: "High-subdivision icosahedron displaced by 3D simplex noise with refractive glass material and Fresnel rim.",
    geometryCode: "new THREE.IcosahedronGeometry(1.45, 48)"
  },
  "morphing-torus": {
    label: "Sculptural Torus Knot",
    description: "Precision-machined torus knot with studio reflections and scroll-driven rotation.",
    geometryCode: "new THREE.TorusKnotGeometry(1.05, 0.34, 220, 48, 2, 3)"
  },
  "floating-crystal-lattice": {
    label: "Floating Crystal Lattice",
    description: "Cluster of orbiting faceted polyhedra with staggered spring float and pointer attraction.",
    geometryCode: "new THREE.OctahedronGeometry(0.45, 0)"
  },
  "particle-constellation": {
    label: "GPU Particle Constellation",
    description: "3,500 GPU-animated particles with curl-noise drift and interactive cursor repulsion.",
    geometryCode: "new THREE.BufferGeometry()"
  }
};

export const NOISE_GLSL = `
// 3D Simplex-like trigonometric organic displacement for 60fps vertex shaders
vec3 organicDisplace(vec3 pos, float time, float amp, float freq) {
  float n1 = sin(pos.x * freq + time) * cos(pos.y * freq + time * 0.8) * sin(pos.z * freq + time * 0.6);
  float n2 = cos(pos.y * freq * 1.7 - time * 1.1) * sin(pos.z * freq * 1.3 + time * 0.9);
  return pos + normalize(pos) * (n1 * 0.65 + n2 * 0.35) * amp;
}
`;
