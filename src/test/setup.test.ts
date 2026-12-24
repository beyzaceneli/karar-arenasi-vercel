
import {
  describe,
  it,
  expect,
} from 'vitest';

describe('Test environment', () => {
  it('should support basic assertions', () => {
    expect(2 + 2).toBe(4);
  });

  it('should provide a DOM environment', () => {
    const element = document.createElement('div');

    element.textContent = 'Karar Arenası';

    expect(element).toHaveTextContent(
      'Karar Arenası'
    );
  });

  it('should support localStorage', () => {
    localStorage.setItem(
      'test-key',
      'Karar Arenası'
    );

    expect(
      localStorage.getItem('test-key')
    ).toBe('Karar Arenası');
  });

  it('should clean localStorage between tests', () => {
    expect(
      localStorage.getItem('test-key')
    ).toBeNull();
  });
});
