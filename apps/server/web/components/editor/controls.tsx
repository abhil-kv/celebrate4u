'use client';

// Small form controls shared by the editor panels. All are labelled and keyboard operable.

import { useEffect, useId, useState, type ReactNode } from 'react';
import { isHexColor, normHex, toColorInput } from '@/lib/editor/color';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';

export const fieldInputClass =
  'w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100';

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-medium text-gray-600 dark:text-gray-400"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-red-700 dark:text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      ) : null}
    </div>
  );
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="space-y-3 border-b border-gray-100 pb-4 dark:border-gray-800"
    >
      <h3
        id={id}
        className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
      >
        {title}
      </h3>
      {children}
    </section>
  );
}

export function TextField({
  label,
  value,
  onChange,
  maxLength,
  type = 'text',
  hint,
  error,
  disabled,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  type?: 'text' | 'date' | 'time' | 'url';
  hint?: string;
  error?: string | null;
  disabled?: boolean;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id} hint={hint} error={error}>
      <input
        id={id}
        type={type}
        value={value}
        maxLength={maxLength}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={fieldInputClass}
      />
    </Field>
  );
}

/** Number input that only commits values inside [min, max]; otherwise shows a range hint. */
export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  onCommit,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onCommit: (value: number) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const { s, format } = useEditorStrings();
  const [draft, setDraft] = useState(String(value));
  const [invalid, setInvalid] = useState(false);

  // Follow external changes (undo, selecting another element).
  useEffect(() => {
    setDraft(String(value));
    setInvalid(false);
  }, [value]);

  return (
    <Field
      label={label}
      htmlFor={id}
      error={invalid ? format(s.rangeHint, { min, max }) : null}
    >
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={draft}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = Number(e.target.value);
          if (e.target.value.trim() === '' || !Number.isFinite(n) || n < min || n > max) {
            setInvalid(true);
            return;
          }
          setInvalid(false);
          onCommit(n);
        }}
        onBlur={() => {
          setDraft(String(value));
          setInvalid(false);
        }}
        className={fieldInputClass}
      />
    </Field>
  );
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={fieldInputClass}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function ToggleButton({
  pressed,
  onClick,
  label,
  disabled,
  children,
  className = '',
}: {
  pressed: boolean;
  onClick: () => void;
  label: string;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 disabled:cursor-not-allowed disabled:opacity-50 ${
        pressed
          ? 'border-purple-600 bg-purple-600 text-white'
          : 'border-gray-300 bg-white text-gray-700 hover:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200'
      } ${className}`}
    >
      {children}
    </button>
  );
}

/** Colour swatches plus a native picker and a hex input. Commits only valid hex values. */
export function ColorField({
  label,
  value,
  swatches,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  swatches: readonly string[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const { s } = useEditorStrings();
  const [hex, setHex] = useState(value);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    setHex(value);
    setInvalid(false);
  }, [value]);

  const unique = [...new Set(swatches.map(normHex))];
  const current = normHex(value);

  return (
    <fieldset className="space-y-2" disabled={disabled}>
      <legend className="text-xs font-medium text-gray-600 dark:text-gray-400">
        {label}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {unique.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`${label} ${c}`}
            aria-pressed={current === c}
            title={c}
            onClick={() => onChange(c)}
            style={{ background: c }}
            className={`h-6 w-6 rounded-full border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 ${
              current === c
                ? 'border-purple-600 ring-2 ring-purple-600 ring-offset-1'
                : 'border-gray-300 dark:border-gray-600'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label}: ${s.customColour}`}
          value={toColorInput(value)}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 cursor-pointer rounded border border-gray-300 bg-white p-0.5 dark:border-gray-700"
        />
        <input
          type="text"
          aria-label={`${label}: ${s.hexValue}`}
          aria-invalid={invalid || undefined}
          value={hex}
          maxLength={9}
          spellCheck={false}
          onChange={(e) => {
            const next = e.target.value;
            setHex(next);
            if (isHexColor(next)) {
              setInvalid(false);
              onChange(next);
            } else {
              setInvalid(true);
            }
          }}
          onBlur={() => {
            setHex(value);
            setInvalid(false);
          }}
          className={`${fieldInputClass} font-mono`}
        />
      </div>
      {invalid && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-400">
          {s.hexInvalid}
        </p>
      )}
    </fieldset>
  );
}
