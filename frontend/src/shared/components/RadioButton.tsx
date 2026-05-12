import React from 'react';

interface RadioOptionProps {
  label: string;
  value: number | string;
  selectedValue: number | string;
  onChange: (value: number | string) => void;
  disabled?: boolean;
}


/**
 * Componente: RadioButton
 * Responsabilidad: Input tipo radio estilizado para la selección de opciones.
 */
export function RadioButton({
  label,
  value,
  selectedValue,
  onChange,
  disabled = false,
}: RadioOptionProps) {
  const isSelected = selectedValue === value;

  return (
    <label className={`flex items-center ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
      <input
        type="radio"
        name={`radio-${label}`}
        value={value}
        checked={isSelected}
        onChange={(e) => !disabled && onChange(isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value))}
        className="hidden"
        disabled={disabled}
      />
      <div
        className={`
          px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200
          ${isSelected
            ? 'bg-[#00aec7] text-white shadow-md border border-[#00aec7]'
            : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
          }
          ${disabled ? 'bg-gray-200 text-gray-400 border-gray-300' : ''}
        `}
      >
        {label}
      </div>
    </label>
  );
}

