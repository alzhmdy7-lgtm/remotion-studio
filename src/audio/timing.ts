export type WordTiming = {
  text: string;
  start: number;
  end: number;
};

/** Validates supplied word-level timestamps in seconds without inventing narration. */
export const validateWordTimings = (items: readonly WordTiming[]): string[] => {
  const errors: string[] = [];
  let previousStart = -Infinity;
  items.forEach((item,index) => {
    if (!item.text.trim()) errors.push(`Word ${index + 1}: text is empty`);
    if (!Number.isFinite(item.start) || !Number.isFinite(item.end)) errors.push(`Word ${index + 1}: timestamps must be finite`);
    if (item.start < 0 || item.end <= item.start) errors.push(`Word ${index + 1}: expected 0 <= start < end`);
    if (item.start < previousStart) errors.push(`Word ${index + 1}: start time is out of order`);
    previousStart = item.start;
  });
  return errors;
};

export const activeWordAt = (timeSeconds: number, items: readonly WordTiming[]): number =>
  items.findIndex((item) => timeSeconds >= item.start && timeSeconds < item.end);
