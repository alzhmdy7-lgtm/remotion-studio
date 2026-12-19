if (process.env.FINAL_RENDER_APPROVED !== 'true') {
  console.error('Set FINAL_RENDER_APPROVED=true only after explicit user approval.');
  process.exit(2);
}
console.log('Explicit user approval confirmed. Final render may proceed.');
