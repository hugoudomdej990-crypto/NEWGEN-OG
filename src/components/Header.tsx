import React, { useEffect, useRef, useState } from 'react';
import { BG_THEMES, HERO_POSTER_URL } from '../data/defaults';
import { PageView, Role, ThemeKey } from '../types';

interface HeaderProps {
  page: PageView;
  role: Role;
  guestNickname: string;
  theme: ThemeKey;
  unreadInboxCount: number;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateCouncil: () => void;
  onOpenNicknameModal: () => void;
  onChangeTheme: (theme: ThemeKey) => void;
  onOpenSiteEdit: () => void;
  onOpenInbox: () => void;
  onLoginLogoutClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  page,
  role,
  guestNickname,
  theme,
  unreadInboxCount,
  onNavigateHome,
  onNavigateCouncil,
  onOpenNicknameModal,
  onChangeTheme,
  onOpenSiteEdit,
  onOpenInbox,
  onLoginLogoutClick,
}) => {
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const canEditCouncil = role === 'council' || role === 'president' || role === 'admin';

  useEffect(() => {
    const handleClickOutside = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleClickOutside);
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, []);

  const roleBadgeLabel =
    role === 'admin'
      ? 'admin NEW GEN TNW (แก้ไขได้ทั้งหมด)'
      : role === 'president'
      ? 'CEO (แก้ไข + ใส่ QR ได้)'
      : role === 'council'
      ? 'NEW GEN MEMBER'
      : guestNickname
      ? `ผู้เยี่ยมชม: ${guestNickname}`
      : 'ผู้เยี่ยมชม';

  const roleBadgeClass =
    role === 'guest'
      ? 'bg-light-secondary-container text-light-on-secondary-container'
      : 'bg-light-primary-container text-light-on-primary-container';

  return (
    <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top,0px)] bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigateHome('top')}
          className="flex items-center gap-gutter-sm group text-left shrink-0 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-md overflow-hidden border border-light-outline-variant bg-light-primary-container flex-shrink-0 transition-transform duration-state-change group-hover:scale-105 flex items-center justify-center">
            {!logoError ? (
              <img
                src={HERO_POSTER_URL}
                alt="โลโก้ NEW GEN TNW"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-display font-bold text-label-sm text-light-on-primary-container">TNW</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="font-title text-title-md text-light-on-surface tracking-tight whitespace-nowrap">
              NEW GEN TNW
            </span>
            <span className="font-body text-label-sm text-light-secondary whitespace-nowrap">
              สภานักเรียนยุคใหม่
            </span>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav aria-label="เมนูหลัก" className="hidden lg:flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigateHome('top')}
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            หน้าแรก
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('calendar')}
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            ปฏิทินกิจกรรม
          </button>
          <button
            type="button"
            onClick={onNavigateCouncil}
            aria-current={page === 'council' ? 'page' : undefined}
            className={`font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
              page === 'council'
                ? 'text-light-primary border-b-2 border-light-primary pb-gutter-xs'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            ทำเนียบสภานักเรียน
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('consultation')}
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            กล่องคำปรึกษาส่วนตัว
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('merch')}
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            กระเป๋าผ้า TNW
          </button>
        </nav>

        {/* Role Status, Guest Nickname, Theme Switcher & Admin Mode Toggle */}
        <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm relative shrink-0">
          <span
            role="status"
            className={`hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm shrink-0 whitespace-nowrap ${roleBadgeClass}`}
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              {role === 'guest' ? 'visibility' : 'verified_user'}
            </span>
            <span>{roleBadgeLabel}</span>
          </span>

          {role === 'guest' && (
            <button
              type="button"
              onClick={onOpenNicknameModal}
              aria-label="ตั้งชื่อเล่นผู้เยี่ยมชม"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high active:scale-95 transition-transform duration-state-change shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                face
              </span>
              <span className="hidden md:inline">{guestNickname || 'ตั้งชื่อเล่น'}</span>
            </button>
          )}

          {/* Theme Switcher Button */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setThemeMenuOpen((prev) => !prev)}
              aria-expanded={themeMenuOpen}
              aria-controls="theme-menu-popover"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high active:scale-95 transition-transform duration-state-change shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                palette
              </span>
              <span className="hidden sm:inline">{BG_THEMES[theme].label}</span>
            </button>

            {themeMenuOpen && (
              <div
                id="theme-menu-popover"
                className="absolute right-0 mt-gutter-sm w-52 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm shadow-xl z-50 flex flex-col gap-gutter-xs"
              >
                <p className="px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant">
                  เลือกสีธีมพื้นหลัง
                </p>
                {(Object.keys(BG_THEMES) as ThemeKey[]).map((key) => {
                  const t = BG_THEMES[key];
                  const active = theme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        onChangeTheme(key);
                        setThemeMenuOpen(false);
                      }}
                      className={`flex items-center gap-gutter-sm w-full px-gutter-sm py-gutter-xs rounded-md text-left font-label text-label-lg text-light-on-surface transition-colors cursor-pointer ${
                        active ? 'bg-light-primary-container/40 font-semibold' : 'hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full shrink-0 ${t.swatchClass}`} />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {canEditCouncil && (
            <button
              type="button"
              onClick={onOpenInbox}
              aria-label={`เปิดกล่องข้อความสภา (${unreadInboxCount} ข้อความใหม่)`}
              className="relative inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:brightness-95 active:scale-95 transition-transform duration-state-change shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                inbox
              </span>
              <span className="hidden sm:inline">กล่องข้อความ</span>
              {unreadInboxCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-error text-light-on-error font-mono text-label-sm tabular-nums">
                  {unreadInboxCount}
                </span>
              )}
            </button>
          )}

          {role === 'admin' && page === 'home' && (
            <button
              type="button"
              onClick={onOpenSiteEdit}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:brightness-95 active:scale-95 transition-transform duration-state-change shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                tune
              </span>
              <span className="hidden sm:inline">แก้ไขหน้าเว็บ</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLoginLogoutClick}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-90 active:scale-95 transition-transform duration-state-change shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {canEditCouncil ? 'lock_open' : 'lock'}
            </span>
            <span>{canEditCouncil ? 'ออกจากระบบ' : 'เข้าสู่ระบบ'}</span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Quick Navigation */}
      <nav
        aria-label="เมนูทางลัดมือถือ"
        className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-low/90 px-gutter-md py-gutter-xs flex items-center gap-gutter-xs overflow-x-auto no-scrollbar"
      >
        <button
          type="button"
          onClick={() => onNavigateHome('top')}
          className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer"
        >
          หน้าแรก
        </button>
        <button
          type="button"
          onClick={() => onNavigateHome('calendar')}
          className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer"
        >
          ปฏิทินกิจกรรม
        </button>
        <button
          type="button"
          onClick={onNavigateCouncil}
          className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer ${
            page === 'council'
              ? 'bg-light-primary-container text-light-on-primary-container'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
          }`}
        >
          ทำเนียบสภา
        </button>
        <button
          type="button"
          onClick={() => onNavigateHome('consultation')}
          className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer"
        >
          กล่องคำปรึกษา
        </button>
        <button
          type="button"
          onClick={() => onNavigateHome('merch')}
          className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer"
        >
          กระเป๋าผ้า TNW
        </button>
      </nav>
    </header>
  );
};
