import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatEditorialDate,
  getLocalISODate,
  isValidISODate,
  parseLocalDate,
} from '../../utils/dateUtils';

export interface EditorialDatePickerProps {
  id?: string;
  value: string;
  onChange: (isoDate: string) => void;
  label?: string;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  showWeekday?: boolean;
  yearRange?: [number, number];
  error?: string;
  disabled?: boolean;
  required?: boolean;
  variant?: 'input' | 'hero-cell';
  emptySubtext?: string;
  durationBadge?: string;
  className?: string;
  onBeforeOpen?: () => void;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toISO(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const EditorialDatePicker: React.FC<EditorialDatePickerProps> = ({
  id,
  value,
  onChange,
  label,
  placeholder = 'Select date',
  minDate,
  maxDate,
  showWeekday = false,
  yearRange,
  error,
  disabled = false,
  required = false,
  variant = 'input',
  emptySubtext,
  durationBadge,
  className = '',
  onBeforeOpen,
}) => {
  const [today] = useState(() => getLocalISODate(0));
  const currentYear = Number(today.slice(0, 4));

  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 308,
  });

  // Resolve initial month/year view from value, minDate, maxDate, or today
  const getInitialView = useCallback(() => {
    const candidate =
      (value && isValidISODate(value) ? value : '') ||
      (minDate && isValidISODate(minDate) && minDate > today ? minDate : '') ||
      (maxDate && isValidISODate(maxDate) && maxDate < today ? maxDate : '') ||
      today;
    const parsed = parseLocalDate(candidate) ?? new Date();
    return { year: parsed.getFullYear(), month: parsed.getMonth() };
  }, [value, minDate, maxDate, today]);

  const [viewYear, setViewYear] = useState(() => getInitialView().year);
  const [viewMonth, setViewMonth] = useState(() => getInitialView().month);

