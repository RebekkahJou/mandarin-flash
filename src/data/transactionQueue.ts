/**
 * Runs transactions one at a time. expo-sqlite shares one connection, so a transaction started
 * while another is still open fails ("cannot start a transaction within a transaction"); two
 * screens saving at once (e.g. filling a new profile's lists while Get started opens) would
 * otherwise collide. A transaction must not start another inside its task, or it waits forever.
 */
export function createTransactionQueue(
  runTransaction: (task: () => Promise<void>) => Promise<void>,
) {
  let lastTransaction: Promise<void> = Promise.resolve();
  return function queuedTransaction(task: () => Promise<void>): Promise<void> {
    const run = lastTransaction.then(() => runTransaction(task));
    // A failed transaction is reported to its caller and doesn't stop the ones after it.
    lastTransaction = run.catch(() => undefined);
    return run;
  };
}
