import { getStartedRequest } from '../getStartedRequest';

describe('getStartedRequest', () => {
  it('is taken once, by the requested profile only', () => {
    getStartedRequest.request(7);
    expect(getStartedRequest.take(3)).toBe(false);
    expect(getStartedRequest.take(7)).toBe(true);
    expect(getStartedRequest.take(7)).toBe(false);
  });

  it('has nothing to take without a request', () => {
    expect(getStartedRequest.take(null)).toBe(false);
  });
});
