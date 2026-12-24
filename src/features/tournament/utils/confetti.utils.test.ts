
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest';

import confetti from 'canvas-confetti';

import { celebrateWinner } from './confetti.utils';

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

const confettiMock = vi.mocked(confetti);

describe('celebrateWinner', () => {
  beforeEach(() => {
    confettiMock.mockClear();
  });

  it('should trigger three confetti effects', () => {
    celebrateWinner();

    expect(confettiMock).toHaveBeenCalledTimes(3);
  });

  it('should trigger the center effect', () => {
    celebrateWinner();

    expect(confettiMock).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        particleCount: 100,
        spread: 100,
        startVelocity: 35,
        origin: {
          y: 0.6,
        },
      })
    );
  });

  it('should trigger the left effect', () => {
    celebrateWinner();

    expect(confettiMock).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        particleCount: 50,
        angle: 60,
        spread: 70,
        origin: {
          x: 0,
          y: 0.7,
        },
      })
    );
  });

  it('should trigger the right effect', () => {
    celebrateWinner();

    expect(confettiMock).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        particleCount: 50,
        angle: 120,
        spread: 70,
        origin: {
          x: 1,
          y: 0.7,
        },
      })
    );
  });

  it('should use the application color palette', () => {
    celebrateWinner();

    const expectedColors = [
      '#7c3aed',
      '#ffd166',
      '#ff85a1',
      '#a7f3d0',
    ];

    confettiMock.mock.calls.forEach(([options]) => {
      expect(options?.colors).toEqual(expectedColors);
    });
  });

  it('should respect reduced motion preferences', () => {
    celebrateWinner();

    confettiMock.mock.calls.forEach(([options]) => {
      expect(
        options?.disableForReducedMotion
      ).toBe(true);
    });
  });

  it('should use a total of 200 particles', () => {
    celebrateWinner();

    const totalParticles = confettiMock.mock.calls.reduce(
      (total, [options]) =>
        total + (options?.particleCount ?? 0),
      0
    );

    expect(totalParticles).toBe(200);
  });

  it('should support multiple celebrations', () => {
    celebrateWinner();
    celebrateWinner();

    expect(confettiMock).toHaveBeenCalledTimes(6);
  });
});
