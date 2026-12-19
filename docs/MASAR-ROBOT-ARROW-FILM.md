# Masar Robot Arrow Film — implementation contract

- Composition: `MasarRobotArrowFilm`
- Main scene: `src/masar/MasarRobotArrowFilm.tsx`
- 3D stage: `src/masar/MasarRobot3DStage.tsx`
- Original robot implementation: `src/masar/MasarRobot3D.source.js`
- Original logo and transparent assets: `public/masar/`
- Format: 1080×1920, 30fps, 420 frames (14 seconds).

## Required visual logic

1. The cursor is one continuous, symmetric arch/arrow silhouette: a sharp apex, two complete legs, and a transparent triangular centre. No notch, square cap, detached segment, or extra shape is permitted.
2. The logo is shown with an arch-shaped alpha slot cut from the exact same master silhouette. The cursor occupies that slot; it must not read as a separate cursor floating over an already-complete logo.
3. During the S hand-off, the cursor is cut away by an animated alpha mask while the original logo pixels are restored through the matching slot. This is a real mask transition, not a white stroke painted over the logo.
4. During the exit, the mask motion reverses: the slot opens, the cursor is revealed from that same position, and its complete two-leg silhouette is restored as it launches.
5. The robot appears only once. It must not return during the exit.
6. The first and last frames must agree in cursor position, silhouette, scale, background transform, and robot/logo visibility so the 12-second composition can loop without a visible jump.

## Validation gate

Code inspection and typechecking are allowed before approval. Do not render preview frames, contact sheets, or the final MP4 unless the user explicitly asks to resume visual rendering. The final MP4 requires separate explicit approval.