  const [minYear, maxYear] = useMemo<[number, number]>(() => {
    if (yearRange) return yearRange;
    const parsedMin = minDate ? parseLocalDate(minDate)?.getFullYear() : undefined;
    const parsedMax = maxDate ? parseLocalDate(maxDate)?.getFullYear() : undefined;
    const start = parsedMin ?? currentYear - 5;
    const end = parsedMax ?? Math.max(start, currentYear + 10);
    return [start, Math.max(start, end)];
  }, [yearRange, minDate, maxDate, currentYear]);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = minYear; y <= maxYear; y++) list.push(y);
    return list;
  }, [minYear, maxYear]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(308, vw - 24);
    const estHeight = 352;
    let left = rect.left;
    if (left + width > vw - 12) left = vw - width - 12;
    if (left < 12) left = 12;
    let top = rect.bottom + 6;
    if (rect.bottom + estHeight > vh && rect.top > estHeight * 0.6) {
      top = Math.max(12, rect.top - estHeight - 6);
    }
    setCoords({ top, left, width });
  }, []);

  const handleToggle = () => {
    if (disabled) return;
    if (!open) {
      onBeforeOpen?.();
      const init = getInitialView();
      setViewYear(Math.min(Math.max(init.year, minYear), maxYear));
      setViewMonth(init.month);
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handleViewportChange = () => updatePosition();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open, updatePosition]);

  const isDateDisabled = (iso: string): boolean => {
    if (minDate && isValidISODate(minDate) && iso < minDate) return true;
    if (maxDate && isValidISODate(maxDate) && iso > maxDate) return true;
    return false;
  };

  const daysGrid = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; iso: string } | null> = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: toISO(viewYear, viewMonth, d) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const canGoPrev =
    viewYear > minYear || (viewYear === minYear && viewMonth > 0);
  const canGoNext =
    viewYear < maxYear || (viewYear === maxYear && viewMonth < 11);

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (iso: string) => {
    if (isDateDisabled(iso)) return;
    onChange(iso);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const isTodaySelectable = !isDateDisabled(today);
  const formatted = formatEditorialDate(value);

  const popoverContent =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={label ? `Choose ${label}` : 'Choose date'}
            data-lenis-prevent
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: coords.width,
              zIndex: 9999,
            }}
            className="rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-[#141517] dark:text-[#F4F3EF] shadow-xl p-3.5 select-none"
          >
            {/* Header: Prev, Month Select, Year Select, Next */}
            <div className="flex items-center justify-between gap-1.5 mb-3">
              <button
                type="button"
                onClick={handlePrevMonth}
                disabled={!canGoPrev}
                aria-label="Previous month"
                className="w-8 h-8 rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] flex items-center justify-center hover:bg-[#F6F5F0] dark:hover:bg-[#272724] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 flex-1 min-w-0 justify-center">
                <select
                  aria-label="Select month"
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="h-8 px-2 rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-xs font-medium text-[#141517] dark:text-[#F4F3EF] focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2] cursor-pointer"
                >
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={m} value={idx} className="bg-white dark:bg-[#1C1C1A]">
                      {m}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Select year"
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="h-8 px-2 rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-xs font-medium text-[#141517] dark:text-[#F4F3EF] tabular-nums focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2] cursor-pointer"
                >
                  {years.map((y) => (
                    <option key={y} value={y} className="bg-white dark:bg-[#1C1C1A]">
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                disabled={!canGoNext}
                aria-label="Next month"
                className="w-8 h-8 rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] flex items-center justify-center hover:bg-[#F6F5F0] dark:hover:bg-[#272724] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Weekday labels */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {WEEKDAY_SHORT.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[10px] font-semibold uppercase tracking-[0.08em] text-[#575652] dark:text-neutral-400 py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Day grid */}
            <div className="grid grid-cols-7 gap-1">
              {daysGrid.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="h-8" />;
                }
                const dayDisabled = isDateDisabled(cell.iso);
                const isSelected = value === cell.iso;
                const isToday = cell.iso === today;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={dayDisabled}
                    onClick={() => handleSelectDay(cell.iso)}
                    aria-label={formatEditorialDate(cell.iso).fullDate}
                    aria-pressed={isSelected}
                    className={`relative h-8 rounded-[4px] text-xs tabular-nums transition-colors ${
                      dayDisabled
                        ? 'opacity-30 cursor-not-allowed text-[#575652] dark:text-neutral-500'
                        : isSelected
                          ? 'bg-[#141517] text-[#F6F5F0] dark:bg-[#F6F5F0] dark:text-[#141517] font-semibold cursor-pointer'
                          : isToday
                            ? 'border border-[#0F2942] dark:border-[#8FA8C2] text-[#141517] dark:text-[#F4F3EF] font-semibold hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer'
                            : 'text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer'
                    }`}
                  >
                    {cell.day}
                    {isToday && !isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#0F2942] dark:bg-[#8FA8C2]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="mt-3 pt-2.5 border-t border-[#E2DFD7] dark:border-[#2B2A27] flex items-center justify-between">
              <button
                type="button"
                disabled={!isTodaySelectable}
                onClick={() => handleSelectDay(today)}
                className="text-xs font-medium text-[#0F2942] dark:text-[#8FA8C2] hover:underline disabled:opacity-35 disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
              >
                Today &middot; {formatEditorialDate(today).shortDate}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-2.5 py-1 rounded-[4px] text-[11px] font-medium border border-[#D4D2CA] dark:border-[#32322E] text-[#575652] dark:text-neutral-300 hover:bg-[#F6F5F0] dark:hover:bg-[#272724] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  if (variant === 'hero-cell') {
    return (
      <div className={`relative ${className}`}>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={handleToggle}
          className="w-full h-full text-left px-3.5 py-3 hover:bg-[#F6F5F0]/70 dark:hover:bg-[#1C1C1A] transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0F2942] dark:focus-visible:ring-[#8FA8C2]"
        >
          <span className="flex items-center justify-between gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
            <span className="inline-flex items-center gap-1 truncate">
              {label}
              <ChevronDown className="w-3 h-3 shrink-0" />
            </span>
            {durationBadge && (
              <span className="px-1.5 py-0.5 rounded-[4px] bg-[#EAE8E1] dark:bg-[#2B2A27] text-[9px] font-semibold tracking-normal normal-case text-[#141517] dark:text-[#F4F3EF] tabular-nums shrink-0">
                {durationBadge}
              </span>
            )}
          </span>
          {value && isValidISODate(value) ? (
            <>
              <span className="block font-display text-base font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums mt-0.5">
                {formatted.shortDate}
              </span>
              <span className="block text-xs text-[#575652] dark:text-neutral-400 truncate mt-0.5">
                {formatted.weekday}
              </span>
            </>
          ) : (
            <span className="block text-xs text-[#575652] dark:text-neutral-400 mt-1.5 leading-snug">
              {emptySubtext || placeholder}
            </span>
          )}
        </button>
        {popoverContent}
      </div>
    );
  }

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400 mb-1.5"
        >
          {label}
          {required && <span className="ml-0.5">*</span>}
        </label>
      )}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={Boolean(error)}
        onClick={handleToggle}
        className={`w-full h-11 px-3.5 rounded-[4px] border text-left text-sm inline-flex items-center justify-between gap-2 transition-colors ${
          disabled
            ? 'border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-[#575652] dark:text-neutral-300 cursor-default'
            : error
              ? 'border-red-500/60 bg-[#F6F5F0] dark:bg-[#141413] text-[#141517] dark:text-[#F4F3EF] hover:border-red-500 cursor-pointer'
              : 'border-[#D4D2CA] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-[#141517] dark:text-[#F4F3EF] hover:border-[#141517] dark:hover:border-neutral-500 focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2] cursor-pointer'
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Calendar className="w-4 h-4 text-[#0F2942] dark:text-[#8FA8C2] shrink-0" />
          <span
            className={`truncate tabular-nums ${
              value ? 'font-medium' : 'text-[#575652] dark:text-neutral-500'
            }`}
          >
            {value
              ? showWeekday && formatted.weekday
                ? `${formatted.shortDate} · ${formatted.weekday}`
                : formatted.shortDate
              : placeholder}
          </span>
        </span>
        {!disabled && (
          <ChevronDown
            className={`w-4 h-4 text-[#575652] dark:text-neutral-400 shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        )}
      </button>
      {error && (
        <p role="alert" className="mt-1.5 text-[11px] font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {popoverContent}
    </div>
  );
};
