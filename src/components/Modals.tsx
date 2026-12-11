import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarEvent,
  ChatMessage,
  CouncilMember,
  DepartmentId,
  InboxMessage,
  MerchData,
  PreorderRecord,
  Role,
  SiteContent,
} from '../types';
import { compressImageFile, isImageFile } from '../utils/image';

interface ModalWrapperProps {
  open: boolean;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  open,
  onClose,
  maxWidthClass = 'max-w-md',
  children,
}) => {
  const backdropPressRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto ios-scroll bg-light-inverse-surface/60 backdrop-blur-[2px] p-4 pt-[max(3rem,env(safe-area-inset-top,0px))] sm:pt-[max(5rem,env(safe-area-inset-top,0px))] pb-[max(1rem,env(safe-area-inset-bottom,0px))]"
      onPointerDown={(e) => {
        backdropPressRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropPressRef.current && e.target === e.currentTarget) {
          onClose();
        }
        backdropPressRef.current = false;
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full ${maxWidthClass} rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl text-light-on-surface animate-enter`}
      >
        {children}
      </div>
    </div>
  );
};

/* 1. Login Modal */
interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: (role: Role, msg: string) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ open, onClose, onLoginSuccess }) => {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setPin('');
      setShowPin(false);
      setError(false);
      if (!window.matchMedia?.('(pointer: coarse)').matches) {
        setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
      }
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pw = pin.trim().toLowerCase();
    if (pw === 'admin28276') {
      onLoginSuccess('admin', 'ยินดีต้อนรับ admin NEW GEN TNW (แก้ไขได้ทั้งหมด)');
      onClose();
    } else if (pw === 'ceoofstudent') {
      onLoginSuccess('president', 'ยินดีต้อนรับ CEO (ประธานสภา) เรียบร้อย');
      onClose();
    } else if (pw === 'membernewgen') {
      onLoginSuccess('council', 'ยินดีต้อนรับ NEW GEN MEMBER (คณะกรรมการ) เรียบร้อย');
      onClose();
    } else {
      setError(true);
    }
  };

  return (
    <ModalWrapper open={open} onClose={onClose}>
      <div className="p-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">เข้าสู่ระบบ</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              กรุณากรอกรหัสผ่านสำหรับผู้มีสิทธิ์ใช้งาน
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">รหัสผ่าน</span>
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                type={showPin ? 'text' : 'password'}
                autoComplete="off"
                placeholder="กรอกรหัสผ่าน"
                required
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError(false);
                }}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest pl-gutter-md pr-12 py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container"
              />
              <button
                type="button"
                onClick={() => setShowPin((p) => !p)}
                aria-label="แสดง/ซ่อนรหัสผ่าน"
                className="absolute right-2 w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {showPin ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </label>

          {error && (
            <p className="font-body text-label-sm text-light-error">
              รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง
            </p>
          )}

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-lg cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg cursor-pointer"
            >
              ยืนยัน
            </button>
          </footer>
        </form>
      </div>
    </ModalWrapper>
  );
};

/* 2. Guest Nickname Modal */
interface GuestNicknameModalProps {
  open: boolean;
  currentNickname: string;
  onClose: () => void;
  onSave: (nickname: string) => void;
}

export const GuestNicknameModal: React.FC<GuestNicknameModalProps> = ({
  open,
  currentNickname,
  onClose,
  onSave,
}) => {
  const [val, setVal] = useState(currentNickname);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setVal(currentNickname);
      if (!window.matchMedia?.('(pointer: coarse)').matches) {
        setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
      }
    }
  }, [open, currentNickname]);

  return (
    <ModalWrapper open={open} onClose={onClose}>
      <div className="p-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">ตั้งชื่อเล่นของคุณ</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              ใช้แสดงชื่อเล่นเวลาคุยในแชทและส่งคำปรึกษา (เปลี่ยนหรือลบได้ตลอด)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(val.trim());
            onClose();
          }}
          className="flex flex-col gap-gutter-md"
        >
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">ชื่อเล่น</span>
            <input
              ref={inputRef}
              type="text"
              maxLength={24}
              value={val}
              onChange={(e) => setVal(e.target.value)}
              placeholder="เช่น น้องมิกซ์ / ม.5/2"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container"
            />
          </label>

          <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => {
                onSave('');
                onClose();
              }}
              className="px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm cursor-pointer"
            >
              ไม่ระบุตัวตน
            </button>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-lg cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg cursor-pointer"
              >
                บันทึกชื่อเล่น
              </button>
            </div>
          </footer>
        </form>
      </div>
    </ModalWrapper>
  );
};

/* 3. Add Calendar Event Modal */
interface AddEventModalProps {
  open: boolean;
  defaultDate: string;
  onClose: () => void;
  onAddEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
}

export const AddEventModal: React.FC<AddEventModalProps> = ({
  open,
  defaultDate,
  onClose,
  onAddEvent,
}) => {
  const [type, setType] = useState<'กิจกรรม' | 'นัดหมาย'>('กิจกรรม');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState('15:30 - 17:00 น.');
  const [location, setLocation] = useState('');

  useEffect(() => {
    if (open) {
      setType('กิจกรรม');
      setTitle('');
      setDate(defaultDate || '2026-12-15');
      setTime('15:30 - 17:00 น.');
      setLocation('');
    }
  }, [open, defaultDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !location.trim()) return;
    onAddEvent({
      type,
      title: title.trim(),
      date,
      time: time.trim(),
      location: location.trim(),
    });
    onClose();
  };

  return (
    <ModalWrapper open={open} onClose={onClose}>
      <div className="p-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">เพิ่มกิจกรรม / วันนัดหมาย</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              รายการที่เพิ่มจะแสดงบนปฏิทินให้นักเรียนทุกคนเห็นทันที
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">ประเภท</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'กิจกรรม' | 'นัดหมาย')}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            >
              <option value="กิจกรรม">กิจกรรมโรงเรียน</option>
              <option value="นัดหมาย">วันนัดหมายสภานักเรียน</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">ชื่อกิจกรรม / หัวข้อนัดหมาย</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น ประชุมหัวหน้าห้อง / นัดรับกระเป๋าผ้า"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">วันที่</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">เวลา</span>
              <input
                type="text"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">สถานที่</span>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="เช่น หอประชุมใหญ่ TNW / ห้องสภา"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-lg cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg cursor-pointer"
            >
              บันทึกลงปฏิทิน
            </button>
          </footer>
        </form>
      </div>
    </ModalWrapper>
  );
};

/* 4. Add / Edit Council Member Modal */
interface MemberModalProps {
  open: boolean;
  editingMember: CouncilMember | null;
  defaultDept?: DepartmentId;
  onClose: () => void;
  onSave: (data: Omit<CouncilMember, 'id' | 'posX' | 'posY'>, editId?: number) => void;
}

export const MemberModal: React.FC<MemberModalProps> = ({
  open,
  editingMember,
  defaultDept,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [dept, setDept] = useState<DepartmentId>('ฝ่ายบริหารงานทั่วไป');
  const [role, setRole] = useState('');
  const [duty, setDuty] = useState('');
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [line, setLine] = useState('');
  const [ig, setIg] = useState('');
  const [fb, setFb] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [otherContact, setOtherContact] = useState('');
  const [photo, setPhoto] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      if (editingMember) {
        setName(editingMember.name);
        setDept(editingMember.dept);
        setRole(editingMember.role);
        setDuty(editingMember.duty);
        setBio(editingMember.bio || '');
        setPhone(editingMember.phone || '');
        setLine(editingMember.line || '');
        setIg(editingMember.ig || '');
        setFb(editingMember.fb || '');
        setTiktok(editingMember.tiktok || '');
        setOtherContact(editingMember.otherContact || '');
        setPhoto(editingMember.photo || '');
      } else {
        setName('');
        setDept(defaultDept || 'ฝ่ายบริหารงานทั่วไป');
        setRole('');
        setDuty('');
        setBio('');
        setPhone('');
        setLine('');
        setIg('');
        setFb('');
        setTiktok('');
        setOtherContact('');
        setPhoto('');
      }
    }
  }, [open, editingMember, defaultDept]);

  const loadPhoto = async (file: File) => {
    if (!isImageFile(file)) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDimension: 960, quality: 0.82 });
      setPhoto(dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        name: name.trim(),
        dept,
        role: role.trim(),
        duty: duty.trim(),
        bio: bio.trim(),
        phone: phone.trim(),
        line: line.trim(),
        ig: ig.trim(),
        fb: fb.trim(),
        tiktok: tiktok.trim(),
        otherContact: otherContact.trim(),
        photo,
      },
      editingMember?.id
    );
    onClose();
  };

  return (
    <ModalWrapper open={open} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="p-gutter-lg max-h-[85dvh] overflow-y-auto ios-scroll">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              {editingMember ? 'แก้ไขข้อมูลกรรมการสภา' : 'เพิ่มรายชื่อกรรมการสภา'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              ลากรูปเต็มตัวมาวาง หรือแตะเพื่อเลือกรูป
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {/* Large Drag & Drop Photo Zone */}
          <div
            onClick={() => photoInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) loadPhoto(file);
            }}
            className={`relative rounded-xl border-2 border-dashed h-56 flex flex-col items-center justify-center overflow-hidden cursor-pointer transition-colors ${
              dragActive
                ? 'border-light-primary bg-light-primary-container/20'
                : 'border-light-outline bg-light-surface-container-low hover:border-light-primary'
            }`}
          >
            {photo ? (
              <>
                <img src={photo} alt="ตัวอย่างรูปเต็มตัว" className="w-full h-full object-contain" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPhoto('');
                  }}
                  aria-label="ลบรูป"
                  className="absolute top-2 right-2 px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm shadow-sm cursor-pointer"
                >
                  ลบรูป
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center text-center p-gutter-md gap-gutter-xs pointer-events-none">
                <span className="material-symbols-outlined text-display-lg-mobile text-light-primary" aria-hidden="true">
                  add_photo_alternate
                </span>
                <p className="font-label text-label-lg text-light-on-surface">
                  ลากรูปเต็มตัวมาวางที่นี่ หรือแตะเพื่อเลือกรูป
                </p>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  รองรับภาพเต็มตัว (เห็นทั้งตัว)
                </p>
              </div>
            )}
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) loadPhoto(file);
                e.target.value = '';
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">ชื่อ-นามสกุล</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น ภานุพงศ์ วัฒนากูล"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">ฝ่าย</span>
              <select
                value={dept}
                onChange={(e) => setDept(e.target.value as DepartmentId)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
              >
                <option value="ฝ่ายบริหารงานทั่วไป">ฝ่ายบริหารงานทั่วไป</option>
                <option value="ฝ่ายกิจการนักเรียน">ฝ่ายกิจการนักเรียน</option>
                <option value="ฝ่ายวิชาการ">ฝ่ายวิชาการ</option>
                <option value="ฝ่ายงบประมาณ">ฝ่ายงบประมาณ</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">ตำแหน่ง / หน้าที่</span>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="เช่น ประธานสภานักเรียน"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">รายละเอียดหน้าที่รับผิดชอบ</span>
            <input
              type="text"
              required
              value={duty}
              onChange={(e) => setDuty(e.target.value)}
              placeholder="เช่น ดูแลภาพรวมการดำเนินงานสภา"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">คำแนะนำตัวเอง</span>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="เช่น สวัสดีครับ มีอะไรทักมาคุยกันได้เสมอครับ!"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">เบอร์ติดต่อ</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08X-XXX-XXXX"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">LINE ID</span>
              <input
                type="text"
                required
                value={line}
                onChange={(e) => setLine(e.target.value)}
                placeholder="@line.id"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Instagram (IG)</span>
              <input
                type="text"
                value={ig}
                onChange={(e) => setIg(e.target.value)}
                placeholder="@instagram.name"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Facebook</span>
              <input
                type="text"
                value={fb}
                onChange={(e) => setFb(e.target.value)}
                placeholder="ชื่อ Facebook"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">TikTok</span>
              <input
                type="text"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                placeholder="@tiktok.name"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">แอปอื่นๆ / Email</span>
              <input
                type="text"
                value={otherContact}
                onChange={(e) => setOtherContact(e.target.value)}
                placeholder="เช่น X @handle หรือ email"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
              />
            </label>
          </div>

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-lg cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg cursor-pointer"
            >
              บันทึกข้อมูล
            </button>
          </footer>
        </form>
      </div>
    </ModalWrapper>
  );
};

/* 5. Tote Bag Pre-order Modal */
interface PreorderModalProps {
  open: boolean;
  remainingCount: number;
  onClose: () => void;
  onSubmitOrder: (customerName: string, quantity: number, contact: string) => void;
}

export const PreorderModal: React.FC<PreorderModalProps> = ({
  open,
  remainingCount,
  onClose,
  onSubmitOrder,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [quantityInput, setQuantityInput] = useState('1');
  const [contact, setContact] = useState('');

  useEffect(() => {
    if (open) {
      setCustomerName('');
      setQuantityInput('1');
      setContact('');
    }
  }, [open]);

  const parsedQty = Math.min(Math.max(1, remainingCount), Math.max(1, parseInt(quantityInput, 10) || 1));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (remainingCount <= 0) return;
    onSubmitOrder(customerName.trim(), parsedQty, contact.trim());
    onClose();
  };

  return (
    <ModalWrapper open={open} onClose={onClose}>
      <div className="p-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">ลงชื่อพรีออเดอร์กระเป๋าผ้า TNW</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              กรอกข้อมูลเบื้องต้น แล้วทักยืนยันสลิปทาง LINE OA @newgentnw.shop
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="mb-gutter-md rounded-lg bg-light-primary-container/35 border border-light-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between">
          <span className="font-label text-label-sm text-light-on-surface">จำนวนคงเหลือที่เปิดให้จอง</span>
          <span className="font-mono text-mono-md font-semibold text-light-primary tabular-nums">
            {remainingCount} ใบ
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">ชื่อ-นามสกุล / ชั้น-ห้อง</span>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="เช่น มินตรา ใจดี ม.5/2"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">จำนวน (ใบ)</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={Math.max(1, remainingCount)}
                required
                value={quantityInput}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^\d]/g, '');
                  if (raw === '') {
                    setQuantityInput('');
                    return;
                  }
                  const clamped = Math.min(Math.max(1, remainingCount), Math.max(1, parseInt(raw, 10)));
                  setQuantityInput(String(clamped));
                }}
                onBlur={() => setQuantityInput(String(parsedQty))}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">LINE ID / เบอร์โทร</span>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="สำหรับแจ้งรับของ"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
              />
            </label>
          </div>

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-lg cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={remainingCount <= 0}
              className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg disabled:opacity-50 cursor-pointer"
            >
              ยืนยันการจอง
            </button>
          </footer>
        </form>
      </div>
    </ModalWrapper>
  );
};

/* 6. Admin / Council Messenger Inbox Modal */
interface InboxModalProps {
  open: boolean;
  messages: InboxMessage[];
  members: CouncilMember[];
  roleLabel: string;
  onClose: () => void;
  onReplyMessage: (id: string, replyText: string, senderName: string) => void;
  onToggleRead: (id: string) => void;
  onDeleteMessage: (id: string) => void;
  onMarkAllRead: () => void;
}

export const InboxModal: React.FC<InboxModalProps> = ({
  open,
  messages,
  members,
  roleLabel,
  onClose,
  onReplyMessage,
  onToggleRead,
  onDeleteMessage,
  onMarkAllRead,
}) => {
  const [selectedPerson, setSelectedPerson] = useState<string>('all');
  const [filter, setFilter] = useState<'all' | 'unread' | 'consultation' | 'replied'>('all');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const personBoxes = [
    { key: 'all', label: 'ทุกคน', match: () => true },
    {
      key: 'general',
      label: 'สภาส่วนรวม',
      match: (m: InboxMessage) => m.recipient.includes('สภานักเรียนส่วนรวม'),
    },
    ...members.map((mem) => {
      const firstName = mem.name.split(' ')[0];
      return {
        key: `member-${mem.id}`,
        label: firstName,
        match: (m: InboxMessage) => m.recipient.includes(firstName),
      };
    }),
  ];

  const activeBox = personBoxes.find((b) => b.key === selectedPerson) || personBoxes[0];
  const personMessages = messages.filter(activeBox.match);

  const unreadCount = personMessages.filter((m) => !m.isRead).length;
  const totalUnreadCount = messages.filter((m) => !m.isRead).length;
  const consultCount = personMessages.filter((m) => m.source !== 'chat').length;
  const repliedCount = personMessages.filter((m) => (m.replies || []).some((r) => r.from === 'council')).length;

  const filteredMessages = personMessages.filter((m) => {
    if (filter === 'unread') return !m.isRead;
    if (filter === 'consultation') return m.source !== 'chat';
    if (filter === 'replied') return (m.replies || []).some((r) => r.from === 'council');
    return true;
  });

  const activeThread =
    filteredMessages.find((m) => m.id === selectedThreadId) ||
    (selectedThreadId ? messages.find((m) => m.id === selectedThreadId) : null) ||
    null;

  useEffect(() => {
    if (open) {
      setFilter('all');
      if (!selectedThreadId && messages.length > 0 && window.innerWidth >= 768) {
        setSelectedThreadId(messages[0].id);
      }
    }
  }, [open, messages, selectedThreadId]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeThread?.id, activeThread?.replies?.length]);

  const handleSelectThread = (msg: InboxMessage) => {
    setSelectedThreadId(msg.id);
    if (!msg.isRead) {
      onToggleRead(msg.id);
    }
  };

  const getLastPreview = (msg: InboxMessage) => {
    const replies = msg.replies || [];
    if (replies.length === 0) return msg.message;
    const last = replies[replies.length - 1];
    return `${last.from === 'council' ? 'สภา' : last.sender}: ${last.text}`;
  };

  return (
    <ModalWrapper open={open} onClose={onClose} maxWidthClass="max-w-4xl">
      <div className="p-gutter-lg flex flex-col">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface flex items-center gap-gutter-xs flex-wrap">
              <span>กล่องข้อความและแชทสภา (Messenger)</span>
              {totalUnreadCount > 0 && (
                <span className="px-gutter-sm py-0.5 rounded-full bg-light-error text-light-on-error font-mono text-label-sm tabular-nums">
                  {totalUnreadCount} ข้อความใหม่
                </span>
              )}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              รวมทุกข้อความจากกล่องคำปรึกษาส่วนตัวและแชทข้างจอ แยกตามผู้รับและสนทนาตอบกลับแบบ Messenger
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Per-Person Mailbox Tabs */}
        <div className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar pb-gutter-sm mb-gutter-sm border-b border-light-outline-variant">
          {personBoxes.map((box) => {
            const boxMsgs = messages.filter(box.match);
            const boxUnread = boxMsgs.filter((m) => !m.isRead).length;
            const isActive = activeBox.key === box.key;
            return (
              <button
                key={box.key}
                type="button"
                onClick={() => setSelectedPerson(box.key)}
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-light-secondary text-light-on-secondary shadow-xs'
                    : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-high'
                }`}
              >
                <span>{box.label}</span>
                <span className="font-mono text-label-sm opacity-80 tabular-nums">({boxMsgs.length})</span>
                {boxUnread > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-light-error text-light-on-error font-mono text-label-sm leading-none tabular-nums">
                    {boxUnread}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Filter Tabs & Mark All Read */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-md">
          <div className="flex items-center gap-gutter-xs flex-wrap">
            {[
              { id: 'all', label: `ทั้งหมด (${personMessages.length})` },
              { id: 'unread', label: `ยังไม่อ่าน (${unreadCount})` },
              { id: 'consultation', label: `จากกล่องปรึกษา (${consultCount})` },
              { id: 'replied', label: `ตอบกลับแล้ว (${repliedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as 'all' | 'unread' | 'consultation' | 'replied')}
                className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container-high'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {totalUnreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:brightness-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                done_all
              </span>
              <span>อ่านทั้งหมด</span>
            </button>
          )}
        </div>

        {/* Two-pane Messenger Inbox Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 border border-light-outline-variant rounded-xl overflow-hidden bg-light-surface h-[58dvh] min-h-[340px]">
          {/* Left Pane: Thread List */}
          <div
            className={`md:col-span-5 border-r border-light-outline-variant bg-light-surface-container-lowest flex flex-col min-h-0 ${
              activeThread ? 'hidden md:flex' : 'flex'
            }`}
          >
            <div className="flex-1 overflow-y-auto ios-scroll p-gutter-sm flex flex-col gap-gutter-xs">
              {filteredMessages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-gutter-lg text-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-headline-lg text-light-secondary" aria-hidden="true">
                    mark_email_read
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    ไม่มีข้อความในตัวกรองนี้
                  </p>
                </div>
              ) : (
                filteredMessages.map((msg) => {
                  const isSelected = activeThread?.id === msg.id;
                  const hasCouncilReply = (msg.replies || []).some((r) => r.from === 'council');
                  return (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => handleSelectThread(msg)}
                      className={`w-full text-left rounded-xl p-gutter-sm border transition-colors flex flex-col gap-1 cursor-pointer ${
                        isSelected
                          ? 'bg-light-secondary-container border-light-secondary'
                          : !msg.isRead
                          ? 'bg-light-primary-container/25 border-light-primary'
                          : 'bg-light-surface-container-low border-light-outline-variant hover:bg-light-surface-container-high'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <div className="flex items-center gap-gutter-xs min-w-0">
                          {!msg.isRead && (
                            <span className="w-2.5 h-2.5 rounded-full bg-light-error shrink-0" />
                          )}
                          <span className="font-label text-label-lg text-light-on-surface truncate">
                            {msg.sender}
                          </span>
                        </div>
                        <span className="font-body text-label-sm text-light-on-surface-variant shrink-0">
                          {msg.time}
                        </span>
                      </div>
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <span
                          className={`px-1.5 py-0.2 rounded-full font-label text-label-sm ${
                            msg.source === 'chat'
                              ? 'bg-light-surface-container-high text-light-on-surface-variant'
                              : 'bg-light-primary-container text-light-on-primary-container'
                          }`}
                        >
                          {msg.source === 'chat' ? 'แชท' : 'กล่องปรึกษา'}
                        </span>
                        {hasCouncilReply && (
                          <span className="px-1.5 py-0.2 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm">
                            ตอบแล้ว
                          </span>
                        )}
                        <span className="font-mono text-label-sm text-light-primary truncate">
                          ถึง {msg.recipient.split(' ')[0]}
                        </span>
                      </div>
                      <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                        {getLastPreview(msg)}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Pane: Messenger Thread Detail */}
          <div
            className={`md:col-span-7 flex flex-col min-h-0 bg-light-surface ${
              activeThread ? 'flex' : 'hidden md:flex'
            }`}
          >
            {activeThread ? (
              <>
                <div className="p-gutter-sm bg-light-surface-container-lowest border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm shrink-0">
                  <div className="flex items-center gap-gutter-xs min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedThreadId(null)}
                      aria-label="กลับไปหน้ารายการ"
                      className="md:hidden w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_back
                      </span>
                    </button>
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {activeThread.sender} • ถึง {activeThread.recipient}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                        {activeThread.id} • {activeThread.topic}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleRead(activeThread.id)}
                      aria-label={activeThread.isRead ? 'ทำเครื่องหมายว่ายังไม่อ่าน' : 'ทำเครื่องหมายว่าอ่านแล้ว'}
                      title={activeThread.isRead ? 'ทำเครื่องหมายว่ายังไม่อ่าน' : 'ทำเครื่องหมายว่าอ่านแล้ว'}
                      className="w-8 h-8 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant inline-flex items-center justify-center hover:text-light-primary cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        {activeThread.isRead ? 'mark_email_unread' : 'drafts'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const deletedId = activeThread.id;
                        setSelectedThreadId(null);
                        onDeleteMessage(deletedId);
                      }}
                      aria-label="ลบข้อความ"
                      title="ลบข้อความ"
                      className="w-8 h-8 rounded-full bg-light-error-container text-light-on-error-container inline-flex items-center justify-center hover:opacity-85 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </div>

                {/* Chat Bubbles */}
                <div
                  ref={chatScrollRef}
                  className="flex-1 min-h-0 overflow-y-auto ios-scroll p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex flex-col items-start">
                    <div className="max-w-[85%] rounded-xl px-gutter-md py-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface">
                      <p className="font-body text-body-md text-pretty">{activeThread.message}</p>
                    </div>
                    <span className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs">
                      {activeThread.sender} • {activeThread.time}
                    </span>
                  </div>

                  {(activeThread.replies || []).map((rep) => {
                    const isCouncil = rep.from === 'council';
                    return (
                      <div key={rep.id} className={`flex flex-col ${isCouncil ? 'items-end' : 'items-start'}`}>
                        <div
                          className={`max-w-[85%] rounded-xl px-gutter-md py-gutter-sm ${
                            isCouncil
                              ? 'bg-light-primary-container text-light-on-primary-container'
                              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                          }`}
                        >
                          <p className="font-body text-body-md text-pretty">{rep.text}</p>
                        </div>
                        <span className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs">
                          {isCouncil ? `สภา (${rep.sender})` : rep.sender} • {rep.time}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Messenger Reply Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const draft = replyDrafts[activeThread.id] || '';
                    const text = draft.trim();
                    if (!text) return;
                    onReplyMessage(activeThread.id, text, roleLabel);
                    setReplyDrafts((prev) => ({ ...prev, [activeThread.id]: '' }));
                  }}
                  className="p-gutter-sm bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center gap-gutter-xs shrink-0"
                >
                  <input
                    type="text"
                    value={replyDrafts[activeThread.id] || ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [activeThread.id]: e.target.value }))
                    }
                    placeholder="พิมพ์ข้อความตอบกลับนักเรียนแบบ Messenger..."
                    className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:brightness-95 active:scale-95 transition-transform shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      send
                    </span>
                    <span>ส่ง</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-gutter-xl text-center gap-gutter-sm">
                <span className="material-symbols-outlined text-display-lg-mobile text-light-secondary" aria-hidden="true">
                  forum
                </span>
                <p className="font-title text-title-md text-light-on-surface">
                  เลือกห้องแชทเพื่ออ่านและตอบกลับ
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  ข้อความที่นักเรียนส่งจากกล่องคำปรึกษาและแชทจะแสดงทางซ้ายมือ
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
};

/* 7. Site Edit Modal (admin NEW GEN TNW only) */
interface SiteEditModalProps {
  open: boolean;
  siteContent: SiteContent;
  merchPrice: string;
  onClose: () => void;
  onSave: (heroTitle: string, heroDesc: string, merchPrice: string) => void;
}

export const SiteEditModal: React.FC<SiteEditModalProps> = ({
  open,
  siteContent,
  merchPrice,
  onClose,
  onSave,
}) => {
  const [heroTitle, setHeroTitle] = useState(siteContent.heroTitle);
  const [heroDesc, setHeroDesc] = useState(siteContent.heroDesc);
  const [price, setPrice] = useState(merchPrice);

  useEffect(() => {
    if (open) {
      setHeroTitle(siteContent.heroTitle);
      setHeroDesc(siteContent.heroDesc);
      setPrice(merchPrice);
    }
  }, [open, siteContent, merchPrice]);

  return (
    <ModalWrapper open={open} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="p-gutter-lg max-h-[85dvh] overflow-y-auto ios-scroll">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              แก้ไขข้อมูลหน้าเว็บ (admin NEW GEN TNW)
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              ปรับแก้ข้อความหน้าแรกและดูข้อมูลสิทธิ์ทั้งหมดได้เฉพาะแอดมินเว็บ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(heroTitle.trim(), heroDesc.trim(), price.trim());
            onClose();
          }}
          className="flex flex-col gap-gutter-md"
        >
          {/* Admin-only Credentials Vault */}
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs text-light-primary font-label text-label-sm">
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>รายชื่อและรหัสผ่านระบบ (เห็นได้เฉพาะ admin NEW GEN TNW)</span>
            </div>
            <p className="font-body text-label-sm text-light-on-surface">
              • <strong>admin NEW GEN TNW</strong> (ผู้ดูแลระบบทั้งหมด):{' '}
              <code className="font-mono text-light-primary">admin28276</code>
            </p>
            <p className="font-body text-label-sm text-light-on-surface">
              • <strong>CEO</strong> (ประธานสภา):{' '}
              <code className="font-mono text-light-primary">CEOOFSTUDENT</code>
            </p>
            <p className="font-body text-label-sm text-light-on-surface">
              • <strong>NEW GEN MEMBER</strong> (คณะกรรมการ):{' '}
              <code className="font-mono text-light-primary">MEMBERNEWGEN</code>
            </p>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">หัวข้อหลัก (Hero Title)</span>
            <input
              type="text"
              required
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">คำอธิบายหน้าเว็บ</span>
            <textarea
              rows={3}
              required
              value={heroDesc}
              onChange={(e) => setHeroDesc(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">ราคากระเป๋าผ้า TNW</span>
            <input
              type="text"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md"
            />
          </label>

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-lg cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg cursor-pointer"
            >
              บันทึกการแก้ไข
            </button>
          </footer>
        </form>
      </div>
    </ModalWrapper>
  );
};

/* 8. Merch Edit Modal */
interface MerchEditModalProps {
  open: boolean;
  merch: MerchData;
  orderedQty: number;
  onClose: () => void;
  onSave: (updated: MerchData) => void;
}

export const MerchEditModal: React.FC<MerchEditModalProps> = ({
  open,
  merch,
  orderedQty,
  onClose,
  onSave,
}) => {
  const [price, setPrice] = useState(merch.price);
  const [desc, setDesc] = useState(merch.desc);
  const [photo, setPhoto] = useState(merch.photo);
  const [isPreorderOpen, setIsPreorderOpen] = useState(merch.isPreorderOpen);
  const [maxOrdersInput, setMaxOrdersInput] = useState(String(merch.maxOrders));

  useEffect(() => {
    if (open) {
      setPrice(merch.price);
      setDesc(merch.desc);
      setPhoto(merch.photo);
      setIsPreorderOpen(merch.isPreorderOpen);
      setMaxOrdersInput(String(merch.maxOrders));
    }
  }, [open, merch]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isImageFile(file)) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDimension: 960, quality: 0.82 });
      setPhoto(dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  const parsedMaxOrders = Math.max(0, parseInt(maxOrdersInput, 10) || 0);
  const previewRemaining = Math.max(0, parsedMaxOrders - orderedQty);

  return (
    <ModalWrapper open={open} onClose={onClose}>
      <div className="p-gutter-lg max-h-[85dvh] overflow-y-auto ios-scroll">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              จัดการพรีออเดอร์ รูปภาพ และราคากระเป๋าผ้า
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              สิทธิ์สำหรับสภานักเรียนและ admin NEW GEN TNW
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              price: price.trim(),
              desc: desc.trim(),
              photo,
              isPreorderOpen,
              maxOrders: parsedMaxOrders,
            });
            onClose();
          }}
          className="flex flex-col gap-gutter-md"
        >
          {/* Open / Close Preorder Switch */}
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <span className="font-label text-label-lg text-light-on-surface">สถานะการรับพรีออเดอร์</span>
            <div className="grid grid-cols-2 gap-gutter-xs">
              <button
                type="button"
                onClick={() => setIsPreorderOpen(true)}
                className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-lg font-label text-label-sm transition-colors cursor-pointer ${
                  isPreorderOpen
                    ? 'bg-light-primary-container text-light-on-primary-container shadow-xs'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  check_circle
                </span>
                <span>เปิดรับพรีออเดอร์</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPreorderOpen(false)}
                className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-lg font-label text-label-sm transition-colors cursor-pointer ${
                  !isPreorderOpen
                    ? 'bg-light-error-container text-light-on-error-container shadow-xs'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  cancel
                </span>
                <span>ปิดรับพรีออเดอร์</span>
              </button>
            </div>
          </div>

          {/* Max Orders Quota */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              จำนวนที่ตั้งไว้ให้เปิดพรีออเดอร์ทั้งหมด (ใบ)
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              required
              value={maxOrdersInput}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^\d]/g, '');
                setMaxOrdersInput(raw);
              }}
              onBlur={() => setMaxOrdersInput(String(parsedMaxOrders))}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface"
            />
            <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
              จองไปแล้ว {orderedQty} ใบ • คงเหลือให้จองได้อีก {previewRemaining} ใบ
            </span>
          </label>

          <div className="rounded-lg overflow-hidden bg-light-surface-container-low border border-light-outline-variant aspect-[4/3]">
            <img
              src={photo}
              alt="ตัวอย่างรูปกระเป๋าผ้า TNW"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">อัปโหลดรูปภาพกระเป๋าผ้าใหม่</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="w-full text-body-md font-body text-light-on-surface-variant file:mr-gutter-md file:py-gutter-xs file:px-gutter-md file:rounded-full file:border-0 file:bg-light-primary-container file:text-light-on-primary-container file:font-label file:text-label-sm"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">ราคากระเป๋าผ้า</span>
            <input
              type="text"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="เช่น 199 THB"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">รายละเอียดสินค้า</span>
            <textarea
              rows={3}
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-lg cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg cursor-pointer"
            >
              บันทึกการตั้งค่า
            </button>
          </footer>
        </form>
      </div>
    </ModalWrapper>
  );
};

