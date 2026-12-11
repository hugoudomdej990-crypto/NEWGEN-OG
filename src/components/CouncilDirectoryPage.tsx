import React, { useRef, useState } from 'react';
import { BG_THEMES, DEPARTMENTS } from '../data/defaults';
import { CouncilMember, DepartmentId, Role, ThemeKey } from '../types';
import { compressImageFile, isImageFile } from '../utils/image';

interface CouncilDirectoryPageProps {
  theme: ThemeKey;
  role: Role;
  members: CouncilMember[];
  activeDept: DepartmentId | null;
  onSelectDept: (dept: DepartmentId | null) => void;
  onBackHome: () => void;
  onOpenAddMember: (defaultDept?: DepartmentId) => void;
  onOpenEditMember: (member: CouncilMember) => void;
  onDeleteMember: (id: number) => void;
  onUpdateMemberPhoto: (memberId: number, photoDataUrl: string) => void;
  onUpdateMemberPhotoPos: (memberId: number, posX: number, posY: number) => void;
  onCopyText: (text: string, msg: string) => void;
  onStartChat: (member: CouncilMember) => void;
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  asButton?: boolean;
}

const TiltCard: React.FC<TiltCardProps> = ({ children, className = '', onClick, asButton }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = ((0.5 - py) * 5.5).toFixed(2);
    const ry = ((px - 0.5) * 6.5).toFixed(2);
    el.classList.add('card-3d-active');
    el.style.setProperty('--rx', `${rx}deg`);
    el.style.setProperty('--ry', `${ry}deg`);
    el.style.setProperty('--ty', '-4px');
    el.style.setProperty('--sc', '1.008');
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-op', '1');
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--ty', '0px');
    el.style.setProperty('--sc', '1');
    el.style.setProperty('--glare-op', '0');
  };

  if (asButton) {
    return (
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick?.();
          }
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`card-3d cursor-pointer ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`card-3d ${className}`}
    >
      {children}
    </div>
  );
};

interface MemberShowcaseCardProps {
  member: CouncilMember;
  canEditCouncil: boolean;
  isAdmin: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onPhotoFile: (file: File) => void;
  onPhotoPosChange: (posX: number, posY: number) => void;
  onCopyText: (text: string, msg: string) => void;
  onStartChat: () => void;
}

const MemberShowcaseCard: React.FC<MemberShowcaseCardProps> = ({
  member,
  canEditCouncil,
  isAdmin,
  onEdit,
  onDelete,
  onPhotoFile,
  onPhotoPosChange,
  onCopyText,
  onStartChat,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [draggingPhoto, setDraggingPhoto] = useState(false);
  const [livePos, setLivePos] = useState<{ x: number; y: number } | null>(null);
  const latestPosRef = useRef<{ x: number; y: number } | null>(null);
  const dragStateRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const posX = livePos ? livePos.x : typeof member.posX === 'number' ? member.posX : 50;
  const posY = livePos ? livePos.y : typeof member.posY === 'number' ? member.posY : 20;

  const contacts = [
    member.phone
      ? {
          label: 'เบอร์โทร',
          val: member.phone,
          icon: 'call',
          badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
          mono: true,
        }
      : null,
    member.line
      ? {
          label: 'LINE',
          val: member.line,
          icon: 'chat_bubble',
          badgeClass: 'bg-light-primary-container text-light-on-primary-container',
          mono: true,
        }
      : null,
    member.ig
      ? {
          label: 'Instagram',
          val: member.ig,
          icon: 'photo_camera',
          badgeClass: 'bg-light-tertiary-container text-light-on-tertiary-container',
          mono: true,
        }
      : null,
    member.fb
      ? {
          label: 'Facebook',
          val: member.fb,
          icon: 'public',
          badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
          mono: false,
        }
      : null,
    member.tiktok
      ? {
          label: 'TikTok',
          val: member.tiktok,
          icon: 'music_note',
          badgeClass: 'bg-light-surface-container-high text-light-on-surface',
          mono: true,
        }
      : null,
    member.otherContact
      ? {
          label: 'ช่องทางอื่น',
          val: member.otherContact,
          icon: 'alternate_email',
          badgeClass: 'bg-light-surface-container-high text-light-on-surface',
          mono: false,
        }
      : null,
  ].filter(Boolean) as Array<{
    label: string;
    val: string;
    icon: string;
    badgeClass: string;
    mono: boolean;
  }>;

  const handleImagePointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (!canEditCouncil) return;
    setDraggingPhoto(true);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: posX,
      origY: posY,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on older iOS WebViews
    }
  };

  const handleImagePointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    if (!draggingPhoto || !dragStateRef.current) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    const nextX = Math.max(0, Math.min(100, Math.round(dragStateRef.current.origX + dx * 0.25)));
    const nextY = Math.max(0, Math.min(100, Math.round(dragStateRef.current.origY + dy * 0.25)));
    const next = { x: nextX, y: nextY };
    latestPosRef.current = next;
    setLivePos(next);
  };

  const handleImagePointerUp = () => {
    if (!draggingPhoto) return;
    setDraggingPhoto(false);
    const finalPos = latestPosRef.current || livePos;
    if (finalPos) {
      onPhotoPosChange(finalPos.x, finalPos.y);
      setLivePos(null);
      latestPosRef.current = null;
    }
    dragStateRef.current = null;
  };

  return (
    <TiltCard className="grid grid-cols-1 lg:grid-cols-12 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden ring-1 ring-light-outline-variant/60">
      {/* Left: Large Full-Body Photo Container + Studio Spotlight + Drag & Drop */}
      <div
        onDragOver={(e) => {
          if (!canEditCouncil) return;
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          setIsDragOver(false);
          if (!canEditCouncil) return;
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) onPhotoFile(file);
        }}
        className={`lg:col-span-5 relative h-96 lg:h-[28rem] bg-light-surface-container-low photo-spotlight border-b lg:border-b-0 lg:border-r border-light-outline-variant flex items-center justify-center overflow-hidden ${
          isDragOver ? 'ring-2 ring-light-primary' : ''
        }`}
      >
        {member.photo ? (
          <img
            src={member.photo}
            alt={`รูปเต็มตัวของ ${member.name}`}
            draggable={false}
            onPointerDown={handleImagePointerDown}
            onPointerMove={handleImagePointerMove}
            onPointerUp={handleImagePointerUp}
            onPointerCancel={handleImagePointerUp}
            style={{ objectPosition: `${posX}% ${posY}%` }}
            className={`w-full h-full object-contain bg-light-secondary-container/20 photo-draggable drop-shadow-md ${
              canEditCouncil ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-gutter-lg gap-gutter-sm">
            <div className="card-3d-lift w-28 h-28 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-display-lg-mobile" aria-hidden="true">
                accessibility_new
              </span>
            </div>
            <p className="font-label text-label-lg text-light-on-surface-variant">
              {canEditCouncil ? 'ลากรูปเต็มตัวมาวางที่นี่ หรือกดอัปโหลดรูป' : 'ยังไม่มีรูปเต็มตัว'}
            </p>
          </div>
        )}

        {canEditCouncil && (
          <div className="absolute bottom-gutter-sm inset-x-gutter-sm flex items-center justify-between gap-gutter-xs z-10">
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-inverse-surface/85 text-light-inverse-on-surface font-body text-label-sm shadow-sm">
              {member.photo ? 'ใช้นิ้วลากรูปเพื่อจัดตำแหน่งได้' : 'ลากรูปมาวางได้'}
            </span>
            <label className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm shadow-md cursor-pointer hover:brightness-95 active:scale-95 transition-transform">
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                add_a_photo
              </span>
              <span>{member.photo ? 'เปลี่ยนรูป' : 'ใส่รูปเต็มตัว'}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onPhotoFile(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        )}
      </div>

      {/* Right: Member Info + All Contact Apps */}
      <div className="lg:col-span-7 p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md justify-between">
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-start justify-between gap-gutter-sm">
            <div>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container/60 text-light-on-primary-container font-label text-label-sm shadow-xs mb-gutter-xs">
                {member.dept}
              </span>
              <h3 className="font-headline text-headline-md text-light-on-surface font-animate">
                {member.name}
              </h3>
              <p className="font-title text-title-md text-light-primary font-animate">{member.role}</p>
            </div>

            {canEditCouncil && (
              <div className="flex items-center gap-gutter-xs shrink-0">
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label="แก้ไข"
                  className="w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface inline-flex items-center justify-center hover:bg-light-surface-container-high shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-label-lg">edit</span>
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onDelete}
                    aria-label="ลบ"
                    className="w-9 h-9 rounded-full bg-light-error-container text-light-on-error-container inline-flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-label-lg">delete</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">{member.duty}</p>
          {member.bio && (
            <p className="rounded-lg bg-light-surface-container-low border border-light-outline-variant/60 px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface text-pretty shadow-xs">
              “{member.bio}”
            </p>
          )}
        </div>

        {/* All Contact Apps Grid */}
        <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-lg text-light-on-surface flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                contacts
              </span>
              <span>ช่องทางติดต่อทุกแอป</span>
            </span>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={onStartChat}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm shadow-xs hover:brightness-95 active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  chat
                </span>
                <span>แชทกับ {member.name.split(' ')[0]}</span>
              </button>
              {canEditCouncil && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  + แก้ไขช่องทางติดต่อ
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            {contacts.map((c) => (
              <div
                key={c.label}
                className="flex items-center justify-between gap-gutter-xs rounded-lg bg-light-surface-container-low border border-light-outline-variant/70 px-gutter-sm py-gutter-xs shadow-xs"
              >
                <div className="flex items-center gap-gutter-xs min-w-0">
                  <span
                    className={`w-7 h-7 rounded-md ${c.badgeClass} inline-flex items-center justify-center shadow-xs shrink-0`}
                  >
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      {c.icon}
                    </span>
                  </span>
                  <div className="min-w-0">
                    <div className="font-label text-label-sm text-light-on-surface-variant leading-tight">
                      {c.label}
                    </div>
                    <div
                      className={`${
                        c.mono ? 'font-mono text-mono-md' : 'font-body text-body-md'
                      } text-light-on-surface truncate`}
                    >
                      {c.val}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onCopyText(c.val, `คัดลอก ${c.label}: ${c.val} แล้ว`)}
                  className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-sm text-light-on-surface shrink-0 whitespace-nowrap transition-colors cursor-pointer"
                >
                  คัดลอก
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </TiltCard>
  );
};

export const CouncilDirectoryPage: React.FC<CouncilDirectoryPageProps> = ({
  theme,
  role,
  members,
  activeDept,
  onSelectDept,
  onBackHome,
  onOpenAddMember,
  onOpenEditMember,
  onDeleteMember,
  onUpdateMemberPhoto,
  onUpdateMemberPhotoPos,
  onCopyText,
  onStartChat,
}) => {
  const themeConfig = BG_THEMES[theme];
  const canEditCouncil = role === 'council' || role === 'president' || role === 'admin';
  const activeDeptInfo = DEPARTMENTS.find((d) => d.id === activeDept);
  const deptMembersList = activeDept ? members.filter((m) => m.dept === activeDept) : [];

  const handlePhotoFile = async (memberId: number, file: File) => {
    if (!isImageFile(file)) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDimension: 960, quality: 0.82 });
      onUpdateMemberPhoto(memberId, dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  return (
    <main className="relative flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-section">
      {/* Ambient Studio Lighting Orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-light-primary-container/35 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-light-secondary-container/40 blur-3xl" />
      </div>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl animate-enter">
        <div>
          <div className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm shadow-sm mb-gutter-sm">
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              groups
            </span>
            <span>โครงสร้างสภานักเรียน NEW GEN TNW</span>
          </div>
          <h1
            className={`font-display text-display-lg-mobile md:text-display-lg text-balance font-animate drop-shadow-sm ${
              themeConfig.isDark ? 'text-dark-on-surface' : 'text-light-on-surface'
            }`}
          >
            ทำเนียบสภานักเรียนแยกตามฝ่าย
          </h1>
          <p
            className={`font-body text-body-lg mt-gutter-xs max-w-prose ${
              themeConfig.isDark ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
            }`}
          >
            เลือกกลุ่มฝ่ายที่ต้องการเพื่อดูรายชื่อ หน้าที่ รูปภาพแบบเต็มตัว และช่องทางติดต่อของพี่ๆ สภา
            (สภาและแอดมินสามารถลากรูปมาวางหรือใช้นิ้วเลื่อนจัดตำแหน่งรูปได้)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg shadow-sm hover:bg-light-surface-container-high transition-colors whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>กลับหน้าหลัก</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAddMember(activeDept || undefined)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg shadow-md hover:opacity-90 active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {canEditCouncil ? 'person_add' : 'lock'}
            </span>
            <span>{canEditCouncil ? 'เพิ่มรายชื่อสภา' : 'เพิ่มรายชื่อ (เฉพาะสภา)'}</span>
          </button>
        </div>
      </div>

      {/* View 1: 4 Department Group Cards */}
      {!activeDept && (
        <section aria-label="กลุ่มฝ่ายสภานักเรียน">
          <div className="perspective-stage grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            {DEPARTMENTS.map((dept) => {
              const deptMembers = members.filter((m) => m.dept === dept.id);
              return (
                <TiltCard
                  key={dept.id}
                  asButton
                  onClick={() => {
                    onSelectDept(dept.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group text-left rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl ring-1 ring-light-outline-variant/60 hover:border-light-primary flex flex-col justify-between gap-gutter-lg"
                >
                  <div className="flex items-start justify-between gap-gutter-md">
                    <div className="card-3d-lift w-14 h-14 rounded-xl bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                        {dept.icon}
                      </span>
                    </div>
                    <span className="px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shadow-xs">
                      {deptMembers.length} คน
                    </span>
                  </div>

                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface group-hover:text-light-primary transition-colors font-animate">
                      {dept.id}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs text-pretty">
                      {dept.desc}
                    </p>
                  </div>

                  <div className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                    <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                      {deptMembers.length > 0
                        ? deptMembers.map((m) => m.name.split(' ')[0]).join(', ')
                        : 'ยังไม่มีรายชื่อในฝ่ายนี้'}
                    </span>
                    <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary shrink-0">
                      <span>ดูสมาชิก</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </section>
      )}

      {/* View 2: Selected Department Members */}
      {activeDept && (
        <section className="flex flex-col gap-gutter-lg" aria-label="รายชื่อสมาชิกในฝ่าย">
          <TiltCard className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg ring-1 ring-light-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => onSelectDept(null)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg shadow-xs hover:brightness-95 active:scale-95 transition-transform shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
                <span>เลือกฝ่ายอื่น</span>
              </button>
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface font-animate">
                  {activeDept}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {activeDeptInfo?.desc || 'สมาชิกในฝ่ายทั้งหมด'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenAddMember(activeDept)}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg shadow-sm hover:brightness-95 active:scale-95 transition-transform shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {canEditCouncil ? 'person_add' : 'lock'}
              </span>
              <span>เพิ่มสมาชิกในฝ่ายนี้</span>
            </button>
          </TiltCard>

          <div className="perspective-stage flex flex-col gap-gutter-xl">
            {deptMembersList.length === 0 ? (
              <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                <span className="material-symbols-outlined text-display-lg-mobile text-light-secondary" aria-hidden="true">
                  person_search
                </span>
                <p className="font-title text-title-lg text-light-on-surface">ยังไม่มีรายชื่อใน {activeDept}</p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  กรรมการสภาหรือแอดมินสามารถกดปุ่ม &quot;เพิ่มสมาชิกในฝ่ายนี้&quot; เพื่อเพิ่มรายชื่อได้เลย
                </p>
              </div>
            ) : (
              deptMembersList.map((member) => (
                <MemberShowcaseCard
                  key={member.id}
                  member={member}
                  canEditCouncil={canEditCouncil}
                  isAdmin={role === 'admin'}
                  onEdit={() => onOpenEditMember(member)}
                  onDelete={() => onDeleteMember(member.id)}
                  onPhotoFile={(file) => handlePhotoFile(member.id, file)}
                  onPhotoPosChange={(x, y) => onUpdateMemberPhotoPos(member.id, x, y)}
                  onCopyText={onCopyText}
                  onStartChat={() => onStartChat(member)}
                />
              ))
            )}
          </div>
        </section>
      )}
    </main>
  );
};
