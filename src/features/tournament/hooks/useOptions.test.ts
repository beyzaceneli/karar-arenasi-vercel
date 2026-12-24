
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';

import useOptions from './useOptions';

import {
  MIN_OPTIONS,
  MAX_OPTIONS,
  MAX_OPTION_LENGTH,
  STORAGE_KEYS,
} from '../constants';

import {
  loadOptions,
  saveOptions,
} from '../utils/tournament.storage';

// Test helpers
function setupHook() {
  return renderHook(() => useOptions());
}

function addOption(
  result: { current: ReturnType<typeof useOptions> },
  label: string
) {
  act(() => {
    result.current.updateInput(label);
  });

  act(() => {
    result.current.addOption();
  });
}

describe('useOptions', () => {
  describe('Initial state', () => {
    it('should initialize with empty options', () => {
      const { result } = setupHook();

      expect(result.current.options).toEqual([]);
    });

    it('should initialize with an empty input', () => {
      const { result } = setupHook();

      expect(result.current.inputValue).toBe('');
    });

    it('should initialize without errors', () => {
      const { result } = setupHook();

      expect(result.current.error).toBe('');
    });

    it('should not allow starting an empty tournament', () => {
      const { result } = setupHook();

      expect(result.current.canStart).toBe(false);
    });

    it('should not be full initially', () => {
      const { result } = setupHook();

      expect(result.current.isFull).toBe(false);
    });
  });

  describe('Input management', () => {
    it('should update the input value', () => {
      const { result } = setupHook();

      act(() => {
        result.current.updateInput('Pizza');
      });

      expect(result.current.inputValue).toBe('Pizza');
    });

    it('should clear errors when input changes', () => {
      const { result } = setupHook();

      act(() => {
        result.current.addOption();
      });

      expect(result.current.error).not.toBe('');

      act(() => {
        result.current.updateInput('Pizza');
      });

      expect(result.current.error).toBe('');
    });
  });

  describe('Adding options', () => {
    it('should add a new option', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');

      expect(result.current.options).toHaveLength(1);

      expect(result.current.options[0]).toEqual({
        id: expect.any(String),
        label: 'Pizza',
      });
    });

    it('should generate unique option ids', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');
      addOption(result, 'Makarna');

      const ids = result.current.options.map(
        (option) => option.id
      );

      expect(new Set(ids).size).toBe(2);
    });

    it('should trim whitespace', () => {
      const { result } = setupHook();

      addOption(result, '  Pizza  ');

      expect(result.current.options[0].label).toBe(
        'Pizza'
      );
    });

    it('should clear the input after adding', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');

      expect(result.current.inputValue).toBe('');
    });

    it('should clear errors after adding', () => {
      const { result } = setupHook();

      addOption(result, '');
      addOption(result, 'Pizza');

      expect(result.current.error).toBe('');
    });

    it('should preserve existing options', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');
      addOption(result, 'Makarna');
      addOption(result, 'Hamburger');

      expect(
        result.current.options.map(
          (option) => option.label
        )
      ).toEqual([
        'Pizza',
        'Makarna',
        'Hamburger',
      ]);
    });
  });

  describe('Validation', () => {
    it.each(['', ' ', '   ', '\t'])(
      'should reject empty input %j',
      (value) => {
        const { result } = setupHook();

        addOption(result, value);

        expect(result.current.options).toHaveLength(0);

        expect(result.current.error).toBe(
          'Lütfen bir seçenek gir.'
        );
      }
    );

    it('should reject duplicate options', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');
      addOption(result, 'Pizza');

      expect(result.current.options).toHaveLength(1);

      expect(result.current.error).toBe(
        'Bu seçenek zaten mevcut.'
      );
    });

    it('should reject case-insensitive duplicates', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');
      addOption(result, 'PİZZA');

      expect(result.current.options).toHaveLength(1);

      expect(result.current.error).toBe(
        'Bu seçenek zaten mevcut.'
      );
    });

    it('should reject duplicates with whitespace', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');
      addOption(result, '  Pizza  ');

      expect(result.current.options).toHaveLength(1);
    });

    it('should reject options exceeding character limit', () => {
      const { result } = setupHook();

      addOption(
        result,
        'a'.repeat(MAX_OPTION_LENGTH + 1)
      );

      expect(result.current.options).toHaveLength(0);

      expect(result.current.error).toBe(
        `En fazla ${MAX_OPTION_LENGTH} karakter girebilirsin.`
      );
    });

    it('should accept the maximum character length', () => {
      const { result } = setupHook();

      addOption(
        result,
        'a'.repeat(MAX_OPTION_LENGTH)
      );

      expect(result.current.options).toHaveLength(1);

      expect(result.current.error).toBe('');
    });
  });

  describe('Option limits', () => {
    it('should not allow starting with one option', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');

      expect(result.current.canStart).toBe(false);
    });

    it('should allow starting at minimum option count', () => {
      const { result } = setupHook();

      for (let index = 0; index < MIN_OPTIONS; index++) {
        addOption(result, `Seçenek ${index + 1}`);
      }

      expect(result.current.canStart).toBe(true);
    });

    it('should allow the maximum number of options', () => {
      const { result } = setupHook();

      for (let index = 0; index < MAX_OPTIONS; index++) {
        addOption(result, `Seçenek ${index + 1}`);
      }

      expect(result.current.options).toHaveLength(
        MAX_OPTIONS
      );

      expect(result.current.isFull).toBe(true);
    });

    it('should reject options beyond the maximum limit', () => {
      const { result } = setupHook();

      for (let index = 0; index < MAX_OPTIONS; index++) {
        addOption(result, `Seçenek ${index + 1}`);
      }

      addOption(result, 'Extra option');

      expect(result.current.options).toHaveLength(
        MAX_OPTIONS
      );

      expect(result.current.error).toBe(
        `En fazla ${MAX_OPTIONS} seçenek ekleyebilirsin.`
      );
    });
  });

  describe('Removing options', () => {
    it('should remove an existing option', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');
      addOption(result, 'Makarna');

      const id = result.current.options[0].id;

      act(() => {
        result.current.removeOption(id);
      });

      expect(result.current.options).toHaveLength(1);

      expect(result.current.options[0].label).toBe(
        'Makarna'
      );
    });

    it('should ignore unknown option ids', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');

      act(() => {
        result.current.removeOption('unknown-id');
      });

      expect(result.current.options).toHaveLength(1);
    });

    it('should clear errors when removing an option', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');
      addOption(result, 'Pizza');

      expect(result.current.error).not.toBe('');

      act(() => {
        result.current.removeOption(
          result.current.options[0].id
        );
      });

      expect(result.current.error).toBe('');
    });

    it('should update canStart after removal', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');
      addOption(result, 'Makarna');

      expect(result.current.canStart).toBe(true);

      act(() => {
        result.current.removeOption(
          result.current.options[0].id
        );
      });

      expect(result.current.canStart).toBe(false);
    });

    it('should update isFull after removal', () => {
      const { result } = setupHook();

      for (let index = 0; index < MAX_OPTIONS; index++) {
        addOption(result, `Seçenek ${index + 1}`);
      }

      expect(result.current.isFull).toBe(true);

      act(() => {
        result.current.removeOption(
          result.current.options[0].id
        );
      });

      expect(result.current.isFull).toBe(false);
    });
  });

  describe('LocalStorage persistence', () => {
    it('should restore saved options', () => {
      const options = [
        { id: '1', label: 'Pizza' },
        { id: '2', label: 'Makarna' },
      ];

      saveOptions(options);

      const { result } = setupHook();

      expect(result.current.options).toEqual(options);
      expect(result.current.canStart).toBe(true);
    });

    it('should persist added options', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');

      expect(loadOptions()).toEqual(
        result.current.options
      );
    });

    it('should persist removed options', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');
      addOption(result, 'Makarna');

      act(() => {
        result.current.removeOption(
          result.current.options[0].id
        );
      });

      expect(loadOptions()).toEqual(
        result.current.options
      );
    });

    it('should clear storage after removing all options', () => {
      const { result } = setupHook();

      addOption(result, 'Pizza');

      act(() => {
        result.current.removeOption(
          result.current.options[0].id
        );
      });

      expect(
        localStorage.getItem(STORAGE_KEYS.OPTIONS)
      ).toBeNull();
    });

    it('should restore options after remounting', () => {
      const firstHook = setupHook();

      addOption(firstHook.result, 'Pizza');
      addOption(firstHook.result, 'Makarna');

      const savedOptions =
        firstHook.result.current.options;

      firstHook.unmount();

      const secondHook = setupHook();

      expect(secondHook.result.current.options).toEqual(
        savedOptions
      );
    });

    it('should safely handle corrupted storage', () => {
      localStorage.setItem(
        STORAGE_KEYS.OPTIONS,
        '{invalid-json'
      );

      const { result } = setupHook();

      expect(result.current.options).toEqual([]);
      expect(result.current.canStart).toBe(false);
    });
  });
});
