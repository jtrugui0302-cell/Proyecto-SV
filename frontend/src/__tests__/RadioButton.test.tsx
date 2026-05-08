import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { RadioButton } from '../shared/components/RadioButton';

describe('RadioButton', () => {
  const mockOnChange = jest.fn();

  test('debe renderizar el label correctamente', () => {
    render(
      <RadioButton
        label="Test Label"
        value="test-value"
        selectedValue=""
        onChange={mockOnChange}
      />
    );
    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });

  test('debe mostrar estado seleccionado cuando selectedValue coincide con value', () => {
    render(
      <RadioButton
        label="Test Label"
        value="test-value"
        selectedValue="test-value"
        onChange={mockOnChange}
      />
    );
    
    const input = screen.getByDisplayValue('test-value') as HTMLInputElement;
    expect(input.checked).toBe(true);
  });

  test('debe llamar a onChange al hacer click', () => {
    render(
      <RadioButton
        label="Test Label"
        value="test-value"
        selectedValue=""
        onChange={mockOnChange}
      />
    );

    fireEvent.click(screen.getByText('Test Label'));
    expect(mockOnChange).toHaveBeenCalledWith('test-value');
  });
});
