/** Run persistence writes one at a time so an earlier save cannot finish last. */
export function createSaveSequencer<T>(save: (value: T) => Promise<void>): (value: T) => Promise<void> {
  let chain: Promise<void> = Promise.resolve();
  return (value: T) => {
    const run = () => save(value);
    const job = chain.then(run, run);
    chain = job.then(
      () => undefined,
      () => undefined,
    );
    return job;
  };
}
