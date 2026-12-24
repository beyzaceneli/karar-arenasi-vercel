
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Button from './Button';

describe('Button', () => {
  it('should render button text', () => {
    render(<Button>Turnuvayı Başlat</Button>);

    expect(
      screen.getByRole('button', {
        name: 'Turnuvayı Başlat',
      })
    ).toBeInTheDocument();
  });

  it('should handle click events', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button onClick={onClick}>
        Başlat
      </Button>
    );

    await user.click(
      screen.getByRole('button')
    );

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should support disabled state', () => {
    render(
      <Button disabled>Başlat</Button>
    );

    expect(
      screen.getByRole('button')
    ).toBeDisabled();
  });

  it('should not trigger clicks when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button disabled onClick={onClick}>
        Başlat
      </Button>
    );

    await user.click(
      screen.getByRole('button')
    );

    expect(onClick).not.toHaveBeenCalled();
  });

  it('should use button type by default', () => {
    render(<Button>Başlat</Button>);

    expect(
      screen.getByRole('button')
    ).toHaveAttribute('type', 'button');
  });

  it('should support submit type', () => {
    render(
      <Button type="submit">Kaydet</Button>
    );

    expect(
      screen.getByRole('button')
    ).toHaveAttribute('type', 'submit');
  });

  it.each([
    ['primary', 'bg-primary'],
    ['secondary', 'bg-yellow'],
    ['outline', 'bg-surface'],
    ['danger', 'bg-pink'],
  ] as const)(
    'should support %s variant',
    (variant, expectedClass) => {
      render(
        <Button variant={variant}>
          Buton
        </Button>
      );

      expect(
        screen.getByRole('button')
      ).toHaveClass(expectedClass);
    }
  );

  it.each([
    ['sm', 'min-h-11'],
    ['md', 'min-h-12'],
    ['lg', 'min-h-14'],
  ] as const)(
    'should support %s size',
    (size, expectedClass) => {
      render(
        <Button size={size}>Buton</Button>
      );

      expect(
        screen.getByRole('button')
      ).toHaveClass(expectedClass);
    }
  );

  it('should support full width', () => {
    render(
      <Button fullWidth>Başlat</Button>
    );

    expect(
      screen.getByRole('button')
    ).toHaveClass('w-full');
  });

  it('should support custom class names', () => {
    render(
      <Button className="custom-class">
        Başlat
      </Button>
    );

    expect(
      screen.getByRole('button')
    ).toHaveClass('custom-class');
  });

  it('should forward accessibility attributes', () => {
    render(
      <Button aria-label="Seçenek ekle">
        +
      </Button>
    );

    expect(
      screen.getByRole('button', {
        name: 'Seçenek ekle',
      })
    ).toBeInTheDocument();
  });

  it('should support keyboard interaction', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button onClick={onClick}>
        Başlat
      </Button>
    );

    await user.tab();

    expect(
      screen.getByRole('button')
    ).toHaveFocus();

    await user.keyboard('{Enter}');

    expect(onClick).toHaveBeenCalledTimes(1);

    await user.keyboard(' ');

    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
