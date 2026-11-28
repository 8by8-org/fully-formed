import { describe, test, expect } from 'vitest';
import {
  clearAllPersistentFormElements,
  createPersistenceKey,
} from '../../../../model';
import { FakePersistenceAdapter } from '../../../../test-utils';

describe('clearAllPersistentFormElements', () => {
  test(`It clears the values of all persistent form elements from session 
  storage without removing other values.`, () => {
    const keyValuePairs = [
      ['key1', 'value1'],
      ['key2', 'value2'],
      ['key3', 'value3'],
    ];

    const persistentFormElementKVPairs = keyValuePairs.map(([k, v]) => {
      return [createPersistenceKey(k), v];
    });

    for (const [key, value] of keyValuePairs) {
      sessionStorage.setItem(key, value);
    }

    for (const [key, value] of persistentFormElementKVPairs) {
      sessionStorage.setItem(key, value);
    }

    for (const [key, value] of keyValuePairs) {
      expect(sessionStorage.getItem(key)).toBe(value);
    }

    for (const [key, value] of persistentFormElementKVPairs) {
      expect(sessionStorage.getItem(key)).toBe(value);
    }

    clearAllPersistentFormElements();

    for (const [key] of persistentFormElementKVPairs) {
      expect(sessionStorage.getItem(key)).toBe(null);
    }

    for (const [key, value] of keyValuePairs) {
      expect(sessionStorage.getItem(key)).toBe(value);
    }
  });

  test('It clears only persistent form element keys from a custom persistence adapter.', () => {
    const adapter = new FakePersistenceAdapter();

    adapter.set(createPersistenceKey('a'), '');
    adapter.set(createPersistenceKey('b'), '');
    adapter.set('other', 'keep me');

    clearAllPersistentFormElements(adapter);

    expect(adapter.get(createPersistenceKey('a'))).toBeNull();
    expect(adapter.get(createPersistenceKey('b'))).toBeNull();
    expect(adapter.get('other')).toBe('keep me');
  });
});
