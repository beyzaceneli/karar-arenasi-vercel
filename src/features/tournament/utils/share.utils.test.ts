
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest';

import { shareWinner } from './share.utils';

import type {
  TournamentOption,
} from '../types/tournament.types';

const winner: TournamentOption = {
  id: 'option-1',
  label: 'Pizza',
};

const totalOptions = 4;

const originalShare = Object.getOwnPropertyDescriptor(
  navigator,
  'share'
);

const originalClipboard = Object.getOwnPropertyDescriptor(
  navigator,
  'clipboard'
);

function mockShare(value: unknown) {
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value,
  });
}

function mockClipboard(value: unknown) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value,
  });
}

describe('shareWinner', () => {
  const shareMock = vi.fn();
  const writeTextMock = vi.fn();

  beforeEach(() => {
    shareMock.mockReset();
    writeTextMock.mockReset();

    shareMock.mockResolvedValue(undefined);
    writeTextMock.mockResolvedValue(undefined);

    mockShare(undefined);

    mockClipboard({
      writeText: writeTextMock,
    });
  });

  afterEach(() => {
    if (originalShare) {
      Object.defineProperty(
        navigator,
        'share',
        originalShare
      );
    } else {
      Reflect.deleteProperty(navigator, 'share');
    }

    if (originalClipboard) {
      Object.defineProperty(
        navigator,
        'clipboard',
        originalClipboard
      );
    } else {
      Reflect.deleteProperty(navigator, 'clipboard');
    }
  });

  describe('Native Share API', () => {
    it('should share using the native share API', async () => {
      mockShare(shareMock);

      const result = await shareWinner(
        winner,
        totalOptions
      );

      expect(result).toBe('shared');
      expect(shareMock).toHaveBeenCalledTimes(1);
    });

    it('should share the correct title', async () => {
      mockShare(shareMock);

      await shareWinner(winner, totalOptions);

      expect(shareMock).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Karar Arenası',
        })
      );
    });

    it('should include the winner in shared text', async () => {
      mockShare(shareMock);

      await shareWinner(winner, totalOptions);

      expect(shareMock).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining('Pizza'),
        })
      );
    });

    it('should include the total option count', async () => {
      mockShare(shareMock);

      await shareWinner(winner, totalOptions);

      expect(shareMock).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining(
            '4 seçenek yarıştı!'
          ),
        })
      );
    });

    it('should include the application URL', async () => {
      mockShare(shareMock);

      await shareWinner(winner, totalOptions);

      expect(shareMock).toHaveBeenCalledWith(
        expect.objectContaining({
          url: window.location.origin,
        })
      );
    });

    it('should not use clipboard after successful sharing', async () => {
      mockShare(shareMock);

      await shareWinner(winner, totalOptions);

      expect(writeTextMock).not.toHaveBeenCalled();
    });

    it('should return cancelled when sharing is aborted', async () => {
      shareMock.mockRejectedValue(
        new DOMException(
          'Sharing cancelled',
          'AbortError'
        )
      );

      mockShare(shareMock);

      const result = await shareWinner(
        winner,
        totalOptions
      );

      expect(result).toBe('cancelled');
    });

    it('should not copy when sharing is cancelled', async () => {
      shareMock.mockRejectedValue(
        new DOMException(
          'Sharing cancelled',
          'AbortError'
        )
      );

      mockShare(shareMock);

      await shareWinner(winner, totalOptions);

      expect(writeTextMock).not.toHaveBeenCalled();
    });

    it('should fallback to clipboard when native sharing fails', async () => {
      shareMock.mockRejectedValue(
        new Error('Share failed')
      );

      mockShare(shareMock);

      const result = await shareWinner(
        winner,
        totalOptions
      );

      expect(result).toBe('copied');
      expect(writeTextMock).toHaveBeenCalledTimes(1);
    });

    it('should handle non-Error rejections', async () => {
      shareMock.mockRejectedValue('Unexpected error');

      mockShare(shareMock);

      const result = await shareWinner(
        winner,
        totalOptions
      );

      expect(result).toBe('copied');
    });
  });

  describe('Clipboard fallback', () => {
    it('should copy when native sharing is unavailable', async () => {
      const result = await shareWinner(
        winner,
        totalOptions
      );

      expect(result).toBe('copied');
      expect(writeTextMock).toHaveBeenCalledTimes(1);
    });

    it('should copy the winner information', async () => {
      await shareWinner(winner, totalOptions);

      expect(writeTextMock).toHaveBeenCalledWith(
        expect.stringContaining('Kazanan: Pizza')
      );
    });

    it('should copy the application URL', async () => {
      await shareWinner(winner, totalOptions);

      expect(writeTextMock).toHaveBeenCalledWith(
        expect.stringContaining(window.location.origin)
      );
    });

    it('should include the application name', async () => {
      await shareWinner(winner, totalOptions);

      expect(writeTextMock).toHaveBeenCalledWith(
        expect.stringContaining('Karar Arenası')
      );
    });

    it('should return failed when clipboard access is denied', async () => {
      writeTextMock.mockRejectedValue(
        new DOMException(
          'Permission denied',
          'NotAllowedError'
        )
      );

      const result = await shareWinner(
        winner,
        totalOptions
      );

      expect(result).toBe('failed');
    });

    it('should return failed when clipboard is unavailable', async () => {
      mockClipboard(undefined);

      const result = await shareWinner(
        winner,
        totalOptions
      );

      expect(result).toBe('failed');
    });

    it('should return failed when both methods fail', async () => {
      shareMock.mockRejectedValue(
        new Error('Share failed')
      );

      writeTextMock.mockRejectedValue(
        new Error('Clipboard failed')
      );

      mockShare(shareMock);

      const result = await shareWinner(
        winner,
        totalOptions
      );

      expect(result).toBe('failed');
    });
  });

  describe('Winner content', () => {
    it.each([
      'Çiğ köfte',
      'İstanbul',
      'Öğle yemeği',
      '🎉 Tatil',
      'a'.repeat(50),
    ])('should preserve winner label %s', async (label) => {
      await shareWinner(
        { id: 'test-option', label },
        totalOptions
      );

      expect(writeTextMock).toHaveBeenCalledWith(
        expect.stringContaining(label)
      );
    });

    it.each([2, 5, 8, 16])(
      'should include %i options in the result',
      async (count) => {
        await shareWinner(winner, count);

        expect(writeTextMock).toHaveBeenCalledWith(
          expect.stringContaining(
            `${count} seçenek yarıştı!`
          )
        );
      }
    );
  });
});
