/**
 * Memoize a function of plain arguments (strings, numbers, booleans, null, undefined).
 *
 * Building the key and looking it up costs a few hundred nanoseconds, so this only pays off for
 * real work: a function that reads a field or splits a string is faster without it. For an object
 * argument use memoizeWeak.
 *
 * @param fn - The function to memoize
 * @param maxSize - How many results to keep; the oldest one is dropped first
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function memoize<A extends any[], R>(
  fn: (...args: A) => R,
  maxSize: number
): (...args: A) => R {
  const cache = new Map<string, R>();

  return (...args: A): R => {
    // The type is part of the key: null and undefined mean different things to some callers.
    const key = args.map(arg => `${typeof arg}:${arg}`).join("|");
    if (cache.has(key)) return cache.get(key)!;

    const result = fn(...args);
    cache.set(key, result);
    if (cache.size > maxSize) cache.delete(cache.keys().next().value!);
    return result;
  };
}

/**
 * Memoize a function of a single object, by identity. Entries go away with their object.
 *
 * @param fn - The function to memoize
 */
export function memoizeWeak<A extends object, R>(fn: (arg: A) => R): (arg: A) => R {
  const cache = new WeakMap<A, R>();

  return (arg: A): R => {
    if (cache.has(arg)) return cache.get(arg)!;

    const result = fn(arg);
    cache.set(arg, result);
    return result;
  };
}
