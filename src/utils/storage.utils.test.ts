
import { describe, it, expect, vi } from 'vitest';

import {
  getStorageItem,
  setStorageItem,
  removeStorageItem,
} from './storage.utils';

const TEST_KEY = 'arena-test';

describe('getStorageItem', () => {
  it('should return stored data', () => {
    const data = {
      name: 'Karar Arenası',
      completedMatches: 5,
    };

    localStorage.setItem(
      TEST_KEY,
      JSON.stringify(data)
    );

    expect(getStorageItem(TEST_KEY)).toEqual(data);
  });

  it('should return null for a missing key', () => {
    expect(getStorageItem(TEST_KEY)).toBeNull();
  });

  it('should return null for invalid JSON', () => {
    localStorage.setItem(TEST_KEY, '{invalid-json');

    expect(getStorageItem(TEST_KEY)).toBeNull();
  });

  it('should return null when storage access fails', () => {
    vi.spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new DOMException(
          'Access denied',
          'SecurityError'
        );
      });

    expect(getStorageItem(TEST_KEY)).toBeNull();
  });

  it.each([
    false,
    0,
    '',
    null,
    [1, 2, 3],
  ])('should correctly read value %j', (value) => {
    localStorage.setItem(
      TEST_KEY,
      JSON.stringify(value)
    );

    expect(getStorageItem(TEST_KEY)).toEqual(value);
  });
});

describe('setStorageItem', () => {
  it('should save data as JSON', () => {
    const data = {
      name: 'Karar Arenası',
      progress: 50,
    };

    expect(
      setStorageItem(TEST_KEY, data)
    ).toBe(true);

    expect(
      localStorage.getItem(TEST_KEY)
    ).toBe(JSON.stringify(data));
  });

  it('should overwrite existing data', () => {
    setStorageItem(TEST_KEY, 'Old value');
    setStorageItem(TEST_KEY, 'New value');

    expect(
      getStorageItem(TEST_KEY)
    ).toBe('New value');
  });

  it('should return false when storage is full', () => {
    vi.spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new DOMException(
          'Storage is full',
          'QuotaExceededError'
        );
      });

    expect(
      setStorageItem(TEST_KEY, 'Test')
    ).toBe(false);
  });

  it('should return false for circular data', () => {
    const data: { self?: unknown } = {};

    data.self = data;

    expect(
      setStorageItem(TEST_KEY, data)
    ).toBe(false);
  });

  it.each([
    false,
    0,
    '',
    null,
    [1, 2, 3],
  ])('should correctly save value %j', (value) => {
    expect(
      setStorageItem(TEST_KEY, value)
    ).toBe(true);

    expect(
      getStorageItem(TEST_KEY)
    ).toEqual(value);
  });
});

describe('removeStorageItem', () => {
  it('should remove stored data', () => {
    setStorageItem(TEST_KEY, 'Test');

    expect(
      removeStorageItem(TEST_KEY)
    ).toBe(true);

    expect(
      localStorage.getItem(TEST_KEY)
    ).toBeNull();
  });

  it('should succeed for a missing key', () => {
    expect(
      removeStorageItem(TEST_KEY)
    ).toBe(true);
  });

  it('should not remove unrelated data', () => {
    setStorageItem(TEST_KEY, 'Test');
    setStorageItem('another-key', 'Keep me');

    removeStorageItem(TEST_KEY);

    expect(
      getStorageItem('another-key')
    ).toBe('Keep me');
  });

  it('should return false when removal fails', () => {
    vi.spyOn(Storage.prototype, 'removeItem')
      .mockImplementation(() => {
        throw new DOMException(
          'Access denied',
          'SecurityError'
        );
      });

    expect(
      removeStorageItem(TEST_KEY)
    ).toBe(false);
  });
});
