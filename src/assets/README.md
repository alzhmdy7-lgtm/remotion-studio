# Assets

Place source files under `public/` and declare them in the root `assets.manifest.json`.

Use `publicAsset('images/example.webp')` to resolve a safe relative path with Remotion's `staticFile()`. Keep paths relative to `public/`; do not construct absolute machine-specific paths or commit secrets.

The manifest validator checks that required files exist and are non-empty. It does not inspect image dimensions, font licensing, media codecs, or visual quality; those still require review.