/* 8b. Pre-order List Management Modal (Council & Admin) */
interface PreorderListModalProps {
  open: boolean;
  preorders: PreorderRecord[];
  maxOrders: number;
  onClose: () => void;
  onDeletePreorder: (id: string) => void;
  onClearPreorders: () => void;
}

export const PreorderListModal: React.FC<PreorderListModalProps> = ({
  open,
  preorders,
  maxOrders,
  onClose,
  onDeletePreorder,
  onClearPreorders,
}) => {
  const totalQty = preorders.reduce((sum, item) => sum + item.quantity, 0);
  const remaining = Math.max(0, maxOrders - totalQty);

  return (
    <ModalWrapper open={open} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="p-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              รายการจองกระเป๋าผ้า TNW ({preorders.length})
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              จองแล้ว {totalQty} ใบ จากทั้งหมด {maxOrders} ใบ • คงเหลือ {remaining} ใบ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="flex flex-col gap-gutter-sm max-h-[55dvh] overflow-y-auto ios-scroll">
          {preorders.length === 0 ? (
            <div className="rounded-lg bg-light-surface-container-low p-gutter-lg text-center">
              <p className="font-body text-body-md text-light-on-surface-variant">ยังไม่มีรายการจองกระเป๋าผ้า</p>
            </div>
          ) : (
            preorders.map((item) => (
              <article
                key={item.id}
                className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {item.customerName}
                    </span>
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-mono text-label-sm shrink-0 tabular-nums">
                      {item.quantity} ใบ
                    </span>
                  </div>
                  <p className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs">
                    ติดต่อ: {item.contact}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeletePreorder(item.id)}
                  aria-label="ลบรายการจอง"
                  className="w-8 h-8 rounded-full bg-light-error-container text-light-on-error-container inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                    delete
                  </span>
                </button>
              </article>
            ))
          )}
        </div>

        <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-md mt-gutter-md border-t border-light-outline-variant">
          {preorders.length > 0 ? (
            <button
              type="button"
              onClick={onClearPreorders}
              className="px-gutter-md py-gutter-sm rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm cursor-pointer"
            >
              ล้างรายการจองทั้งหมด
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg cursor-pointer"
          >
            ปิด
          </button>
        </footer>
      </div>
    </ModalWrapper>
  );
};

/* 9. Private Anonymous Chat Window Modal */
interface PrivateChatModalProps {
  open: boolean;
  councilMember: CouncilMember | null;
  topic: string;
  messages: ChatMessage[];
  guestNickname: string;
  onClose: () => void;
  onSendMessage: (text: string) => void;
}

export const PrivateChatModal: React.FC<PrivateChatModalProps> = ({
  open,
  councilMember,
  topic,
  messages,
  guestNickname,
  onClose,
  onSendMessage,
}) => {
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  return (
    <ModalWrapper open={open} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="overflow-hidden rounded-xl">
        <header className="bg-light-secondary text-light-on-secondary p-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-title text-title-md overflow-hidden shrink-0">
              {councilMember?.photo ? (
                <img
                  src={councilMember.photo}
                  alt={councilMember.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  support_agent
                </span>
              )}
            </div>
            <div>
              <h2 className="font-title text-title-md">
                {councilMember ? `แชทส่วนตัวกับ ${councilMember.name}` : 'ห้องแชทคำปรึกษาส่วนตัว'}
              </h2>
              <p className="font-body text-label-sm opacity-90">
                {councilMember ? `${councilMember.role} • ${topic}` : 'ผู้ดูแลด้านนี้ • ไม่เปิดเผยตัวตน'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-xs">
            <span
              title="ปิดใช้งานการโทรและวิดีโอคอลเพื่อความเป็นส่วนตัว"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                phone_disabled
              </span>
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                videocam_off
              </span>
              <span className="hidden sm:inline">แชทเท่านั้น</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่างแชท"
              className="w-8 h-8 rounded-full bg-light-inverse-surface text-light-inverse-on-surface inline-flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </header>

        <div className="px-gutter-md py-gutter-xs bg-light-primary-container/30 border-b border-light-outline-variant flex items-center gap-gutter-xs text-light-on-surface font-body text-label-sm">
          <span className="material-symbols-outlined text-label-lg text-light-primary" aria-hidden="true">
            verified_user
          </span>
          <span>การสนทนานี้ไม่เปิดเผยข้อมูลส่วนตัวของคุณ และไม่สามารถโทรคุยหรือวิดีโอคอลได้</span>
        </div>

        <div
          ref={listRef}
          className="p-gutter-md flex flex-col gap-gutter-sm bg-light-surface min-h-64 max-h-[50dvh] overflow-y-auto ios-scroll"
        >
          {messages.map((msg, idx) => {
            const isUser = msg.from === 'user';
            return (
              <div key={idx} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-gutter-md py-gutter-sm ${
                    isUser
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  <p className="font-body text-body-md text-pretty">{msg.text}</p>
                </div>
                <span className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs">
                  {isUser ? (guestNickname ? `คุณ (${guestNickname})` : 'คุณ (ไม่ระบุตัวตน)') : msg.senderLabel}{' '}
                  • {msg.time}
                </span>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = input.trim();
            if (!text) return;
            onSendMessage(text);
            setInput('');
          }}
          className="p-gutter-md bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center gap-gutter-sm"
        >
          <input
            type="text"
            required
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="พิมพ์ข้อความพูดคุยแบบไม่ระบุตัวตน..."
            className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container"
          />
          <button
            type="submit"
            aria-label="ส่งข้อความแชท"
            className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center hover:brightness-95 active:scale-95 transition-transform shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              send
            </span>
          </button>
        </form>
      </div>
    </ModalWrapper>
  );
};
