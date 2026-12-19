# SKILLS.md — Remotion Studio Core Production Standards

## 1. Mandatory preview-first workflow
- Inspect the repository, assets, runtime, dependencies, and render configuration before changing anything.
- Build the composition and run lightweight validation first.
- Render about 20 real preview frames sampled across the entire video, including scene changes and transitions.
- Produce a contact sheet and share the actual preview frames for review.
- Never start a full/final render until the user has reviewed the previews and explicitly approved them.
- After any material visual change, regenerate previews and obtain approval again.
- Silence or implied consent is never approval.

## 2. Remotion engineering
- Use official Remotion APIs and documented patterns.
- Check Node.js and package compatibility before installing or upgrading dependencies.
- Pin dependencies and keep installs reproducible; never copy `node_modules` between machines.
- Organize compositions, scenes, reusable components, assets, and render utilities separately.
- Use deterministic frame-based animation. Derive time from `useCurrentFrame()` and the composition FPS.
- Use `interpolate`, `spring`, and easing intentionally; clamp extrapolation where needed.
- Validate all images, fonts, video, and audio assets. Do not ship broken or placeholder assets.
- Verify dimensions, FPS, duration, codec, and output path before rendering.

## 3. Motion design
- Give every movement a clear purpose, readable start/end states, and intentional timing.
- Combine position, scale, rotation, opacity, masks, paths, depth, and camera movement where appropriate.
- Avoid repetitive loops, static-looking scenes, arbitrary bouncing, and identical easing everywhere.
- Use anticipation, action, and settle phases. Use overshoot only when it serves the motion.
- Maintain spatial continuity and consistent screen direction across scenes.
- Transitions should connect scenes, not merely conceal cuts.

## 4. Camera and depth
- Camera movement needs a motivated target and coherent path.
- Use parallax and depth separation only when they improve dimensionality.
- Handheld shake must be subtle, bounded, coherent, and motivated; never use random jitter as decoration.
- Avoid abrupt scale jumps, unwanted cropping, horizon drift, and uncomfortable motion.
- Keep logos and important text within safe areas.

## 5. Drawing and visual effects
- Prefer clean, precise SVG/vector geometry for designed shapes and icons.
- Maintain consistent stroke widths, joins, caps, alignment, and optical balance.
- Inspect curves, tangencies, overlaps, and negative space.
- Use masks, mattes, clipping, lighting, blur, and highlights with restraint.
- Keep optical illusions legible and geometrically controlled.
- Align eyes, facial features, and mechanical parts carefully when drawing characters or robots.

## 6. Typography and Arabic RTL
- Preserve supplied Arabic wording exactly.
- Support RTL layout and correct Arabic shaping; use fonts with complete Arabic glyph coverage.
- Check punctuation, mixed Arabic/Latin text, numerals, and line wrapping in rendered frames.
- Prevent isolated letters, broken shaping, accidental mirroring, and collisions.
- Animate text with readable timing and clear hierarchy.

## 7. Audio and synchronization
- Do not invent voiceover or manage narration unless requested.
- Align captions and motion to supplied timing data, including word-level timestamps when available.
- Check audio start/end, synchronization, clipping, and fades.
- If audio will be added later, keep the visual timeline and caption timing easy to align.
- Do not add music or narration unless requested.

## 8. Quality assurance
- Inspect frames from the beginning, middle, end, and every important transition.
- Check continuity, asset loading, text readability, crop safety, and frame consistency.
- Use FFprobe to verify output metadata after an approved render.
- Confirm the output exists and is playable before claiming success.
- Fix quality-affecting warnings and errors before delivery.

## 9. GitHub Actions and cost control
- Prefer a preview workflow that renders selected frames and a contact sheet only.
- Gate the final render behind explicit user approval; make it manual rather than automatic.
- Avoid expensive full renders during exploratory changes.
- Preserve preview logs and artifacts for review.
- Do not claim that creating a new repository or account automatically resets GitHub Actions quotas or billing.

## 10. Delivery
- State what changed, what was tested, and any known limitations.
- Deliver actual preview artifacts before any final render.
- Keep the project reproducible with clear scripts and README instructions.
