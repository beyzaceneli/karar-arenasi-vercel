
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Input from './Input';

describe('Input', () => {
  it('should render an input element', () => {
    render(<Input />);

    expect(
      screen.getByRole('textbox')
    ).toBeInTheDocument();
  });

  it('should render placeholder text', () => {
    render(
      <Input placeholder="Bir seçenek yaz..." />
    );

    expect(
      screen.getByPlaceholderText(
        'Bir seçenek yaz...'
      )
    ).toBeInTheDocument();
  });

  it('should render a label', () => {
    render(
      <Input label="Seçenek" />
    );

    expect(
      screen.getByLabelText('Seçenek')
    ).toBeInTheDocument();
  });

  it('should display the provided value', () => {
    render(
      <Input value="Pizza" readOnly />
    );

    expect(
      screen.getByRole('textbox')
    ).toHaveValue('Pizza');
  });

  it('should handle user input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Input onChange={onChange} />
    );

    const input = screen.getByRole('textbox');

    await user.type(input, 'Pizza');

    expect(input).toHaveValue('Pizza');
    expect(onChange).toHaveBeenCalledTimes(5);
  });

  it('should support disabled state', () => {
    render(<Input disabled />);

    expect(
      screen.getByRole('textbox')
    ).toBeDisabled();
  });

  it('should support readonly state', () => {
    render(<Input readOnly />);

    expect(
      screen.getByRole('textbox')
    ).toHaveAttribute('readonly');
  });

  it('should render an error message', () => {
    render(
      <Input error="Lütfen bir seçenek gir." />
    );

    expect(
      screen.getByText(
        'Lütfen bir seçenek gir.'
      )
    ).toBeInTheDocument();
  });

  it('should mark invalid input accessibly', () => {
    render(
      <Input error="Geçersiz seçenek" />
    );

    expect(
      screen.getByRole('textbox')
    ).toHaveAttribute('aria-invalid', 'true');
  });

  it('should associate the error with the input', () => {
    render(
      <Input error="Geçersiz seçenek" />
    );

    expect(
      screen.getByRole('textbox')
    ).toHaveAccessibleDescription(
      'Geçersiz seçenek'
    );
  });

  it('should not mark a valid input as invalid', () => {
    render(<Input />);

    expect(
      screen.getByRole('textbox')
    ).not.toHaveAttribute(
      'aria-invalid',
      'true'
    );
  });

  it('should support maximum character length', async () => {
    const user = userEvent.setup();

    render(<Input maxLength={5} />);

    const input = screen.getByRole('textbox');

    await user.type(input, 'Hamburger');

    expect(input).toHaveValue('Hambu');
  });

  it('should support keyboard focus', async () => {
    const user = userEvent.setup();

    render(<Input />);

    await user.tab();

    expect(
      screen.getByRole('textbox')
    ).toHaveFocus();
  });

  it('should generate unique input ids', () => {
    render(
      <>
        <Input label="Birinci seçenek" />
        <Input label="İkinci seçenek" />
      </>
    );

    const firstInput = screen.getByLabelText(
      'Birinci seçenek'
    );

    const secondInput = screen.getByLabelText(
      'İkinci seçenek'
    );

    expect(firstInput.id).toBeTruthy();
    expect(secondInput.id).toBeTruthy();

    expect(firstInput.id).not.toBe(
      secondInput.id
    );
  });

  it('should forward native input attributes', () => {
    render(
      <Input
        name="option"
        autoComplete="off"
        enterKeyHint="done"
      />
    );

    const input = screen.getByRole('textbox');

    expect(input).toHaveAttribute(
      'name',
      'option'
    );

    expect(input).toHaveAttribute(
      'autocomplete',
      'off'
    );

    expect(input).toHaveAttribute(
      'enterkeyhint',
      'done'
    );
  });
});
