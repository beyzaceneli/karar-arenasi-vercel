
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ConfirmModal from './ConfirmModal';

function setupModal(isOpen = true) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();

  const result = render(
    <ConfirmModal
      isOpen={isOpen}
      title="Turnuvadan ayrılmak istiyor musun?"
      description="Mevcut turnuvan silinecek."
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );

  return {
    ...result,
    onConfirm,
    onCancel,
  };
}

describe('ConfirmModal', () => {
  it('should render the title', () => {
    setupModal();

    expect(
      screen.getByRole('heading', {
        name: 'Turnuvadan ayrılmak istiyor musun?',
      })
    ).toBeInTheDocument();
  });

  it('should render the description', () => {
    setupModal();

    expect(
      screen.getByText(
        'Mevcut turnuvan silinecek.'
      )
    ).toBeInTheDocument();
  });

  it('should render default button labels', () => {
    setupModal();

    expect(
      screen.getByRole('button', {
        name: 'Onayla',
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Vazgeç',
      })
    ).toBeInTheDocument();
  });

  it('should support custom button labels', () => {
    render(
      <ConfirmModal
        isOpen
        title="Turnuvadan ayrıl"
        description="Turnuvan silinecek."
        confirmText="Turnuvadan Ayrıl"
        cancelText="Turnuvaya Devam Et"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(
      screen.getByRole('button', {
        name: 'Turnuvadan Ayrıl',
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Turnuvaya Devam Et',
      })
    ).toBeInTheDocument();
  });

  it('should call onConfirm when confirmed', async () => {
    const user = userEvent.setup();

    const { onConfirm, onCancel } =
      setupModal();

    await user.click(
      screen.getByRole('button', {
        name: 'Onayla',
      })
    );

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('should call onCancel when cancelled', async () => {
    const user = userEvent.setup();

    const { onConfirm, onCancel } =
      setupModal();

    await user.click(
      screen.getByRole('button', {
        name: 'Vazgeç',
      })
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('should call onCancel when closed', async () => {
    const user = userEvent.setup();

    const { onConfirm, onCancel } =
      setupModal();

    await user.click(
      screen.getByRole('button', {
        name: 'Pencereyi kapat',
      })
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('should remain closed when isOpen is false', () => {
    const { container } = setupModal(false);

    expect(
      container.querySelector('dialog')
    ).not.toHaveAttribute('open');
  });
});
