
import { describe, it, expect, vi } from 'vitest';

import type {
  TournamentOption,
} from '../types/tournament.types';

import {
  shuffleOptions,
  getBracketSize,
  createRound,
  createInitialRound,
  isRoundCompleted,
  getRoundWinners,
  getRoundLabel,
} from './tournament.utils';

// Test data factory
function createOptions(
  count: number
): TournamentOption[] {
  return Array.from(
    { length: count },
    (_, index) => ({
      id: `option-${index + 1}`,
      label: `Seçenek ${index + 1}`,
    })
  );
}

describe('shuffleOptions', () => {
  it('should preserve all options', () => {
    const options = createOptions(5);
    const result = shuffleOptions(options);

    expect(result).toHaveLength(5);

    expect(
      result.map((option) => option.id).sort()
    ).toEqual(
      options.map((option) => option.id).sort()
    );
  });

  it('should not mutate the original array', () => {
    const options = createOptions(5);
    const original = [...options];

    shuffleOptions(options);

    expect(options).toEqual(original);
  });

  it('should return a new array', () => {
    const options = createOptions(5);

    expect(
      shuffleOptions(options)
    ).not.toBe(options);
  });

  it('should shuffle options deterministically when random is mocked', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const options = createOptions(3);

    expect(shuffleOptions(options)).toEqual([
      options[1],
      options[2],
      options[0],
    ]);
  });

  it('should handle an empty array', () => {
    expect(shuffleOptions([])).toEqual([]);
  });

  it('should handle a single option', () => {
    const options = createOptions(1);

    expect(shuffleOptions(options)).toEqual(
      options
    );
  });
});

describe('getBracketSize', () => {
  it.each([
    [2, 2],
    [3, 4],
    [4, 4],
    [5, 8],
    [6, 8],
    [7, 8],
    [8, 8],
    [9, 16],
    [10, 16],
    [11, 16],
    [12, 16],
    [13, 16],
    [14, 16],
    [15, 16],
    [16, 16],
  ])(
    'should return bracket size for %i options as %i',
    (count, expected) => {
      expect(getBracketSize(count)).toBe(
        expected
      );
    }
  );
});

describe('createRound', () => {
  it('should create a round with the correct number', () => {
    const round = createRound(
      createOptions(4),
      2
    );

    expect(round.number).toBe(2);
  });

  it('should create matches without winners', () => {
    const round = createRound(
      createOptions(4),
      1
    );

    expect(round.matches).toHaveLength(2);

    round.matches.forEach((match) => {
      expect(match.winner).toBeNull();
      expect(match.id).toBeTruthy();
    });
  });

  it('should create unique match ids', () => {
    const round = createRound(
      createOptions(16),
      1
    );

    const ids = round.matches.map(
      (match) => match.id
    );

    expect(new Set(ids).size).toBe(
      ids.length
    );
  });

  it('should create no byes for four options', () => {
    const round = createRound(
      createOptions(4),
      1
    );

    expect(round.byes).toHaveLength(0);
    expect(round.matches).toHaveLength(2);
  });

  it('should create three byes for five options', () => {
    const round = createRound(
      createOptions(5),
      1
    );

    expect(round.byes).toHaveLength(3);
    expect(round.matches).toHaveLength(1);
  });

  it('should reject fewer than two options', () => {
    expect(() =>
      createRound(createOptions(1), 1)
    ).toThrow('Geçersiz seçenek sayısı.');
  });

  it('should reject more than sixteen options', () => {
    expect(() =>
      createRound(createOptions(17), 1)
    ).toThrow('Geçersiz seçenek sayısı.');
  });

  it.each(
    Array.from(
      { length: 15 },
      (_, index) => index + 2
    )
  )(
    'should correctly distribute %i options',
    (count) => {
      const options = createOptions(count);
      const round = createRound(options, 1);

      const bracketSize = getBracketSize(count);
      const expectedByes = bracketSize - count;

      expect(round.byes).toHaveLength(
        expectedByes
      );

      expect(round.matches).toHaveLength(
        (count - expectedByes) / 2
      );

      const participants = [
        ...round.byes,
        ...round.matches.flatMap((match) => [
          match.optionA,
          match.optionB,
        ]),
      ];

      expect(participants).toHaveLength(count);

      expect(
        new Set(
          participants.map((option) => option.id)
        ).size
      ).toBe(count);

      expect(
        participants.map((option) => option.id).sort()
      ).toEqual(
        options.map((option) => option.id).sort()
      );
    }
  );
});

