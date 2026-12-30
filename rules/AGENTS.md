# Web3D Studio Design & Animation Standards

When transforming or building 3D websites while Web3D Studio is enabled:

- **Procedural studio lighting first**: Use `PMREMGenerator` + `RoomEnvironment` and a 3-point key/fill/rim rig with `ACESFilmicToneMapping` instead of relying on external HDRI URLs that can fail to load.
- **60fps GPU-composited motion**: Clamp `devicePixelRatio` with `Math.min(window.devicePixelRatio || 1, 2)`. Animate `transform` and `opacity` on DOM elements, never layout properties (`top`, `left`, `width`, `height`).
- **Damped, weighted physics**: Smooth pointer parallax and camera orbits with exponential damping (`lerp` ~0.04–0.06) so motion feels physical, never twitchy.
- **Accessibility & cleanup**: Always honor `prefers-reduced-motion: reduce` and return a cleanup function that cancels `requestAnimationFrame`, removes listeners, and disposes Three.js renderers/PMREM targets.
