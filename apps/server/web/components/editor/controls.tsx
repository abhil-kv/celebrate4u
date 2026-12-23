'use client';

// Small form controls shared by the editor panels. All are labelled and keyboard operable.

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { isHexColor, normHex, toColorInput } from '@/lib/editor/color';
import { loadFontPreviews } from '@/lib/fonts';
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

const fontStack = (family: string) => `'${family}', sans-serif`;

/**
 * Font picker whose options are each drawn in their own typeface. A custom listbox rather than a
 * native <select>, because browsers (Safari in particular) ignore font styling on <option>.
 */
export function FontSelectField({
  label,
  value,
  families,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  families: readonly string[];
  onChange: (family: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(
    null,
  );
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const openList = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    // Flip above the button when there is little room below.
    const top =
      spaceBelow < 260 && rect.top > spaceBelow
        ? Math.max(8, rect.top - 264)
        : rect.bottom + 4;
    setPos({ top, left: rect.left, width: rect.width });
    setActive(Math.max(0, families.indexOf(value)));
    setOpen(true);
    loadFontPreviews(families);
  };
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };
  const choose = (family: string) => {
    if (family !== value) onChange(family);
    close(true);
  };

  // Close on outside click, resize, or scrolling anything but the list itself.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!listRef.current?.contains(t) && !buttonRef.current?.contains(t))
        setOpen(false);
    };
    const onScroll = (e: Event) => {
      if (!listRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onResize = () => setOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  // Keep the active option visible.
  useEffect(() => {
    if (!open) return;
    (listRef.current?.children[active] as HTMLElement | undefined)?.scrollIntoView({
      block: 'nearest',
    });
  }, [open, active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    const last = families.length - 1;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((a) => Math.min(last, a + 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case 'Home':
        e.preventDefault();
        setActive(0);
        break;
      case 'End':
        e.preventDefault();
        setActive(last);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(families[active]!);
        break;
      case 'Escape':
        e.preventDefault();
        close(true);
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  return (
    <Field label={label} htmlFor={id}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={onKeyDown}
        className={`${fieldInputClass} flex items-center justify-between gap-2 text-left`}
      >
        <span className="truncate" style={{ fontFamily: fontStack(value) }}>
          {value}
        </span>
        <span aria-hidden="true" className="text-xs text-gray-500">
          ▾
        </span>
      </button>
      {open && pos ? (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          style={{ position: 'fixed', top: pos.top, left: pos.left, width: pos.width }}
          className="z-50 max-h-64 overflow-auto rounded-md border border-gray-300 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800"
        >
          {families.map((f, i) => (
            <li
              key={f}
              role="option"
              aria-selected={f === value}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(f)}
              style={{ fontFamily: fontStack(f) }}
              className={`cursor-pointer truncate px-3 py-1.5 text-base text-gray-900 dark:text-gray-100 ${
                i === active ? 'bg-purple-100 dark:bg-purple-900/40' : ''
              } border-l-2 ${f === value ? 'border-purple-600' : 'border-transparent'}`}
            >
              {f}
            </li>
          ))}
        </ul>
      ) : null}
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
