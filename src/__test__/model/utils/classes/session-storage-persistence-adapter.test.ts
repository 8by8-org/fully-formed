import { describe, test, expect, afterEach, vi } from 'vitest';
import { SessionStoragePersistenceAdapter } from '../../../../model';

describe('SessionStoragePersistenceAdapter', () => {
  const originalWindow = window;

  afterEach(() => {
    window = originalWindow;
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  describe('when window is defined', () => {
    test('get() returns the value stored in session storage.', () => {
      sessionStorage.setItem('key', 'value');
      const adapter = new SessionStoragePersistenceAdapter();
      expect(adapter.get('key')).toBe('value');
    });

    test('get() returns null if nothing is stored under the key.', () => {
      const adapter = new SessionStoragePersistenceAdapter();
      expect(adapter.get('key')).toBeNull();
    });

    test('set() stores the value in session storage.', () => {
      const adapter = new SessionStoragePersistenceAdapter();
      adapter.set('key', 'value');
      expect(sessionStorage.getItem('key')).toBe('value');
    });

    test('remove() removes the value from session storage.', () => {
      sessionStorage.setItem('key', 'value');
      const adapter = new SessionStoragePersistenceAdapter();
      adapter.remove('key');
      expect(sessionStorage.getItem('key')).toBeNull();
    });

    test('keys() returns the keys in session storage.', () => {
      sessionStorage.setItem('a', '1');
      sessionStorage.setItem('b', '2');
      const adapter = new SessionStoragePersistenceAdapter();
      expect(adapter.keys().sort()).toEqual(['a', 'b']);
    });
  });

  describe('when window is undefined', () => {
    /*
      The prototype of sessionStorage must be spied on to check whether or not
      its methods were called because of the way the storage APIs are
      implemented in jsdom.
    */
    test('get() returns null without accessing session storage.', () => {
      const spy = vi.spyOn(Object.getPrototypeOf(sessionStorage), 'getItem');
      const adapter = new SessionStoragePersistenceAdapter();
      window = undefined as any;

      expect(adapter.get('key')).toBeNull();
      expect(spy).not.toHaveBeenCalled();
    });

    test('set() does nothing and does not access session storage.', () => {
      const spy = vi.spyOn(Object.getPrototypeOf(sessionStorage), 'setItem');
      const adapter = new SessionStoragePersistenceAdapter();
      window = undefined as any;

      expect(() => adapter.set('key', 'value')).not.toThrow();
      expect(spy).not.toHaveBeenCalled();
    });

    test('remove() does nothing and does not access session storage.', () => {
      const spy = vi.spyOn(Object.getPrototypeOf(sessionStorage), 'removeItem');
      const adapter = new SessionStoragePersistenceAdapter();
      window = undefined as any;

      expect(() => adapter.remove('key')).not.toThrow();
      expect(spy).not.toHaveBeenCalled();
    });

    test('keys() returns an empty array.', () => {
      sessionStorage.setItem('key', 'value');
      const adapter = new SessionStoragePersistenceAdapter();
      window = undefined as any;

      expect(adapter.keys()).toEqual([]);
    });
  });
});
