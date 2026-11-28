import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, Upload } from 'lucide-react';
import { getInitials } from '../utils/storage';

export function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  helper,
  readOnly = false,
  disabled = false,
  min,
  max,
  fullWidth = false,
  autoComplete = 'off',
  ...rest
}) {
  return (
    <div className={`form-group ${fullWidth ? 'full-width' : ''}`}>
      {label && (
        <label htmlFor={name} className="form-label">
          <span>{label}</span>
          {required && <span className="required">*</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        disabled={disabled}
        min={min}
        max={max}
        autoComplete={autoComplete}
        className={`form-control ${error ? 'has-error' : ''}`}
        {...rest}
      />
      {error ? (
        <span className="form-error">{error}</span>
      ) : (
        helper && <span className="form-helper">{helper}</span>
      )}
    </div>
  );
}

export function FormRadioGroup({
  label,
  name,
  value,
  onChange,
  options = [],
  required = false,
  error,
  fullWidth = false,
}) {
  return (
    <div className={`form-group ${fullWidth ? 'full-width' : ''}`}>
      {label && (
        <label className="form-label">
          <span>{label}</span>
          {required && <span className="required">*</span>}
        </label>
      )}
      <div className="radio-group-options" role="radiogroup" aria-label={label}>
        {options.map((opt) => {
          const optValue = typeof opt === 'object' ? opt.value : opt;
          const optLabel = typeof opt === 'object' ? opt.label : opt;
          const isChecked = value === optValue;
          return (
            <label
              key={optValue}
              className={`radio-option-label ${isChecked ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name={name}
                value={optValue}
                checked={isChecked}
                onChange={onChange}
                className="radio-option-input"
              />
              <span className="radio-option-text">{optLabel}</span>
            </label>
          );
        })}
      </div>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

export function FormSelect({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  required = false,
  error,
  disabled = false,
  fullWidth = false,
}) {
  return (
    <div className={`form-group ${fullWidth ? 'full-width' : ''}`}>
      {label && (
        <label htmlFor={name} className="form-label">
          <span>{label}</span>
          {required && <span className="required">*</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        disabled={disabled}
        className={`form-control ${error ? 'has-error' : ''}`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => {
          const optValue = typeof opt === 'object' ? opt.value : opt;
          const optLabel = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={optValue} value={optValue}>
              {optLabel}
            </option>
          );
        })}
      </select>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

export function FormTextarea({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  rows = 3,
  fullWidth = true,
}) {
  return (
    <div className={`form-group ${fullWidth ? 'full-width' : ''}`}>
      {label && (
        <label htmlFor={name} className="form-label">
          <span>{label}</span>
          {required && <span className="required">*</span>}
        </label>
      )}
      <textarea
        id={name}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={`form-control ${error ? 'has-error' : ''}`}
      />
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

export function ImageUploadField({
  label,
  name,
  value,
  fallbackText,
  onChangeUrl,
  onUploadDataUrl,
  placeholder = 'Paste image URL or upload file',
}) {
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="form-group full-width">
      {label && <label className="form-label">{label}</label>}
      <div className="image-upload-row">
        <div className="image-preview-circle">
          {value ? (
            <img src={value} alt={fallbackText || 'Preview'} />
          ) : (
            getInitials(fallbackText)
          )}
        </div>
        <div className="image-upload-inputs">
          <input
            type="text"
            name={name}
            value={value ?? ''}
            onChange={onChangeUrl}
            placeholder={placeholder}
            className="form-control"
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label className="file-upload-label">
              <Upload size={14} />
              <span>Upload Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>
            {value && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => onUploadDataUrl('')}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SearchableSelect({
  label,
  name,
  value,
  onSelect,
  onInputChange,
  options = [],
  placeholder = 'Type or select an option',
  required = false,
  error,
  fullWidth = false,
  allowCustom = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value]
  );

  const activeQuery = allowCustom ? value || '' : query;

  const filteredOptions = useMemo(() => {
    const q = activeQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.subLabel && opt.subLabel.toLowerCase().includes(q))
    );
  }, [options, activeQuery]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setQuery('');
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const displayValue = allowCustom
    ? value || ''
    : isOpen
      ? query
      : selectedOption
        ? selectedOption.label
        : value || '';

  return (
    <div
      className={`form-group ${fullWidth ? 'full-width' : ''}`}
      ref={containerRef}
    >
      {label && (
        <label htmlFor={name} className="form-label">
          <span>{label}</span>
          {required && <span className="required">*</span>}
        </label>
      )}

      <div className="searchable-select">
        <div className="searchable-select-input-wrap">
          <Search size={15} className="searchable-select-prefix-icon" />
          <input
            ref={inputRef}
            id={name}
            name={name}
            type="text"
            autoComplete="off"
            value={displayValue}
            placeholder={placeholder}
            aria-expanded={isOpen}
            aria-autocomplete="list"
            className={`form-control searchable-select-combobox ${
              error ? 'has-error' : ''
            }`}
            onFocus={() => {
              if (!allowCustom) setQuery('');
              setIsOpen(true);
            }}
            onChange={(e) => {
              const nextVal = e.target.value;
              setIsOpen(true);
              if (allowCustom) {
                onInputChange?.(nextVal);
              } else {
                setQuery(nextVal);
              }
            }}
          />
          <button
            type="button"
            tabIndex={-1}
            className="searchable-select-toggle-btn"
            aria-label={`Toggle ${label || name} options`}
            onClick={() => {
              setIsOpen((prev) => {
                const next = !prev;
                if (next) {
                  if (!allowCustom) setQuery('');
                  inputRef.current?.focus();
                }
                return next;
              });
            }}
          >
            <ChevronDown
              size={16}
              className={`searchable-select-chevron ${isOpen ? 'open' : ''}`}
            />
          </button>
        </div>

        {isOpen && (
          <div className="searchable-select-menu" role="listbox">
            <div className="searchable-select-list">
              {filteredOptions.length === 0 ? (
                <div className="searchable-select-empty">
                  {allowCustom
                    ? 'No existing match — continue typing to use this name'
                    : 'No matching records'}
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`searchable-select-option ${
                        isSelected ? 'selected' : ''
                      }`}
                      onClick={() => {
                        onSelect(opt);
                        setIsOpen(false);
                        setQuery('');
                      }}
                    >
                      <div className="searchable-select-option-text">
                        <span className="searchable-select-option-label">
                          {opt.label}
                        </span>
                        {opt.subLabel && (
                          <span className="searchable-select-option-sub">
                            {opt.subLabel}
                          </span>
                        )}
                      </div>
                      {isSelected && (
                        <Check size={15} className="searchable-select-check" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
