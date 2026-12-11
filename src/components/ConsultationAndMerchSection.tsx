import React, { useEffect, useRef, useState } from 'react';
import { CouncilMember, MerchData, Role } from '../types';
import { compressImageFile, isImageFile } from '../utils/image';

interface ConsultationAndMerchSectionProps {
  role: Role;
  guestNickname: string;
  members: CouncilMember[];
  inboxCount: number;
  unreadInboxCount: number;
  merch: MerchData;
  merchQrUrl: string;
  preordersTotalQty: number;
  preordersCount: number;
  focusedSection: string | null;
  onSubmitConsultation: (data: {
    recipient: string;
    topic: string;
    sender: string;
    message: string;
    isAnon: boolean;
  }) => string;
  onOpenConsultationChat: (ticketId: string) => void;
  onOpenInbox: () => void;
  onOpenEditMerch: () => void;
  onTogglePreorderOpen: () => void;
  onOpenPreorderList: () => void;
  onOpenPreorder: () => void;
  onUploadMerchQr: (dataUrl: string) => void;
  onRequireQrAuth: () => void;
  onCopyText: (text: string, message: string) => void;
}

export const ConsultationAndMerchSection: React.FC<ConsultationAndMerchSectionProps> = ({
  role,
  guestNickname,
  members,
  inboxCount,
  unreadInboxCount,
  merch,
  merchQrUrl,
  preordersTotalQty,
  preordersCount,
  focusedSection,
  onSubmitConsultation,
  onOpenConsultationChat,
  onOpenInbox,
  onOpenEditMerch,
  onTogglePreorderOpen,
  onOpenPreorderList,
  onOpenPreorder,
  onUploadMerchQr,
  onRequireQrAuth,
  onCopyText,
}) => {
  const [recipient, setRecipient] = useState('สภานักเรียนส่วนรวม');
  const [topic, setTopic] = useState('ปรึกษาปัญหาส่วนตัว');
  const [sender, setSender] = useState(guestNickname);
  const [message, setMessage] = useState('');
  const [isAnon, setIsAnon] = useState(true);
  const [lastTicket, setLastTicket] = useState<string | null>(null);
  const [merchImgError, setMerchImgError] = useState(false);

  const merchQrInputRef = useRef<HTMLInputElement>(null);
  const prevNicknameRef = useRef(guestNickname);

  const canEditCouncil = role === 'council' || role === 'president' || role === 'admin';
  const canEditQR = role === 'president' || role === 'admin';

  const maxOrders = Math.max(0, merch.maxOrders || 0);
  const remaining = Math.max(0, maxOrders - preordersTotalQty);
  const isAvailable = merch.isPreorderOpen && remaining > 0;
  const progressPercent = maxOrders > 0 ? Math.min(100, Math.round((preordersTotalQty / maxOrders) * 100)) : 100;

  useEffect(() => {
    if (sender === prevNicknameRef.current || !sender.trim()) {
      setSender(guestNickname);
    }
    prevNicknameRef.current = guestNickname;
  }, [guestNickname, sender]);

  useEffect(() => {
    setMerchImgError(false);
  }, [merch.photo]);

  const handleConsultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const ticket = onSubmitConsultation({
      recipient,
      topic,
      sender: sender.trim(),
      message: message.trim(),
      isAnon,
    });
    setLastTicket(ticket);
    setMessage('');
    setIsAnon(true);
  };

  const handleMerchQrClick = () => {
    if (!canEditQR) {
      onRequireQrAuth();
      return;
    }
    merchQrInputRef.current?.click();
  };

  const handleMerchQrFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isImageFile(file)) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDimension: 600, quality: 0.85 });
      onUploadMerchQr(dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  return (
    <section
      id="consult-merch-section"
      className="py-section max-w-7xl mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
    >
      {/* กล่องคำปรึกษาส่วนตัว */}
      <div
        id="consultation"
        className={`lg:col-span-7 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-md ring-1 ring-light-outline-variant/60 transition-shadow ${
          focusedSection === 'consultation' ? 'ring-2 ring-light-primary' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-gutter-md mb-gutter-lg">
          <div>
            <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm mb-gutter-sm">
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                shield_lock
              </span>
              ส่งตรงถึงสภานักเรียนแบบส่วนตัว
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface font-animate">
              กล่องคำปรึกษาส่วนตัว
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
              มีเรื่องไม่สบายใจ อยากเสนอไอเดีย หรือปรึกษาปัญหาในโรงเรียน ส่งข้อความส่วนตัวหาพี่ๆ สภาได้เลย
            </p>
          </div>

          {canEditCouncil && (
            <button
              type="button"
              onClick={onOpenInbox}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0 whitespace-nowrap hover:brightness-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                inbox
              </span>
              <span>กล่องข้อความ ({inboxCount})</span>
              {unreadInboxCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-light-error text-light-on-error font-mono text-label-sm leading-none tabular-nums">
                  {unreadInboxCount} ใหม่
                </span>
              )}
            </button>
          )}
        </div>

        <form onSubmit={handleConsultSubmit} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">ส่งถึงใคร</span>
              <select
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container"
              >
                <option value="สภานักเรียนส่วนรวม">สภานักเรียนส่วนรวม (ทุกคน)</option>
                {members.map((m) => {
                  const firstName = m.name.split(' ')[0];
                  const val = `${firstName} (${m.role})`;
                  return (
                    <option key={m.id} value={val}>
                      {firstName} — {m.role}
                    </option>
                  );
                })}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">หมวดหมู่เรื่อง</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container"
              >
                <option value="ปรึกษาปัญหาส่วนตัว">ปรึกษาปัญหาส่วนตัว</option>
                <option value="เสนอแนะกิจกรรมโรงเรียน">เสนอแนะกิจกรรมโรงเรียน</option>
                <option value="เรื่องสวัสดิการ/สิ่งอำนวยความสะดวก">เรื่องสวัสดิการ / สิ่งอำนวยความสะดวก</option>
                <option value="อื่นๆ">เรื่องอื่นๆ</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              ชื่อเล่น หรือช่องทางติดต่อกลับ (ไม่บังคับ)
            </span>
            <input
              type="text"
              value={sender}
              onChange={(e) => {
                const val = e.target.value;
                setSender(val);
                if (val.trim()) setIsAnon(false);
              }}
              placeholder="เว้นว่างไว้ได้หากต้องการส่งแบบไม่ระบุตัวตน"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary-container"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">ข้อความของคุณ</span>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="พิมพ์เรื่องที่ต้องการปรึกษาหรือบอกเล่าให้สภานักเรียนฟังได้เลย..."
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary-container"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isAnon}
                onChange={(e) => setIsAnon(e.target.checked)}
                className="rounded border-light-outline text-light-primary focus:ring-light-primary-container"
              />
              <span className="font-body text-body-md text-light-on-surface-variant">
                ซ่อนตัวตนผู้ส่ง (Anonymous)
              </span>
            </label>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg shadow-sm hover:brightness-95 active:scale-95 transition-transform duration-state-change whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                send
              </span>
              <span>ส่งข้อความส่วนตัว</span>
            </button>
          </div>
        </form>

        {/* Success Confirmation Banner */}
        {lastTicket && (
          <div className="mt-gutter-lg rounded-lg bg-light-secondary-container p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex items-start gap-gutter-md">
              <span
                className="material-symbols-outlined text-headline-md text-light-on-secondary-container shrink-0"
                aria-hidden="true"
              >
                check_circle
              </span>
              <div>
                <p className="font-title text-title-md text-light-on-secondary-container">
                  ส่งคำปรึกษาและเชื่อมกับแชทสภาเรียบร้อยแล้ว
                </p>
                <p className="font-body text-body-md text-light-on-secondary-container mt-gutter-xs">
                  รหัสอ้างอิง: <span className="font-mono font-semibold">{lastTicket}</span> —
                  สภานักเรียนได้รับข้อความแล้ว สามารถคุยต่อในแชท Messenger ได้ทันที
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenConsultationChat(lastTicket)}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm shadow-xs hover:brightness-95 active:scale-95 transition-transform shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                chat
              </span>
              <span>เปิดแชท Messenger เรื่องนี้</span>
            </button>
          </div>
        )}
      </div>

      {/* ช่องทางติดต่อพรีออเดอร์กระเป๋าผ้า TNW */}
      <div
        id="merch"
        className={`lg:col-span-5 rounded-xl bg-light-secondary text-light-on-secondary p-gutter-lg md:p-gutter-xl shadow-xl ring-1 ring-light-outline-variant/60 flex flex-col gap-gutter-lg transition-shadow ${
          focusedSection === 'merch' ? 'ring-2 ring-light-primary-container' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs flex-wrap">
            <span
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${
                !merch.isPreorderOpen
                  ? 'bg-light-error-container text-light-on-error-container'
                  : remaining <= 0
                  ? 'bg-light-surface-container-high text-light-on-surface-variant'
                  : 'bg-light-primary-container text-light-on-primary-container'
              }`}
            >
              {!merch.isPreorderOpen
                ? 'ปิดรับพรีออเดอร์'
                : remaining <= 0
                ? 'ครบจำนวนแล้ว'
                : 'เปิดรับพรีออเดอร์'}
            </span>
            {canEditCouncil && (
              <button
                type="button"
                onClick={onTogglePreorderOpen}
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:brightness-95 active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  {merch.isPreorderOpen ? 'toggle_on' : 'toggle_off'}
                </span>
                <span>{merch.isPreorderOpen ? 'ปิดรับ' : 'เปิดรับ'}</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span className="font-mono text-mono-md opacity-90 tabular-nums">{merch.price}</span>
            <button
              type="button"
              onClick={onOpenEditMerch}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-inverse-surface/25 text-light-on-secondary font-label text-label-sm hover:bg-light-inverse-surface/40 active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                {canEditCouncil ? 'edit' : 'lock'}
              </span>
              <span>{canEditCouncil ? 'แก้ไข/ตั้งค่า' : 'แก้ไข (เฉพาะสภา)'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-lg overflow-hidden bg-light-surface-container-lowest aspect-[4/3] flex items-center justify-center relative">
          {!merchImgError && merch.photo ? (
            <img
              src={merch.photo}
              alt="กระเป๋าผ้า TNW รุ่นพิเศษ ลาย NEW GEN TNW"
              referrerPolicy="no-referrer"
              onError={() => setMerchImgError(true)}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-surface-enter"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-gutter-lg text-center text-light-secondary gap-gutter-sm">
              <span className="material-symbols-outlined text-display-lg-mobile" aria-hidden="true">
                shopping_bag
              </span>
              <span className="font-title text-title-md">NEW GEN TNW Tote Bag</span>
            </div>
          )}
        </div>

        <div>
          <h2 className="font-headline text-headline-md text-light-on-secondary">
            พรีออเดอร์กระเป๋าผ้า TNW
          </h2>
          <p className="font-body text-body-md opacity-90 mt-gutter-xs">{merch.desc}</p>
        </div>

        {/* Pre-order Quota & Remaining Counter */}
        <div className="rounded-lg bg-light-inverse-surface/60 border border-light-outline/30 p-gutter-md flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-inverse-on-surface opacity-90">
              จำนวนที่เหลือให้พรีออเดอร์
            </span>
            <span className="font-mono text-title-md text-light-inverse-primary tabular-nums font-semibold">
              {remaining} / {maxOrders} ใบ
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container-lowest/20 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                remaining === 0 ? 'bg-light-error-container' : 'bg-light-primary-container'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
            <span className="font-body text-label-sm text-light-inverse-on-surface opacity-85 tabular-nums">
              จองแล้ว {preordersTotalQty} ใบ ({preordersCount} ออเดอร์)
            </span>
            {canEditCouncil && (
              <button
                type="button"
                onClick={onOpenPreorderList}
                className="font-label text-label-sm text-light-inverse-primary hover:underline cursor-pointer whitespace-nowrap"
              >
                ดูรายการจอง ({preordersCount})
              </button>
            )}
          </div>
        </div>

        <div className="rounded-lg bg-light-inverse-surface p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-lg text-light-inverse-primary" aria-hidden="true">
                chat
              </span>
              <div>
                <p className="font-body text-label-sm text-light-inverse-on-surface opacity-80">
                  LINE Official สำหรับสั่งจอง
                </p>
                <p className="font-mono text-mono-md text-light-inverse-on-surface">@newgentnw.shop</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onCopyText('@newgentnw.shop', 'คัดลอก LINE OA สำหรับพรีออเดอร์แล้ว')}
              className="px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:brightness-95 active:scale-95 transition-transform shrink-0 whitespace-nowrap cursor-pointer"
            >
              คัดลอก
            </button>
          </div>

          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline/30">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-lg text-light-inverse-primary" aria-hidden="true">
                photo_camera
              </span>
              <div>
                <p className="font-body text-label-sm text-light-inverse-on-surface opacity-80">
                  Instagram Direct
                </p>
                <p className="font-mono text-mono-md text-light-inverse-on-surface">@newgen.tnw</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onCopyText('@newgen.tnw', 'คัดลอก Instagram @newgen.tnw แล้ว')}
              className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-high active:scale-95 transition-transform shrink-0 whitespace-nowrap cursor-pointer"
            >
              คัดลอก
            </button>
          </div>

          {/* Merch LINE QR Code Slot */}
          <div className="pt-gutter-sm border-t border-light-outline/30 flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-16 h-16 rounded-md bg-light-surface-container-lowest flex items-center justify-center overflow-hidden shrink-0">
                {merchQrUrl ? (
                  <img src={merchQrUrl} alt="QR Code ไลน์พรีออเดอร์" className="w-full h-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
                    qr_code_2
                  </span>
                )}
              </div>
              <div>
                <p className="font-label text-label-lg text-light-inverse-on-surface">QR Code ไลน์พรีออเดอร์</p>
                <p className="font-body text-label-sm text-light-inverse-on-surface opacity-80">
                  สแกนสั่งจองกระเป๋าผ้า
                </p>
              </div>
            </div>
            <input
              ref={merchQrInputRef}
              type="file"
              accept="image/*"
              onChange={handleMerchQrFile}
              className="sr-only"
            />
            <button
              type="button"
              onClick={handleMerchQrClick}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:brightness-95 active:scale-95 transition-transform shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                {canEditQR ? 'upload' : 'lock'}
              </span>
              <span>{merchQrUrl ? 'เปลี่ยน QR Code' : 'ใส่ QR'}</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          disabled={!isAvailable}
          onClick={onOpenPreorder}
          className={`w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full font-label text-label-lg shadow-sm transition-transform duration-state-change whitespace-nowrap ${
            isAvailable
              ? 'bg-light-primary-container text-light-on-primary-container hover:brightness-95 active:scale-95 cursor-pointer'
              : 'bg-light-inverse-surface/50 text-light-inverse-on-surface/70 cursor-not-allowed'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {isAvailable ? 'shopping_bag' : 'block'}
          </span>
          <span>
            {!merch.isPreorderOpen
              ? 'ปิดรับพรีออเดอร์ชั่วคราว'
              : remaining <= 0
              ? 'ครบจำนวนที่เปิดรับแล้ว'
              : `ลงชื่อจองกระเป๋าผ้า TNW (เหลือ ${remaining} ใบ)`}
          </span>
        </button>
      </div>
    </section>
  );
};
