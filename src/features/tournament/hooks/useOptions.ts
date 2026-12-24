
import { useEffect, useState } from 'react';

import type {
  TournamentOption,
} from '../types/tournament.types';

import {
  MIN_OPTIONS,
  MAX_OPTIONS,
  MAX_OPTION_LENGTH,
} from '../constants';

import {
  loadOptions,
  saveOptions,
} from '../utils/tournament.storage';

function useOptions() {
  const [options, setOptions] =
    useState<TournamentOption[]>(loadOptions);

  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');

  const canStart = options.length >= MIN_OPTIONS;
  const isFull = options.length >= MAX_OPTIONS;

  // Persist options
  useEffect(() => {
    saveOptions(options);
  }, [options]);

  const updateInput = (value: string) => {
    setInputValue(value);
    setError('');
  };

  const addOption = () => {
    const label = inputValue.trim();

    if (!label) {
      setError('Lütfen bir seçenek gir.');
      return;
    }

    if (isFull) {
      setError(
        `En fazla ${MAX_OPTIONS} seçenek ekleyebilirsin.`
      );
      return;
    }

    if (label.length > MAX_OPTION_LENGTH) {
      setError(
        `En fazla ${MAX_OPTION_LENGTH} karakter girebilirsin.`
      );
      return;
    }

    const isDuplicate = options.some(
      (option) =>
        option.label.toLocaleLowerCase('tr-TR') ===
        label.toLocaleLowerCase('tr-TR')
    );

    if (isDuplicate) {
      setError('Bu seçenek zaten mevcut.');
      return;
    }

    const newOption: TournamentOption = {
      id: crypto.randomUUID(),
      label,
    };

    setOptions((prev) => [...prev, newOption]);
    setInputValue('');
    setError('');
  };

  const removeOption = (id: string) => {
    setOptions((prev) =>
      prev.filter((option) => option.id !== id)
    );

    setError('');
  };

  return {
    options,
    inputValue,
    error,
    canStart,
    isFull,
    updateInput,
    addOption,
    removeOption,
  };
}

export default useOptions;
