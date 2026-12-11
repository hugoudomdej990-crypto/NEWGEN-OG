import React, { useEffect, useRef, useState } from 'react';
import { CouncilMember, InboxMessage, PageView, Role } from '../types';

interface FloatingWidgetsProps {
  page: PageView;
  role: Role;
  guestNickname: string;
  clientId: string;
  myThreadIds: string[];
  members: CouncilMember[];
  inboxMessages: InboxMessage[];
  sideChatTickets: Record<string, string>;
  toastMessage: string | null;
  messengerOpen: boolean;
  activeThreadId: string | null;
  onSetMessengerOpen: (open: boolean) => void;
  onSelectThread: (threadId: string | null) => void;
  onOpenInboxModal: () => void;
  onNavigateSection: (sectionId: string) => void;
  onStartChatThread: (target: string, text: string) => string;
  onReplyThread: (threadId: string, text: string, from: 'user' | 'council') => void;
  onMarkThreadRead: (threadId: string, isRead: boolean) => void;
  onMarkUserThreadSeen: (threadId: string) => void;
}

export const FloatingWidgets: React.FC<FloatingWidgetsProps> = ({
  page,
  role,
  guestNickname,
  clientId,
  myThreadIds,
  members,
  inboxMessages,
  sideChatTickets,
  toastMessage,
  messengerOpen,
  activeThreadId,
  onSetMessengerOpen,
  onSelectThread,
  onOpenInboxModal,
  onNavigateSection,
  onStartChatThread,
  onReplyThread,
  onMarkThreadRead,
  onMarkUserThreadSeen,
}) => {
  const [composeTarget, setComposeTarget] = useState('สภานักเรียนส่วนรวม');
  const [councilPersonFilter, setCouncilPersonFilter] = useState<string>('all');
  const [councilTab, setCouncilTab] = useState<'all' | 'unread' | 'consultation'>('all');
  const [chatInput, setChatInput] = useState('');

  const messagesBoxRef = useRef<HTMLDivElement>(null);

  const canEditCouncil = role === 'council' || role === 'president' || role === 'admin';
  const senderKey = guestNickname.trim() || '__anon__';

  // Threads visible in Messenger
  const studentThreads = inboxMessages.filter(
    (m) => (clientId && m.clientId === clientId) || myThreadIds.includes(m.id)
  );

  const councilFilteredThreads = inboxMessages.filter((m) => {
    if (councilTab === 'unread' && m.isRead) return false;
    if (councilTab === 'consultation' && m.source === 'chat') return false;
    if (councilPersonFilter === 'general') {
      return m.recipient.includes('สภานักเรียนส่วนรวม');
    }
    if (councilPersonFilter !== 'all') {
      return m.recipient.includes(councilPersonFilter);
    }
    return true;
  });

  const visibleThreads = canEditCouncil ? councilFilteredThreads : studentThreads;

  const activeThread = activeThreadId
    ? inboxMessages.find((m) => m.id === activeThreadId) || null
    : null;

  // For student composing a new recipient room (when activeThreadId is null and compose view is open)
  const [isComposingNew, setIsComposingNew] = useState(false);

  const badgeCount = canEditCouncil
    ? inboxMessages.filter((m) => !m.isRead).length
    : studentThreads.filter((m) => m.hasUnreadForUser).length;

  const resolveMemberByRecipient = (recipient: string): CouncilMember | undefined =>
    members.find((m) => recipient.includes(m.name.split(' ')[0]));

  const activeMember = activeThread
    ? resolveMemberByRecipient(activeThread.recipient)
    : isComposingNew
    ? resolveMemberByRecipient(composeTarget)
    : undefined;

  useEffect(() => {
    if (messagesBoxRef.current) {
      messagesBoxRef.current.scrollTop = messagesBoxRef.current.scrollHeight;
    }
  }, [activeThread?.id, activeThread?.replies?.length, messengerOpen, isComposingNew]);

  // Mark seen when student or council views an active thread
  useEffect(() => {
    if (!messengerOpen || !activeThread) return;
    if (canEditCouncil && !activeThread.isRead) {
      onMarkThreadRead(activeThread.id, true);
    } else if (!canEditCouncil && activeThread.hasUnreadForUser) {
      onMarkUserThreadSeen(activeThread.id);
    }
  }, [messengerOpen, activeThread, canEditCouncil, onMarkThreadRead, onMarkUserThreadSeen]);

  const handleOpenRecipientRoom = (target: string) => {
    const roomKey = `${senderKey}::${target}`;
    const existingId = sideChatTickets[roomKey];
    const existing = existingId ? inboxMessages.find((m) => m.id === existingId) : undefined;
    if (existing) {
      setIsComposingNew(false);
      onSelectThread(existing.id);
    } else {
      setComposeTarget(target);
      onSelectThread(null);
      setIsComposingNew(true);
    }
  };

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;

    if (activeThread) {
      onReplyThread(activeThread.id, text, canEditCouncil ? 'council' : 'user');
    } else if (!canEditCouncil) {
      const createdId = onStartChatThread(composeTarget, text);
      setIsComposingNew(false);
      onSelectThread(createdId);
    }
    setChatInput('');
  };

  const getThreadPreview = (thread: InboxMessage) => {
    const replies = thread.replies || [];
    if (replies.length === 0) return thread.message;
    const last = replies[replies.length - 1];
    return `${last.from === 'council' ? 'สภา' : last.sender}: ${last.text}`;
  };

  return (
    <>
      {/* Floating Side Shortcut Dock (Home view only) */}
      {page === 'home' && (
        <nav
          aria-label="ปุ่มทางลัดข้าง"
          className="fixed right-gutter-md top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant shadow-lg"
        >
          {[
            { id: 'top', icon: 'home', label: 'หน้าแรก' },
            { id: 'calendar', icon: 'calendar_month', label: 'ปฏิทินกิจกรรม' },
            { id: 'council', icon: 'groups', label: 'ทำเนียบสภา' },
            { id: 'consultation', icon: 'forum', label: 'กล่องคำปรึกษา' },
            { id: 'merch', icon: 'shopping_bag', label: 'กระเป๋าผ้า TNW' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateSection(item.id)}
              aria-label={item.label}
              className="group relative w-10 h-10 rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {item.icon}
              </span>
              <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-state-change absolute right-12 px-gutter-sm py-gutter-xs rounded-md bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm whitespace-nowrap shadow-md">
                {item.label}
              </span>
            </button>
          ))}
        </nav>
      )}

      {/* Floating Messenger Widget ("คุยกับสภา" / "แชทสภา") */}
      <div className="fixed safe-floating-pos z-40 flex flex-col items-end gap-gutter-sm">
        {messengerOpen && (
          <section
            id="side-chat-drawer"
            aria-label="Messenger สภานักเรียน"
            className="w-80 sm:w-96 max-w-[calc(100vw-2rem)] h-[30rem] max-h-[calc(100dvh-7.5rem)] rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Messenger Header */}
            <header className="p-gutter-md bg-light-secondary text-light-on-secondary flex items-center justify-between gap-gutter-sm shrink-0">
              <div className="flex items-center gap-gutter-sm min-w-0">
                {(activeThread || isComposingNew) && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectThread(null);
                      setIsComposingNew(false);
                    }}
                    aria-label="กลับรายการแชท"
                    className="w-8 h-8 rounded-full bg-light-inverse-surface/20 text-light-on-secondary inline-flex items-center justify-center hover:bg-light-inverse-surface/30 shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_back
                    </span>
                  </button>
                )}

                <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center overflow-hidden shrink-0">
                  {activeMember?.photo ? (
                    <img
                      src={activeMember.photo}
                      alt={activeMember.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {canEditCouncil ? 'forum' : 'support_agent'}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-title text-title-md truncate">
                    {activeThread
                      ? canEditCouncil
                        ? `${activeThread.sender} → ${activeThread.recipient.split(' ')[0]}`
                        : activeThread.recipient
                      : isComposingNew
                      ? composeTarget
                      : canEditCouncil
                      ? 'แชทสภา (Messenger)'
                      : 'แชทสภานักเรียน'}
                  </p>
                  <p className="font-body text-label-sm opacity-90 truncate">
                    {activeThread
                      ? `${activeThread.id} • ${activeThread.topic}`
                      : isComposingNew
                      ? guestNickname
                        ? `ผู้ส่ง: ${guestNickname}`
                        : 'ไม่เปิดเผยตัวตน'
                      : canEditCouncil
                      ? `ข้อความเข้า ${inboxMessages.length} ห้อง • ตอบสดได้เลย`
                      : 'เชื่อมตรงกล่องคำปรึกษา & สภา'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-gutter-xs shrink-0">
                {canEditCouncil && !activeThread && (
                  <button
                    type="button"
                    onClick={() => {
                      onSetMessengerOpen(false);
                      onOpenInboxModal();
                    }}
                    title="เปิดกล่องข้อความแบบเต็มจอ"
                    aria-label="เปิดกล่องข้อความแบบเต็มจอ"
                    className="w-8 h-8 rounded-full bg-light-inverse-surface/20 text-light-on-secondary inline-flex items-center justify-center hover:bg-light-inverse-surface/30 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      open_in_full
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSetMessengerOpen(false)}
                  aria-label="พับหน้าต่างแชท"
                  className="w-8 h-8 rounded-full bg-light-inverse-surface/20 text-light-on-secondary inline-flex items-center justify-center hover:bg-light-inverse-surface/30 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </header>

            {/* VIEW 1: Messenger Conversation List */}
            {!activeThread && !isComposingNew ? (
              <div className="flex-1 min-h-0 flex flex-col bg-light-surface">
                {canEditCouncil ? (
                  /* Council Filters */
                  <div className="p-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex flex-col gap-gutter-xs shrink-0">
                    <div className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar">
                      {[
                        { id: 'all', label: `ทั้งหมด (${inboxMessages.length})` },
                        {
                          id: 'unread',
                          label: `ยังไม่อ่าน (${inboxMessages.filter((m) => !m.isRead).length})`,
                        },
                        {
                          id: 'consultation',
                          label: `กล่องปรึกษา (${inboxMessages.filter((m) => m.source !== 'chat').length})`,
                        },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setCouncilTab(tab.id as 'all' | 'unread' | 'consultation')}
                          className={`px-gutter-sm py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer ${
                            councilTab === tab.id
                              ? 'bg-light-primary-container text-light-on-primary-container'
                              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                    <select
                      value={councilPersonFilter}
                      onChange={(e) => setCouncilPersonFilter(e.target.value)}
                      aria-label="กรองตามผู้รับ"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-body text-label-sm text-light-on-surface"
                    >
                      <option value="all">แสดงผู้รับ: ทุกคน</option>
                      <option value="general">เฉพาะ สภานักเรียนส่วนรวม</option>
                      {members.map((m) => {
                        const firstName = m.name.split(' ')[0];
                        return (
                          <option key={m.id} value={firstName}>
                            ถึง {firstName} — {m.role}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                ) : (
                  /* Student Quick Start New Chat Bar */
                  <div className="p-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex flex-col gap-gutter-xs shrink-0">
                    <div className="flex items-center gap-gutter-xs">
                      <select
                        value={composeTarget}
                        onChange={(e) => setComposeTarget(e.target.value)}
                        aria-label="เลือกผู้รับข้อความ"
                        className="flex-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-body text-label-sm text-light-on-surface"
                      >
                        <option value="สภานักเรียนส่วนรวม">สภานักเรียนส่วนรวม</option>
                        {members.map((m) => {
                          const label = `${m.name.split(' ')[0]} (${m.role})`;
                          return (
                            <option key={m.id} value={label}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleOpenRecipientRoom(composeTarget)}
                        className="px-gutter-md py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm whitespace-nowrap shrink-0 hover:brightness-95 cursor-pointer"
                      >
                        ทักแชท
                      </button>
                    </div>
                  </div>
                )}

                {/* Thread List */}
                <div className="flex-1 min-h-0 overflow-y-auto ios-scroll p-gutter-sm flex flex-col gap-gutter-xs">
                  {visibleThreads.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-gutter-lg gap-gutter-xs">
                      <span className="material-symbols-outlined text-headline-lg text-light-secondary" aria-hidden="true">
                        chat_bubble_outline
                      </span>
                      <p className="font-title text-title-md text-light-on-surface">
                        {canEditCouncil ? 'ยังไม่มีข้อความในหมวดนี้' : 'ยังไม่มีประวัติแชท'}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant text-pretty">
                        {canEditCouncil
                          ? 'ข้อความจากกล่องคำปรึกษาส่วนตัวและแชทนักเรียนจะเด้งมาที่นี่ทันที'
                          : 'กดปุ่ม "ทักแชท" ด้านบน หรือส่งจากกล่องคำปรึกษาส่วนตัวเพื่อเริ่มคุยกับสภาได้เลย'}
                      </p>
                    </div>
                  ) : (
                    visibleThreads.map((thread) => {
                      const member = resolveMemberByRecipient(thread.recipient);
                      const isUnread = canEditCouncil ? !thread.isRead : Boolean(thread.hasUnreadForUser);
                      return (
                        <button
                          key={thread.id}
                          type="button"
                          onClick={() => {
                            setIsComposingNew(false);
                            onSelectThread(thread.id);
                          }}
                          className={`w-full text-left rounded-xl p-gutter-sm border flex items-start gap-gutter-sm transition-colors cursor-pointer ${
                            isUnread
                              ? 'bg-light-primary-container/25 border-light-primary'
                              : 'bg-light-surface-container-lowest border-light-outline-variant hover:bg-light-surface-container-low'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center overflow-hidden shrink-0">
                            {member?.photo ? (
                              <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                                {thread.source === 'chat' ? 'chat' : 'shield_lock'}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-gutter-xs">
                              <span className="font-label text-label-lg text-light-on-surface truncate">
                                {canEditCouncil ? thread.sender : thread.recipient.split(' ')[0]}
                              </span>
                              <span className="font-body text-label-sm text-light-on-surface-variant shrink-0">
                                {thread.time}
                              </span>
                            </div>
                            <div className="flex items-center gap-gutter-xs mt-0.5 flex-wrap">
                              <span
                                className={`px-1.5 py-0.2 rounded-full font-label text-label-sm ${
                                  thread.source === 'chat'
                                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                                    : 'bg-light-primary-container text-light-on-primary-container'
                                }`}
                              >
                                {thread.source === 'chat' ? 'แชท' : 'กล่องปรึกษา'}
                              </span>
                              <span className="font-mono text-label-sm text-light-on-surface-variant truncate">
                                {canEditCouncil ? `ถึง ${thread.recipient.split(' ')[0]}` : thread.topic}
                              </span>
                            </div>
                            <p className="font-body text-label-sm text-light-on-surface-variant truncate mt-1">
                              {getThreadPreview(thread)}
                            </p>
                          </div>
                          {isUnread && (
                            <span className="w-2.5 h-2.5 rounded-full bg-light-error shrink-0 mt-1.5" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              /* VIEW 2: Active Messenger Conversation Room */
              <>
                {activeThread && (
                  <div className="px-gutter-md py-gutter-xs bg-light-primary-container/25 border-b border-light-outline-variant flex items-center justify-between gap-gutter-xs shrink-0">
                    <span className="font-label text-label-sm text-light-on-surface truncate">
                      {activeThread.source === 'chat' ? 'ห้องแชทส่วนตัว' : `กล่องปรึกษา: ${activeThread.topic}`}
                    </span>
                    <span className="font-mono text-label-sm text-light-primary shrink-0">
                      {activeThread.id}
                    </span>
                  </div>
                )}

                <div
                  ref={messagesBoxRef}
                  className="p-gutter-md flex flex-col gap-gutter-sm bg-light-surface min-h-0 flex-1 overflow-y-auto ios-scroll"
                >
                  {activeThread ? (
                    <>
                      {/* Initial consultation / message */}
                      {(() => {
                        const isMine = !canEditCouncil;
                        return (
                          <div className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                            <div
                              className={`max-w-[85%] rounded-xl px-gutter-sm py-gutter-xs ${
                                isMine
                                  ? 'bg-light-primary-container text-light-on-primary-container'
                                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                              }`}
                            >
                              <p className="font-body text-body-md text-pretty">{activeThread.message}</p>
                            </div>
                            <span className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs">
                              {isMine ? `คุณ (${activeThread.sender})` : activeThread.sender} • {activeThread.time}
                            </span>
                          </div>
                        );
                      })()}

                      {/* Replies */}
                      {(activeThread.replies || []).map((rep) => {
                        const isMine = canEditCouncil ? rep.from === 'council' : rep.from === 'user';
                        return (
                          <div key={rep.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                            <div
                              className={`max-w-[85%] rounded-xl px-gutter-sm py-gutter-xs ${
                                isMine
                                  ? 'bg-light-primary-container text-light-on-primary-container'
                                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                              }`}
                            >
                              <p className="font-body text-body-md text-pretty">{rep.text}</p>
                            </div>
                            <span className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs">
                              {isMine ? 'คุณ' : rep.sender} • {rep.time}
                            </span>
                          </div>
                        );
                      })}

                      {(!activeThread.replies || activeThread.replies.length === 0) && !canEditCouncil && (
                        <p className="text-center font-body text-label-sm text-light-on-surface-variant py-gutter-xs">
                          ส่งถึงกล่องข้อความสภาเรียบร้อย • พิมพ์คุยต่อได้เลย หรือรอสภาตอบกลับแบบเรียลไทม์
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-start">
                      <div className="max-w-[85%] rounded-xl px-gutter-sm py-gutter-xs bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface">
                        <p className="font-body text-body-md text-pretty">
                          สวัสดีครับ นี่คือห้องแชทตรงถึง {composeTarget} พิมพ์ข้อความพูดคุยได้ทันทีเลยครับ
                        </p>
                      </div>
                      <span className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs">
                        {composeTarget} • พร้อมตอบ
                      </span>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleSendSubmit}
                  className="p-gutter-sm bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center gap-gutter-xs shrink-0"
                >
                  <input
                    type="text"
                    required
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={
                      canEditCouncil
                        ? 'พิมพ์ตอบกลับนักเรียน...'
                        : `ส่งข้อความถึง ${(activeThread?.recipient || composeTarget).split(' ')[0]}...`
                    }
                    className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container"
                  />
                  <button
                    type="submit"
                    aria-label="ส่งข้อความ"
                    className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center hover:brightness-95 active:scale-95 transition-transform shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      send
                    </span>
                  </button>
                </form>
              </>
            )}
          </section>
        )}

        {/* Floating Toggle Button */}
        <button
          type="button"
          onClick={() => onSetMessengerOpen(!messengerOpen)}
          aria-expanded={messengerOpen}
          aria-controls="side-chat-drawer"
          className="relative inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container border border-light-primary shadow-xl font-label text-label-lg hover:brightness-95 active:scale-95 transition-transform duration-state-change whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            chat
          </span>
          <span>{canEditCouncil ? 'แชทสภา' : 'คุยกับสภา'}</span>
          {badgeCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-error text-light-on-error font-mono text-label-sm leading-none tabular-nums">
              {badgeCount}
            </span>
          )}
        </button>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed safe-toast-home z-50 max-w-[calc(100vw-2rem)] flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-inverse-surface text-light-inverse-on-surface shadow-lg font-label text-label-lg animate-enter"
        >
          <span className="material-symbols-outlined text-title-md text-light-inverse-primary shrink-0" aria-hidden="true">
            check_circle
          </span>
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </>
  );
};
