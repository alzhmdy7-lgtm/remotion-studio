# Source module index

- `../assets/asset-path.ts`: safe `public/` asset resolution through Remotion.
- `../audio/CaptionTrack.tsx`: timed word captions with active-word highlighting.
- `../components/Layer.tsx`: positioned visual layer primitive.
- `../components/SvgGeometry.tsx`: frame-driven SVG geometry primitives.
- `../components/SceneTimeline.tsx`: mounts scene components at absolute frame positions.
- `../utils/math.ts`: clamp, interpolation and range mapping.
- `../effects/SceneTransition.tsx`: frame-driven fade and directional scene entrance/exit.
- `../effects/ParticleField.tsx`: deterministic SVG particle field.
- `../effects/StrokeReveal.tsx`: frame-driven SVG stroke reveal.
- `../effects/MaskReveal.tsx`: directional animated mask reveal.
- `../effects/LightSweep.tsx`: restrained specular sweep overlay.
- `../animations/keyframes.ts`: validated scalar keyframe sampling.
- `../effects/opacity.ts`: frame-based opacity envelopes.
- `../scenes/timeline.ts`: sequential scene timing with explicit transition overlaps.
- `../animations/spring.ts`: frame-based Remotion spring progress.
- `../animations/timing.ts`: clamped frame ranges and seconds/frame conversion.
- `../camera/camera.ts`: deterministic camera transforms and keyframe interpolation.
- `../camera/CameraRig.tsx`: camera transform with optional bounded handheld shake.
- `../components/CameraPath.tsx`: deterministic camera movement sampled from ordered keyframes.
- `../camera/handheld-shake.ts`: seeded shake for short motivated events.
- `../effects/transitions.ts`: frame-based entrance/exit envelopes.
- `../effects/svg.tsx`: reusable SVG path and canvas primitives.
- `../typography/ArabicText.tsx`: RTL-safe wrapper; provide the project's licensed font.
- `../audio/timing.ts`: validation and lookup for user-supplied word timestamps.
- `../utils/asset-validation.ts`: validates a declared asset manifest.

All animation output must be derived from Remotion frame values. Avoid CSS transitions, timers, random values, and browser-only animation APIs.
