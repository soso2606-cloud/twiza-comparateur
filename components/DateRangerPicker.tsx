'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
}

const MOIS = [
  'Janvier', 'F\u00e9vrier', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Ao\u00fbt', 'Septembre', 'Octobre', 'Novembre', 'D\u00e9cembre',
];
const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function toISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export default function DateRangePicker({ startDate, endDate, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => {
    const base = startDate ? new Date(startDate) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Lundi = 0 ... Dimanche = 6
  const startOffset = (firstDay.getDay() + 6) % 7;

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  function handleDayClick(day: Date) {
    if (day < today) return;
    const iso = toISO(day);

    if (!startDate || (startDate && endDate)) {
      onChange(iso, '');
    } else if (iso < startDate) {
      onChange(iso, '');
    } else {
      onChange(startDate, iso);
      setOpen(false);
    }
  }

  function isInRange(day: Date): boolean {
    if (!startDate || !endDate) return false;
    const iso = toISO(day);
    return iso > startDate && iso < endDate;
  }

  function isSelected(day: Date): boolean {
    const iso = toISO(day);
    return iso === startDate || iso === endDate;
  }

  const label =
    startDate && endDate
      ? `${startDate} \u2192 ${endDate}`
      : startDate
      ? `${startDate} \u2192 ...`
      : 'S\u00e9lectionner les dates';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition text-left"
      >
        <CalendarIcon size={18} className="text-amber-500 shrink-0" />
        <span className={startDate ? 'text-white' : 'text-gray-500'}>{label}</span>
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-80 bg-gray-900 border border-amber-500/20 rounded-xl p-4 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => setViewMonth(new Date(year, month - 1, 1))}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-white font-light">
              {MOIS[month]} {year}
            </span>
            <button
              type="button"
              onClick={() => setViewMonth(new Date(year, month + 1, 1))}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {JOURS.map((j, i) => (
              <div key={i} className="text-center text-xs text-gray-500">
                {j}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (!day) return <div key={i} />;
              const disabled = day < today;
              const selected = isSelected(day);
              const inRange = isInRange(day);
              return (
                <button
                  type="button"
                  key={i}
                  disabled={disabled}
                  onClick={() => handleDayClick(day)}
                  className={`h-9 rounded-lg text-sm transition ${
                    disabled
                      ? 'text-gray-700 cursor-not-allowed'
                      : selected
                      ? 'bg-amber-500 text-black font-semibold'
                      : inRange
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full mt-4 text-sm text-amber-500 hover:text-amber-400 transition"
          >
            Fermer
          </button>
        </div>
      )}
    </div>
  );
}