describe('createInitialRound', () => {
  it('should create the first round', () => {
    const round = createInitialRound(
      createOptions(8)
    );

    expect(round.number).toBe(1);
    expect(round.matches).toHaveLength(4);
    expect(round.byes).toHaveLength(0);
  });

  it('should handle an odd number of options', () => {
    const round = createInitialRound(
      createOptions(7)
    );

    expect(round.byes).toHaveLength(1);
    expect(round.matches).toHaveLength(3);
  });
});

describe('isRoundCompleted', () => {
  it('should return false for a new round', () => {
    const round = createRound(
      createOptions(4),
      1
    );

    expect(isRoundCompleted(round)).toBe(false);
  });

  it('should return false for a partially completed round', () => {
    const round = createRound(
      createOptions(4),
      1
    );

    round.matches[0].winner =
      round.matches[0].optionA;

    expect(isRoundCompleted(round)).toBe(false);
  });

  it('should return true when all matches have winners', () => {
    const round = createRound(
      createOptions(4),
      1
    );

    round.matches.forEach((match) => {
      match.winner = match.optionA;
    });

    expect(isRoundCompleted(round)).toBe(true);
  });
});

describe('getRoundWinners', () => {
  it('should reject an incomplete round', () => {
    const round = createRound(
      createOptions(4),
      1
    );

    expect(() =>
      getRoundWinners(round)
    ).toThrow('Tur henüz tamamlanmadı.');
  });

  it('should return match winners', () => {
    const round = createRound(
      createOptions(4),
      1
    );

    round.matches.forEach((match) => {
      match.winner = match.optionA;
    });

    expect(getRoundWinners(round)).toEqual(
      round.matches.map(
        (match) => match.optionA
      )
    );
  });

  it('should include options with byes', () => {
    const round = createRound(
      createOptions(5),
      1
    );

    round.matches.forEach((match) => {
      match.winner = match.optionA;
    });

    expect(getRoundWinners(round)).toEqual([
      ...round.byes,
      ...round.matches.map(
        (match) => match.optionA
      ),
    ]);
  });
});

describe('getRoundLabel', () => {
  it.each([
    [1, 1, 'Final'],
    [1, 2, 'Yarı Final'],
    [2, 2, 'Final'],
    [1, 3, 'Çeyrek Final'],
    [2, 3, 'Yarı Final'],
    [3, 3, 'Final'],
    [1, 4, '1. Tur'],
    [2, 4, 'Çeyrek Final'],
    [3, 4, 'Yarı Final'],
    [4, 4, 'Final'],
  ])(
    'should label round %i of %i as %s',
    (roundNumber, totalRounds, expected) => {
      expect(
        getRoundLabel(roundNumber, totalRounds)
      ).toBe(expected);
    }
  );
});

describe('Complete tournament simulation', () => {
  it.each(
    Array.from(
      { length: 15 },
      (_, index) => index + 2
    )
  )(
    'should produce exactly one winner from %i options',
    (count) => {
      const options = createOptions(count);

      let round = createInitialRound(options);
      let totalMatches = 0;

      const totalRounds = Math.ceil(
        Math.log2(count)
      );

      for (
        let index = 0;
        index < totalRounds;
        index++
      ) {
        round.matches.forEach((match) => {
          match.winner = match.optionA;
        });

        totalMatches += round.matches.length;

        const winners = getRoundWinners(round);

        if (index === totalRounds - 1) {
          expect(winners).toHaveLength(1);
          expect(options).toContainEqual(
            winners[0]
          );
        } else {
          round = createRound(
            winners,
            round.number + 1
          );
        }
      }

      expect(totalMatches).toBe(count - 1);
    }
  );
});