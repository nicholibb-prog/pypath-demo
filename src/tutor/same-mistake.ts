/**
 * Same mistake, counted by a normalized signature the host stores. A new
 * signature starts again at 1 so three different bugs are not called "the same".
 */
export function nextSameMistakeCount(
  previous: { signature: string; count: number } | null,
  signature: string,
): { signature: string; count: number } {
  if (previous && previous.signature === signature) {
    return { signature, count: previous.count + 1 };
  }
  return { signature, count: 1 };
}
