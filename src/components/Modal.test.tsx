
import { describe, it, expect, vi } from 'vitest';

import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import Modal from './Modal';

describe('Modal', () => {
  it('should open when isOpen is true', () => {
    render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={vi.fn()}
      >
        Modal içeriği
      </Modal>
    );

    expect(
      screen.getByRole('dialog')
    ).toHaveAttribute('open');
  });

  it('should remain closed when isOpen is false', () => {
    const { container } = render(
      <Modal
        isOpen={false}
        title="Test Modal"
        onClose={vi.fn()}
      >
        Modal içeriği
      </Modal>
    );

    expect(
      container.querySelector('dialog')
    ).not.toHaveAttribute('open');
  });

  it('should render its title', () => {
    render(
      <Modal
        isOpen
        title="Turnuvadan ayrıl"
        onClose={vi.fn()}
      >
        Modal içeriği
      </Modal>
    );

    expect(
      screen.getByRole('heading', {
        name: 'Turnuvadan ayrıl',
      })
    ).toBeInTheDocument();
  });

  it('should render its children', () => {
    render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={vi.fn()}
      >
        <p>Özel modal içeriği</p>
      </Modal>
    );

    expect(
      screen.getByText('Özel modal içeriği')
    ).toBeInTheDocument();
  });

  it('should have an accessible name', () => {
    render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={vi.fn()}
      >
        İçerik
      </Modal>
    );

    expect(
      screen.getByRole('dialog', {
        name: 'Test Modal',
      })
    ).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={onClose}
      >
        İçerik
      </Modal>
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Pencereyi kapat',
      })
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should handle native cancel events', () => {
    const onClose = vi.fn();

    render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={onClose}
      >
        İçerik
      </Modal>
    );

    const dialog = screen.getByRole('dialog');

    const cancelEvent = new Event('cancel', {
      bubbles: true,
      cancelable: true,
    });

    fireEvent(dialog, cancelEvent);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(cancelEvent.defaultPrevented).toBe(true);
  });

  it('should close when the backdrop is clicked', () => {
    const onClose = vi.fn();

    render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={onClose}
      >
        İçerik
      </Modal>
    );

    fireEvent.click(
      screen.getByRole('dialog')
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should not close when its content is clicked', () => {
    const onClose = vi.fn();

    render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={onClose}
      >
        <p>Modal içeriği</p>
      </Modal>
    );

    fireEvent.click(
      screen.getByText('Modal içeriği')
    );

    expect(onClose).not.toHaveBeenCalled();
  });

  it('should prevent background scrolling', () => {
    render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={vi.fn()}
      >
        İçerik
      </Modal>
    );

    expect(
      document.body.style.overflow
    ).toBe('hidden');
  });

  it('should restore scrolling after unmounting', () => {
    const previousOverflow =
      document.body.style.overflow;

    const { unmount } = render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={vi.fn()}
      >
        İçerik
      </Modal>
    );

    unmount();

    expect(
      document.body.style.overflow
    ).toBe(previousOverflow);
  });

  it('should close when isOpen changes to false', () => {
    const onClose = vi.fn();

    const { rerender, container } = render(
      <Modal
        isOpen
        title="Test Modal"
        onClose={onClose}
      >
        İçerik
      </Modal>
    );

    rerender(
      <Modal
        isOpen={false}
        title="Test Modal"
        onClose={onClose}
      >
        İçerik
      </Modal>
    );

    expect(
      container.querySelector('dialog')
    ).not.toHaveAttribute('open');
  });
});
