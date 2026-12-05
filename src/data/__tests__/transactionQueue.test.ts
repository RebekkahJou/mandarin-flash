import { createTransactionQueue } from '../transactionQueue';

function deferred() {
  let resolve: () => void = () => undefined;
  const promise = new Promise<void>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

describe('createTransactionQueue', () => {
  it('starts a transaction only after the one before it ends', async () => {
    const events: string[] = [];
    const queue = createTransactionQueue(async (task) => {
      events.push('begin');
      await task();
      events.push('commit');
    });
    const firstCanFinish = deferred();
    const first = queue(() => firstCanFinish.promise);
    const second = queue(async () => undefined);
    await Promise.resolve();
    expect(events).toEqual(['begin']);
    firstCanFinish.resolve();
    await Promise.all([first, second]);
    expect(events).toEqual(['begin', 'commit', 'begin', 'commit']);
  });

  it('reports a failed transaction and still runs the next one', async () => {
    const queue = createTransactionQueue((task) => task());
    const failing = queue(async () => {
      throw new Error('constraint failed');
    });
    const next = queue(async () => undefined);
    await expect(failing).rejects.toThrow('constraint failed');
    await expect(next).resolves.toBeUndefined();
  });
});
