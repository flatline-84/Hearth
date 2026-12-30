import { describe, it, expect, vi } from 'vitest';
import { memoize } from '../../src/utils/memoization';

describe('memoize', () => {
  it('computes each set of arguments once', () => {
    const fn = vi.fn((text: string, separator?: string) => text + separator);
    const cached = memoize(fn, 10);
    expect([cached('a', '_'), cached('a', '_'), cached('a', '-')]).toEqual(['a_', 'a_', 'a-']);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('keeps null, undefined and their names apart', () => {
    // getGlobalEntitiesExceptUndisclosed: null is "no device_class", undefined is "all of them"
    const cached = memoize((value: string | null | undefined) => [value], 10);
    expect([cached(null), cached(undefined), cached('null'), cached('undefined')])
      .toEqual([[null], [undefined], ['null'], ['undefined']]);
  });

  it('drops the oldest result when full', () => {
    const fn = vi.fn((value: string) => value);
    const cached = memoize(fn, 2);
    ['a', 'b', 'c', 'c', 'a'].forEach(value => cached(value));
    expect(fn).toHaveBeenCalledTimes(4);
  });
});
