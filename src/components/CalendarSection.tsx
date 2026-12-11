import React from 'react';
import { THAI_MONTHS } from '../data/defaults';
import { CalendarEvent, Role } from '../types';

interface CalendarSectionProps {
  events: CalendarEvent[];
  currentYear: number;
  currentMonth: number;
  selectedDateStr: string;
  role: Role;
  isDarkTheme: boolean;
  isFocusedRing?: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (dateStr: string) => void;
  onOpenAddEvent: (dateStr?: string) => void;
  onDeleteEvent: (id: number) => void;
}

export function formatThaiDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d || !THAI_MONTHS[m - 1]) return dateStr;
  return `${d} ${THAI_MONTHS[m - 1]} ${y + 543}`;
}

export const CalendarSection: React.FC<CalendarSectionProps> = ({
  events,
  currentYear,
  currentMonth,
  selectedDateStr,
  role,
  isDarkTheme,
  isFocusedRing,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onOpenAddEvent,
  onDeleteEvent,
}) => {
  const canEditCouncil = role === 'council' || role === 'president' || role === 'admin';
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const selectedDayEvents = events.filter((e) => e.date === selectedDateStr);

  return (
    <section
      id="calendar"
      className={`py-section max-w-7xl mx-auto px-gutter-md md:px-page-margin animate-enter animate-delay-2 transition-shadow ${
        isFocusedRing ? 'ring-2 ring-light-primary rounded-xl' : ''
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
        <div>
          <h2
            className={`font-headline text-headline-lg-mobile md:text-headline-lg mb-gutter-xs font-animate ${
              isDarkTheme ? 'text-dark-on-surface' : 'text-light-on-surface'
            }`}
          >
            ปฏิทินกิจกรรมและวันนัดหมาย
          </h2>
          <p
            className={`font-body text-body-md ${
              isDarkTheme ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
            }`}
          >
            คลิกวันที่เพื่อดูเวลากิจกรรมและนัดหมาย • ผู้เยี่ยมชมสามารถดูตารางเวลาได้ตลอด 24 ชม. (เฉพาะสภานักเรียนเท่านั้นที่เพิ่มกิจกรรม/นัดหมายได้)
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onOpenAddEvent(selectedDateStr)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg shadow-sm hover:brightness-95 active:scale-95 transition-transform duration-state-change whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {canEditCouncil ? 'add_circle' : 'lock'}
            </span>
            <span>{canEditCouncil ? 'เพิ่มกิจกรรมใหม่' : 'เพิ่มกิจกรรม (เฉพาะสภา)'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Calendar Grid Card */}
        <div className="lg:col-span-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-md ring-1 ring-light-outline-variant/60">
          <div className="flex items-center justify-between gap-gutter-md mb-gutter-lg">
            <h3 className="font-title text-title-lg text-light-on-surface">
              {THAI_MONTHS[currentMonth]} {currentYear + 543}
            </h3>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={onPrevMonth}
                aria-label="เดือนก่อนหน้า"
                className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <button
                type="button"
                onClick={onNextMonth}
                aria-label="เดือนถัดไป"
                className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-gutter-xs text-center mb-gutter-sm">
            <span className="font-label text-label-sm text-light-error py-gutter-xs">อา.</span>
            <span className="font-label text-label-sm text-light-on-surface-variant py-gutter-xs">จ.</span>
            <span className="font-label text-label-sm text-light-on-surface-variant py-gutter-xs">อ.</span>
            <span className="font-label text-label-sm text-light-on-surface-variant py-gutter-xs">พ.</span>
            <span className="font-label text-label-sm text-light-on-surface-variant py-gutter-xs">พฤ.</span>
            <span className="font-label text-label-sm text-light-on-surface-variant py-gutter-xs">ศ.</span>
            <span className="font-label text-label-sm text-light-secondary py-gutter-xs">ส.</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-gutter-xs">
            {Array.from({ length: firstDay }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-14 md:h-16 rounded-md bg-light-surface-container-low/40" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = events.filter((e) => e.date === dateStr);
              const isSelected = dateStr === selectedDateStr;

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => onSelectDate(dateStr)}
                  className={`min-w-0 h-14 md:h-16 rounded-md p-gutter-xs flex flex-col items-center justify-between border overflow-hidden transition-transform duration-state-change active:scale-95 cursor-pointer ${
                    isSelected
                      ? 'bg-light-primary-container text-light-on-primary-container border-light-primary shadow-sm'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="font-mono text-mono-md tabular-nums">{day}</span>
                  {dayEvents.length > 0 ? (
                    <span
                      className={`px-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap max-w-full truncate ${
                        isSelected
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-light-primary-container text-light-on-primary-container'
                      }`}
                    >
                      <span className="sm:hidden">{dayEvents.length}</span>
                      <span className="hidden sm:inline">{dayEvents.length} กิจกรรม</span>
                    </span>
                  ) : (
                    <span className="h-4" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Events Panel */}
        <aside className="lg:col-span-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <div>
              <p className="font-body text-label-sm text-light-secondary">รายละเอียดกิจกรรม</p>
              <h3 className="font-title text-title-lg text-light-on-surface">
                {formatThaiDate(selectedDateStr)}
              </h3>
            </div>
            <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
              event_note
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {selectedDayEvents.length === 0 ? (
              <div className="rounded-lg bg-light-surface-container-low p-gutter-md text-center flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
                  event_available
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  ไม่มีกิจกรรมหรือนัดหมายในวันนี้
                </p>
              </div>
            ) : (
              selectedDayEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <span
                        className={`inline-flex self-start px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                          ev.type === 'นัดหมาย'
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-primary-container text-light-on-primary-container'
                        }`}
                      >
                        {ev.type || 'กิจกรรม'}
                      </span>
                      <h4 className="font-title text-title-md text-light-on-surface text-balance">{ev.title}</h4>
                    </div>
                    {role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => onDeleteEvent(ev.id)}
                        aria-label="ลบกิจกรรม"
                        className="text-light-error hover:opacity-80 shrink-0 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md">delete</span>
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-gutter-xs text-light-primary font-label text-label-sm">
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      schedule
                    </span>
                    <span>{ev.time}</span>
                  </div>
                  <div className="flex items-center gap-gutter-xs text-light-on-surface-variant font-body text-label-sm">
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      location_on
                    </span>
                    <span>{ev.location}</span>
                  </div>
                </article>
              ))
            )}

            {canEditCouncil && (
              <button
                type="button"
                onClick={() => onOpenAddEvent(selectedDateStr)}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:brightness-95 active:scale-95 transition-transform cursor-pointer"
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  add_circle
                </span>
                <span>เพิ่มนัดหมาย / กิจกรรมวันนี้</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};
