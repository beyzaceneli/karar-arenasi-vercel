
import {
  Plus,
  X,
  Info,
  ListPlus,
  Swords,
} from 'lucide-react';

import Button from '../../../components/Button';
import Input from '../../../components/Input';
import useOptions from '../hooks/useOptions';

import type {
  TournamentOption,
} from '../types/tournament.types';

import {
  MIN_OPTIONS,
  MAX_OPTIONS,
  MAX_OPTION_LENGTH,
} from '../constants';

interface OptionManagerProps {
  onStart: (options: TournamentOption[]) => void;
}

const optionColors = [
  'bg-soft-purple',
  'bg-soft-yellow',
  'bg-soft-mint',
  'bg-soft-pink',
];

function OptionManager({
  onStart,
}: OptionManagerProps) {
  const {
    options,
    inputValue,
    error,
    canStart,
    isFull,
    updateInput,
    addOption,
    removeOption,
  } = useOptions();

  return (
    <section className="flex w-full min-w-0 flex-col gap-5 sm:gap-6">

      <div className="w-full min-w-0 rounded-2xl border-2 border-dark bg-surface p-3 shadow-brutal-md sm:p-6">

        {/* Card header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5">
          <h2 className="text-lg sm:text-xl">
            Seçeneklerin
          </h2>

          <span className="shrink-0 rounded-lg bg-soft-purple px-3 py-1 text-sm font-bold text-primary">
            {options.length}/{MAX_OPTIONS}
          </span>
        </div>

        {/* Empty state */}
        {options.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-dark/20 px-3 py-6 text-center text-muted sm:py-8">
            <ListPlus
              size={32}
              aria-hidden="true"
            />

            <p className="text-sm">
              Henüz seçenek eklemedin.
            </p>
          </div>
        )}

        {/* Option list */}
        <ul className="flex w-full min-w-0 flex-col gap-2 sm:gap-3">
          {options.map((option, index) => (
            <li
              key={option.id}
              className={`
                flex w-full min-w-0 items-center
                gap-2 rounded-xl border-2
                border-dark p-2 sm:gap-3 sm:p-3
                ${optionColors[index % optionColors.length]}
              `}
            >
              <span className="shrink-0 text-sm font-bold">
                {index + 1}.
              </span>

              <span className="min-w-0 flex-1 wrap-anywhere text-sm font-semibold sm:text-base">
                {option.label}
              </span>

              <button
                type="button"
                onClick={() =>
                  removeOption(option.id)
                }
                aria-label={`${option.label} seçeneğini sil`}
                className="flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-lg transition-colors hover:bg-dark/10 active:bg-dark/20"
              >
                <X
                  size={20}
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>

        {/* Add option form */}
        <form
          className="mt-4 flex w-full min-w-0 items-start gap-2 sm:mt-5 sm:gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            addOption();
          }}
        >
          <div className="min-w-0 flex-1">
            <Input
              aria-label="Yeni seçenek"
              placeholder="Yeni seçenek ekle..."
              value={inputValue}
              onChange={(event) =>
                updateInput(event.target.value)
              }
              error={error}
              maxLength={MAX_OPTION_LENGTH}
              disabled={isFull}
              enterKeyHint="done"
              autoComplete="off"
              fullWidth
            />
          </div>

          <Button
            type="submit"
            variant="secondary"
            aria-label="Seçenek ekle"
            disabled={isFull}
            className="size-12 shrink-0 p-0!"
          >
            <Plus
              size={24}
              aria-hidden="true"
            />
          </Button>
        </form>

        {/* Information */}
        <div className="mt-4 flex items-start gap-2 text-xs text-muted sm:text-sm">
          <Info
            size={16}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />

          <p className="min-w-0 wrap-anywhere">
            En az {MIN_OPTIONS}, en fazla {MAX_OPTIONS}
            {' '}seçenek ekleyebilirsin.
          </p>
        </div>

        {isFull && (
          <p
            role="status"
            className="mt-3 rounded-lg bg-soft-yellow p-3 text-sm font-semibold"
          >
            Maksimum seçenek sayısına ulaştın.
          </p>
        )}
      </div>

      {/* Start tournament */}
      <Button
        size="lg"
        fullWidth
        disabled={!canStart}
        onClick={() => onStart(options)}
      >
        <Swords
          size={22}
          aria-hidden="true"
        />

        Turnuvayı Başlat
      </Button>
    </section>
  );
}

export default OptionManager;
