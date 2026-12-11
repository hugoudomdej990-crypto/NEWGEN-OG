import React, { useRef } from 'react';
import { BG_THEMES, DEPARTMENTS } from '../data/defaults';
import { DepartmentId, Role, ThemeKey } from '../types';
import { compressImageFile, isImageFile } from '../utils/image';

interface CouncilPreviewSectionProps {
  theme: ThemeKey;
  role: Role;
  councilQrUrl: string;
  isFocusedRing?: boolean;
  onOpenCouncilPage: (deptId?: DepartmentId) => void;
  onOpenAddMember: () => void;
  onUploadCouncilQr: (dataUrl: string) => void;
  onRequireQrAuth: () => void;
}

export const CouncilPreviewSection: React.FC<CouncilPreviewSectionProps> = ({
  theme,
  role,
  councilQrUrl,
  isFocusedRing,
  onOpenCouncilPage,
  onOpenAddMember,
  onUploadCouncilQr,
  onRequireQrAuth,
}) => {
  const qrInputRef = useRef<HTMLInputElement>(null);
  const themeConfig = BG_THEMES[theme];
  const canEditCouncil = role === 'council' || role === 'president' || role === 'admin';
  const canEditQR = role === 'president' || role === 'admin';

  const handleQrButtonClick = () => {
    if (!canEditQR) {
      onRequireQrAuth();
      return;
    }
    qrInputRef.current?.click();
  };

  const handleQrFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isImageFile(file)) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDimension: 600, quality: 0.85 });
      onUploadCouncilQr(dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  return (
    <section
      id="council"
      className={`${themeConfig.councilClass} ${isFocusedRing ? 'ring-2 ring-light-primary' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-lg">
          <div>
            <h2
              className={`font-headline text-headline-lg-mobile md:text-headline-lg mb-gutter-xs font-animate ${
                themeConfig.isDark ? 'text-dark-on-surface' : 'text-light-on-surface'
              }`}
            >
              ทำเนียบสภานักเรียน TNW
            </h2>
            <p
              className={`font-body text-body-md ${
                themeConfig.isDark ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
              }`}
            >
              แบ่งเป็น 4 ฝ่ายหลัก — กดเลือกฝ่ายเพื่อเข้าสู่หน้าทำเนียบสภานักเรียนและดูรูปเต็มตัวของสมาชิกแต่ละคน
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => onOpenCouncilPage()}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg shadow-sm hover:brightness-95 active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                open_in_new
              </span>
              <span>เปิดหน้าทำเนียบสภา</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddMember}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg shadow-sm hover:opacity-90 active:scale-95 transition-transform duration-state-change whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {canEditCouncil ? 'person_add' : 'lock'}
              </span>
              <span>{canEditCouncil ? 'เพิ่มรายชื่อสภา' : 'เพิ่มรายชื่อสภา (เฉพาะสภา)'}</span>
            </button>
          </div>
        </div>

        {/* 4 Department Group Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md mb-gutter-lg">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => onOpenCouncilPage(dept.id)}
              className="group text-left rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-md ring-1 ring-light-outline-variant/60 hover:border-light-primary hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between gap-gutter-md cursor-pointer"
            >
              <div className="w-12 h-12 rounded-lg bg-light-primary-container text-light-on-primary-container shadow-sm flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  {dept.icon}
                </span>
              </div>
              <div>
                <h3 className="font-title text-title-lg text-light-on-surface group-hover:text-light-primary font-animate">
                  {dept.id}
                </h3>
                <p className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs">
                  {dept.shortDesc}
                </p>
              </div>
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary">
                ดูสมาชิกในฝ่าย{' '}
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  arrow_forward
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* Council Official LINE QR Code Box */}
        <div className="mt-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-md ring-1 ring-light-outline-variant/60 flex flex-col md:flex-row items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-lg">
            <div className="w-28 h-28 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col items-center justify-center overflow-hidden shrink-0">
              {councilQrUrl ? (
                <img
                  src={councilQrUrl}
                  alt="LINE QR Code สภานักเรียน"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <span className="material-symbols-outlined text-headline-lg text-light-secondary" aria-hidden="true">
                    qr_code_2
                  </span>
                  <span className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs">
                    รอ QR Code
                  </span>
                </>
              )}
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="inline-flex items-center gap-gutter-xs self-start px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                LINE OFFICIAL สภานักเรียน
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface">
                สแกน QR Code เพิ่มเพื่อน LINE สภานักเรียน TNW
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                อัปเดตข่าวสารและติดต่อสภานักเรียนได้โดยตรง • เฉพาะ{' '}
                <span className="font-label text-light-on-surface">admin NEW GEN TNW</span> และ{' '}
                <span className="font-label text-light-on-surface">ประธานสภา</span> เท่านั้นที่ใส่/เปลี่ยน QR Code ได้
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <input
              ref={qrInputRef}
              type="file"
              accept="image/*"
              onChange={handleQrFileChange}
              className="sr-only"
            />
            <button
              type="button"
              onClick={handleQrButtonClick}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg shadow-sm hover:opacity-90 active:scale-95 transition-transform duration-state-change whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {canEditQR ? 'upload' : 'lock'}
              </span>
              <span>{councilQrUrl ? 'เปลี่ยน QR Code' : 'ใส่ QR Code ไลน์สภา'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
