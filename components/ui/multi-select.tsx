import React, { useState } from 'react';

const CustomMultiSelect = ({ options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState([]);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleOptionClick = (option) => {
    const isSelected = selectedOptions.some(item => item.value === option.value);
    if (isSelected) {
      setSelectedOptions(selectedOptions.filter(item => item.value !== option.value));
    } else {
      setSelectedOptions([...selectedOptions, option]);
    }
    onChange(selectedOptions); // Notify parent component of change
  };

  return (
    <div className="custom-multiselect">
      <div className="dropdown-trigger" onClick={toggleDropdown}>
        {selectedOptions.length > 0 ? selectedOptions.map(o => o.label).join(', ') : 'Select options'}
      </div>
      {isOpen && (
        <ul className="options-list">
          {options.map((option) => (
            <li
              key={option.value}
              className={`option-item ${selectedOptions.some(item => item.value === option.value) ? 'selected' : ''}`}
              onClick={() => handleOptionClick(option)}
            >
              {/* Custom content for each option */}
              <span>{option.label}</span>
              {/* Add custom elements like icons, images, etc. */}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CustomMultiSelect;