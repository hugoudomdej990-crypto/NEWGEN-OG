import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarSection } from './components/CalendarSection';
import { ConsultationAndMerchSection } from './components/ConsultationAndMerchSection';
import { CouncilDirectoryPage } from './components/CouncilDirectoryPage';
import { CouncilPreviewSection } from './components/CouncilPreviewSection';
import { FloatingWidgets } from './components/FloatingWidgets';
import { Header } from './components/Header';
import {
  AddEventModal,
  GuestNicknameModal,
  InboxModal,
  LoginModal,
  MemberModal,
  MerchEditModal,
  PreorderListModal,
  PreorderModal,
  PrivateChatModal,
  SiteEditModal,
} from './components/Modals';
import {
  BG_THEMES,
  DEFAULT_EVENTS,
  DEFAULT_INBOX,
  DEFAULT_MEMBERS,
  DEFAULT_MERCH,
  DEFAULT_SITE_CONTENT,
  DEPARTMENTS,
  HERO_POSTER_URL,
} from './data/defaults';
import {
  CalendarEvent,
  ChatMessage,
  CouncilMember,
  DepartmentId,
  InboxMessage,
  MerchData,
  PageView,
  PreorderRecord,
  Role,
  SiteContent,
  ThemeKey,
} from './types';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) ? parsed : fallback) as T;
    }
    if (fallback && typeof fallback === 'object') {
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback) as T;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

function saveStorage(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function safeScrollTo(top: number, smooth = true) {
  try {
    window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  } catch {
    window.scrollTo(0, top);
  }
}

function getOrCreateClientId(): string {
  try {
    const existing = localStorage.getItem('tnw_client_id');
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `cid-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('tnw_client_id', generated);
    return generated;
  } catch {
    return `cid-${Date.now()}`;
  }
}

function normalizeInbox(items: Array<Partial<InboxMessage>>): InboxMessage[] {
  return items.map((item, idx) => ({
    id: item.id || `TNW-${100 + idx}`,
    recipient: item.recipient || 'สภานักเรียนส่วนรวม',
    topic: item.topic || 'ปรึกษาปัญหาส่วนตัว',
    sender: item.sender || 'ไม่ระบุตัวตน',
    clientId: typeof item.clientId === 'string' ? item.clientId : undefined,
    source: item.source === 'chat' ? 'chat' : 'consultation',
    message: item.message || '',
    time: item.time || 'เมื่อสักครู่',
    isRead: typeof item.isRead === 'boolean' ? item.isRead : false,
    hasUnreadForUser: typeof item.hasUnreadForUser === 'boolean' ? item.hasUnreadForUser : false,
    replies: Array.isArray(item.replies) ? item.replies : [],
  }));
}

async function apiJson<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export default function App() {
  // Navigation state
  const [page, setPage] = useState<PageView>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('page') === 'council' ? 'council' : 'home';
  });
  const [activeDept, setActiveDept] = useState<DepartmentId | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const dept = params.get('dept') as DepartmentId | null;
    return dept && DEPARTMENTS.some((d) => d.id === dept) ? dept : null;
  });

  // Auth & Guest Nickname
  const [role, setRole] = useState<Role>('guest');
  const [guestNickname, setGuestNickname] = useState<string>(() => {
    try {
      return localStorage.getItem('tnw_guest_nickname') || '';
    } catch {
      return '';
    }
  });

  // Theme
  const [theme, setTheme] = useState<ThemeKey>(() => {
    try {
      const saved = localStorage.getItem('tnw_theme_v1') as ThemeKey | null;
      return saved && BG_THEMES[saved] ? saved : 'yellow-grey';
    } catch {
      return 'yellow-grey';
    }
  });

  const [clientId] = useState<string>(() => getOrCreateClientId());
  const [myThreadIds, setMyThreadIds] = useState<string[]>(() =>
    loadStorage<string[]>('tnw_my_thread_ids', [])
  );

  // Core App Data
  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    loadStorage<CalendarEvent[]>('tnw_calendar_events', DEFAULT_EVENTS)
  );
  const [members, setMembers] = useState<CouncilMember[]>(() =>
    loadStorage<CouncilMember[]>('tnw_council_members_v2', DEFAULT_MEMBERS)
  );
  const [inboxMessages, setInboxMessages] = useState<InboxMessage[]>(() =>
    normalizeInbox(loadStorage<Array<Partial<InboxMessage>>>('tnw_inbox_messages', DEFAULT_INBOX))
  );
  const [merch, setMerch] = useState<MerchData>(() => {
    const saved = loadStorage<Partial<MerchData>>('tnw_merch_data', DEFAULT_MERCH);
    return {
      ...DEFAULT_MERCH,
      ...saved,
      isPreorderOpen: typeof saved.isPreorderOpen === 'boolean' ? saved.isPreorderOpen : true,
      maxOrders: typeof saved.maxOrders === 'number' ? saved.maxOrders : DEFAULT_MERCH.maxOrders,
    };
  });
  const [preorders, setPreorders] = useState<PreorderRecord[]>(() => {
    const saved = loadStorage<Array<Partial<PreorderRecord>>>('tnw_preorders', []);
    return saved.map((item, idx) => ({
      id: item.id || `ORD-${Date.now()}-${idx}`,
      customerName: item.customerName || '',
      quantity: typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1,
      contact: item.contact || '',
      createdAt: item.createdAt || new Date().toISOString(),
    }));
  });
  const [siteContent, setSiteContent] = useState<SiteContent>(() =>
    loadStorage<SiteContent>('tnw_site_content', DEFAULT_SITE_CONTENT)
  );
  const [councilQrUrl, setCouncilQrUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('tnw_council_qr') || '';
    } catch {
      return '';
    }
  });
  const [merchQrUrl, setMerchQrUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('tnw_merch_qr') || '';
    } catch {
      return '';
    }
  });

  // Calendar View State
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(11); // December (0-indexed)
  const [selectedDateStr, setSelectedDateStr] = useState('2026-12-10');

  // Focused Section Ring Highlight
  const [focusedSection, setFocusedSection] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Modals State
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [nicknameModalOpen, setNicknameModalOpen] = useState(false);
  const [addEventModalOpen, setAddEventModalOpen] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<CouncilMember | null>(null);
  const [memberModalDefaultDept, setMemberModalDefaultDept] = useState<DepartmentId | undefined>(undefined);
  const [preorderModalOpen, setPreorderModalOpen] = useState(false);
  const [preorderListModalOpen, setPreorderListModalOpen] = useState(false);
  const [inboxModalOpen, setInboxModalOpen] = useState(false);
  const [siteEditModalOpen, setSiteEditModalOpen] = useState(false);
  const [merchEditModalOpen, setMerchEditModalOpen] = useState(false);

  const [sideChatTickets, setSideChatTickets] = useState<Record<string, string>>(() =>
    loadStorage<Record<string, string>>('tnw_side_chat_tickets', {})
  );
  const [messengerOpen, setMessengerOpen] = useState(false);
  const [activeMessengerThreadId, setActiveMessengerThreadId] = useState<string | null>(null);

  // Private Chat Modal State (used from Council Directory member cards)
  const [privateChatOpen, setPrivateChatOpen] = useState(false);
  const [privateChatTicketId, setPrivateChatTicketId] = useState<string | null>(null);
  const [privateChatMember, setPrivateChatMember] = useState<CouncilMember | null>(null);
  const [privateChatTopic, setPrivateChatTopic] = useState('');

  const canEditCouncil = role === 'council' || role === 'president' || role === 'admin';
  const canEditQR = role === 'president' || role === 'admin';
  const unreadInboxCount = inboxMessages.filter((m) => !m.isRead).length;
  const councilRoleLabel =
    role === 'admin'
      ? 'admin NEW GEN TNW'
      : role === 'president'
      ? 'CEO ประธานสภา'
      : 'กรรมการสภานักเรียน';
  const themeConfig = BG_THEMES[theme];

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const copyText = useCallback(
    (text: string, msg: string) => {
      const fallbackCopy = (): boolean => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('aria-hidden', 'true');
          ta.style.position = 'fixed';
          ta.style.top = '0';
          ta.style.left = '-9999px';
          ta.style.fontSize = '16px';
          ta.style.opacity = '0';
          document.body.appendChild(ta);

          // iOS Safari requires editable selection range to copy reliably
          const isIOS =
            /iPad|iPhone|iPod/.test(navigator.userAgent) ||
            (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
          if (isIOS) {
            ta.contentEditable = 'true';
            ta.readOnly = false;
            const range = document.createRange();
            range.selectNodeContents(ta);
            const sel = window.getSelection();
            sel?.removeAllRanges();
            sel?.addRange(range);
            ta.setSelectionRange(0, text.length);
          } else {
            ta.setAttribute('readonly', '');
            ta.select();
            ta.setSelectionRange(0, text.length);
          }

          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          return ok;
        } catch {
          return false;
        }
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast(msg))
          .catch(() => {
            fallbackCopy();
            showToast(msg);
          });
      } else {
        fallbackCopy();
        showToast(msg);
      }
    },
    [showToast]
  );

  // Sync theme to document.body and BroadcastChannel
  useEffect(() => {
    document.body.className = themeConfig.bodyClass;
  }, [themeConfig]);

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('tnw_theme_sync');
        channel.onmessage = (e) => {
          if (e.data?.theme && BG_THEMES[e.data.theme as ThemeKey]) {
            setTheme(e.data.theme as ThemeKey);
          }
        };
      }
    } catch {
      channel = null;
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'tnw_theme_v1' && e.newValue && BG_THEMES[e.newValue as ThemeKey]) {
        setTheme(e.newValue as ThemeKey);
      }
      if (e.key === 'tnw_inbox_messages' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            setInboxMessages(normalizeInbox(parsed as Array<Partial<InboxMessage>>));
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      try {
        channel?.close();
      } catch {
        // ignore
      }
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Real-time Server + WebSocket Sync across devices & tabs
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let disposed = false;
    let retryMs = 1000;

    const applyServerState = (state: {
      events?: CalendarEvent[];
      members?: CouncilMember[];
      inboxMessages?: Array<Partial<InboxMessage>>;
      merch?: Partial<MerchData>;
      preorders?: Array<Partial<PreorderRecord>>;
      siteContent?: SiteContent;
      councilQrUrl?: string;
      merchQrUrl?: string;
    }) => {
      if (Array.isArray(state.events)) setEvents(state.events);
      if (Array.isArray(state.members)) setMembers(state.members);
      if (Array.isArray(state.inboxMessages)) setInboxMessages(normalizeInbox(state.inboxMessages));
      if (state.merch && typeof state.merch === 'object') {
        setMerch((prev) => ({ ...prev, ...state.merch }));
      }
      if (Array.isArray(state.preorders)) {
        setPreorders(
          state.preorders.map((item, idx) => ({
            id: item.id || `ORD-${Date.now()}-${idx}`,
            customerName: item.customerName || '',
            quantity: typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1,
            contact: item.contact || '',
            createdAt: item.createdAt || new Date().toISOString(),
          }))
        );
      }
      if (state.siteContent && typeof state.siteContent === 'object') {
        setSiteContent(state.siteContent);
      }
      if (typeof state.councilQrUrl === 'string') setCouncilQrUrl(state.councilQrUrl);
      if (typeof state.merchQrUrl === 'string') setMerchQrUrl(state.merchQrUrl);
    };

    const connectWs = () => {
      if (disposed) return;
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
        ws.onopen = () => {
          retryMs = 1000;
        };
        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data as string);
            if (msg?.type === 'state:init' && msg.state) {
              applyServerState(msg.state);
            } else if (msg?.type === 'inbox:sync' && Array.isArray(msg.inboxMessages)) {
              setInboxMessages(normalizeInbox(msg.inboxMessages));
            } else if (msg?.type === 'state:patch' && msg.patch) {
              applyServerState(msg.patch);
            }
          } catch {
            // ignore malformed message
          }
        };
        ws.onclose = () => {
          if (disposed) return;
          reconnectTimer = window.setTimeout(() => {
            retryMs = Math.min(10000, retryMs * 2);
            connectWs();
          }, retryMs);
        };
      } catch {
        // ignore if WebSocket is unavailable
      }
    };

    apiJson<Parameters<typeof applyServerState>[0]>('/api/state').then((data) => {
      if (data && !disposed) applyServerState(data);
    });
    connectWs();

    const handleVisibilityOrOnline = () => {
      if (document.visibilityState === 'visible' && (!ws || ws.readyState !== WebSocket.OPEN)) {
        if (reconnectTimer) window.clearTimeout(reconnectTimer);
        connectWs();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityOrOnline);
    window.addEventListener('online', handleVisibilityOrOnline);

    return () => {
      disposed = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      document.removeEventListener('visibilitychange', handleVisibilityOrOnline);
      window.removeEventListener('online', handleVisibilityOrOnline);
      try {
        ws?.close();
      } catch {
        // ignore
      }
    };
  }, []);

  const handleChangeTheme = (nextTheme: ThemeKey) => {
    setTheme(nextTheme);
    try {
      localStorage.setItem('tnw_theme_v1', nextTheme);
    } catch {
      // ignore
    }
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('tnw_theme_sync');
        ch.postMessage({ theme: nextTheme });
        ch.close();
      }
    } catch {
      // ignore
    }
    showToast(`เปลี่ยนธีมพื้นหลังเป็น ${BG_THEMES[nextTheme].label} แล้ว`);
  };

  // Persist local caches
  useEffect(() => {
    saveStorage('tnw_calendar_events', events);
  }, [events]);
  useEffect(() => {
    const ok = saveStorage('tnw_council_members_v2', members);
    if (!ok) showToast('พื้นที่จัดเก็บบนเบราว์เซอร์เต็ม แนะนำให้ใช้รูปภาพขนาดเล็กลง');
  }, [members, showToast]);
  useEffect(() => {
    saveStorage('tnw_inbox_messages', inboxMessages);
  }, [inboxMessages]);
  useEffect(() => {
    const ok = saveStorage('tnw_merch_data', merch);
    if (!ok) showToast('พื้นที่จัดเก็บบนเบราว์เซอร์เต็ม แนะนำให้ใช้รูปภาพขนาดเล็กลง');
  }, [merch, showToast]);
  useEffect(() => {
    saveStorage('tnw_preorders', preorders);
  }, [preorders]);
  useEffect(() => {
    saveStorage('tnw_site_content', siteContent);
  }, [siteContent]);
  useEffect(() => {
    saveStorage('tnw_side_chat_tickets', sideChatTickets);
  }, [sideChatTickets]);
  useEffect(() => {
    saveStorage('tnw_my_thread_ids', myThreadIds);
  }, [myThreadIds]);

  const syncSectionToServer = useCallback((section: string, value: unknown) => {
    void apiJson(`/api/state/${section}`, {
      method: 'PUT',
      body: JSON.stringify({ value }),
    });
  }, []);

  // Update URL when navigating between Home and Council Directory
  useEffect(() => {
    try {
      const params = new URLSearchParams();
      if (page === 'council') {
        params.set('page', 'council');
        if (activeDept) params.set('dept', activeDept);
      }
      const qs = params.toString();
      const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore in restricted WebViews
    }
  }, [page, activeDept]);

  const navigateHome = (sectionId = 'top') => {
    setPage('home');
    setActiveDept(null);
    setTimeout(() => {
      if (sectionId === 'top') {
        safeScrollTo(0, true);
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
        const y = Math.max(0, el.getBoundingClientRect().top + scrollTop - 72);
        safeScrollTo(y, true);
        setFocusedSection(sectionId);
        window.setTimeout(() => setFocusedSection(null), 1200);
      }
    }, 50);
  };

  const navigateCouncil = (deptId?: DepartmentId) => {
    setPage('council');
    setActiveDept(deptId || null);
    safeScrollTo(0, true);
  };

  // Auth & Nickname Handlers
  const handleLoginLogoutClick = () => {
    if (canEditCouncil) {
      setRole('guest');
      showToast('ออกจากระบบแล้ว กลับสู่โหมดผู้เยี่ยมชม');
    } else {
      setLoginModalOpen(true);
    }
  };

  const handleSaveNickname = (nick: string) => {
    setGuestNickname(nick);
    try {
      if (nick) localStorage.setItem('tnw_guest_nickname', nick);
      else localStorage.removeItem('tnw_guest_nickname');
    } catch {
      // ignore
    }
    showToast(nick ? `ตั้งชื่อเล่นเป็น "${nick}" แล้ว` : 'ตั้งค่าเป็นไม่ระบุตัวตนแล้ว');
  };

  // Calendar Handlers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleOpenAddEvent = (dateStr?: string) => {
    if (!canEditCouncil) {
      showToast('เฉพาะสภานักเรียนเท่านั้น กรุณาเข้าสู่โหมดสภา');
      setLoginModalOpen(true);
      return;
    }
    if (dateStr) setSelectedDateStr(dateStr);
    setAddEventModalOpen(true);
  };

  const handleAddEvent = (ev: Omit<CalendarEvent, 'id'>) => {
    const nextEvents = [...events, { id: Date.now(), ...ev }];
    setEvents(nextEvents);
    syncSectionToServer('events', nextEvents);
    const [y, m] = ev.date.split('-').map(Number);
    if (y && m) {
      setCurrentYear(y);
      setCurrentMonth(m - 1);
    }
    setSelectedDateStr(ev.date);
    showToast(`เพิ่ม${ev.type}ลงปฏิทินแล้ว`);
  };

  const handleDeleteEvent = (id: number) => {
    if (role !== 'admin') return;
    const nextEvents = events.filter((e) => e.id !== id);
    setEvents(nextEvents);
    syncSectionToServer('events', nextEvents);
    showToast('ลบกิจกรรมเรียบร้อย');
  };

  // Member Handlers
  const handleOpenAddMember = (defaultDept?: DepartmentId) => {
    if (!canEditCouncil) {
      showToast('คนภายนอกไม่สามารถเพิ่มรายชื่อได้ กรุณาเข้าสู่โหมดสภา');
      setLoginModalOpen(true);
      return;
    }
    setEditingMember(null);
    setMemberModalDefaultDept(defaultDept);
    setMemberModalOpen(true);
  };

  const handleOpenEditMember = (member: CouncilMember) => {
    if (!canEditCouncil) {
      showToast('เฉพาะสภานักเรียนและ admin เท่านั้น');
      setLoginModalOpen(true);
      return;
    }
    setEditingMember(member);
    setMemberModalOpen(true);
  };

  const handleSaveMember = (
    data: Omit<CouncilMember, 'id' | 'posX' | 'posY'>,
    editId?: number
  ) => {
    let nextMembers: CouncilMember[];
    if (editId) {
      nextMembers = members.map((m) =>
        m.id === editId
          ? {
              ...m,
              ...data,
              photo: data.photo || m.photo,
            }
          : m
      );
      showToast('อัปเดตข้อมูลเรียบร้อย');
    } else {
      nextMembers = [
        ...members,
        {
          id: Date.now(),
          ...data,
          posX: 50,
          posY: 20,
        },
      ];
      showToast('เพิ่มรายชื่อกรรมการสภาเรียบร้อย');
    }
    setMembers(nextMembers);
    syncSectionToServer('members', nextMembers);
    if (page === 'council' && activeDept) {
      setActiveDept(data.dept);
    }
  };

  const handleDeleteMember = (id: number) => {
    if (role !== 'admin') return;
    const nextMembers = members.filter((m) => m.id !== id);
    setMembers(nextMembers);
    syncSectionToServer('members', nextMembers);
    showToast('ลบรายชื่อเรียบร้อย');
  };

  const handleUpdateMemberPhoto = (memberId: number, photoDataUrl: string) => {
    const target = members.find((m) => m.id === memberId);
    const nextMembers = members.map((m) =>
      m.id === memberId ? { ...m, photo: photoDataUrl, posX: 50, posY: 20 } : m
    );
    setMembers(nextMembers);
    syncSectionToServer('members', nextMembers);
    if (target) showToast(`อัปโหลดรูปเต็มตัวของ ${target.name} แล้ว`);
  };

  const handleUpdateMemberPhotoPos = (memberId: number, posX: number, posY: number) => {
    const nextMembers = members.map((m) => (m.id === memberId ? { ...m, posX, posY } : m));
    setMembers(nextMembers);
    syncSectionToServer('members', nextMembers);
  };

  // QR Upload Handlers
  const handleRequireQrAuth = () => {
    showToast('เฉพาะ admin NEW GEN TNW และประธานสภาเท่านั้นที่ใส่ QR Code ได้');
    setLoginModalOpen(true);
  };

  const handleUploadCouncilQr = (dataUrl: string) => {
    if (!canEditQR) return;
    setCouncilQrUrl(dataUrl);
    syncSectionToServer('councilQrUrl', dataUrl);
    try {
      localStorage.setItem('tnw_council_qr', dataUrl);
    } catch {
      // ignore
    }
    showToast('อัปโหลด QR Code ไลน์สภาเรียบร้อย');
  };

  const handleUploadMerchQr = (dataUrl: string) => {
    if (!canEditQR) return;
    setMerchQrUrl(dataUrl);
    syncSectionToServer('merchQrUrl', dataUrl);
    try {
      localStorage.setItem('tnw_merch_qr', dataUrl);
    } catch {
      // ignore
    }
    showToast('อัปโหลด QR Code ไลน์พรีออเดอร์เรียบร้อย');
  };

  // Consultation & Messenger Chat Handlers
  const handleSubmitConsultation = ({
    recipient,
    topic,
    sender,
    message,
    isAnon,
  }: {
    recipient: string;
    topic: string;
    sender: string;
    message: string;
    isAnon: boolean;
  }) => {
    const ticket = 'TNW-' + Math.floor(110 + Math.random() * 889);
    const nowLabel = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    const displaySender = isAnon || !sender ? 'ไม่ระบุตัวตน' : sender;
    const newThread: InboxMessage = {
      id: ticket,
      recipient,
      topic,
      sender: displaySender,
      clientId,
      source: 'consultation',
      message,
      time: nowLabel,
      isRead: false,
      hasUnreadForUser: false,
      replies: [],
    };

    setInboxMessages((prev) => [newThread, ...prev]);
    setMyThreadIds((prev) => (prev.includes(ticket) ? prev : [ticket, ...prev]));

    const senderKey = guestNickname.trim() || '__anon__';
    const roomKey = `${senderKey}::${recipient}`;
    setSideChatTickets((prev) => ({ ...prev, [roomKey]: ticket }));

    void apiJson('/api/inbox', {
      method: 'POST',
      body: JSON.stringify(newThread),
    });

    // Link directly into Messenger drawer for this thread
    setActiveMessengerThreadId(ticket);
    setMessengerOpen(true);
    showToast('ส่งเข้ากล่องสภาแล้ว และเปิดห้องแชท Messenger ให้เรียบร้อย');
    return ticket;
  };

  const handleOpenConsultationChat = (ticketId: string) => {
    setActiveMessengerThreadId(ticketId);
    setMessengerOpen(true);
  };

  const handleStartMemberChat = (member: CouncilMember) => {
    const target = `${member.name.split(' ')[0]} (${member.role})`;
    const senderKey = guestNickname.trim() || '__anon__';
    const roomKey = `${senderKey}::${target}`;
    const existingId = sideChatTickets[roomKey];
    const existingThread = existingId
      ? inboxMessages.find((m) => m.id === existingId)
      : inboxMessages.find(
          (m) =>
            ((clientId && m.clientId === clientId) || myThreadIds.includes(m.id)) &&
            m.recipient.includes(member.name.split(' ')[0])
        );

    setPrivateChatTicketId(existingThread ? existingThread.id : null);
    setPrivateChatMember(member);
    setPrivateChatTopic(existingThread ? existingThread.topic : `แชทส่วนตัวกับ ${member.name.split(' ')[0]}`);
    setPrivateChatOpen(true);
  };

  const handleStartMessengerThread = (target: string, text: string): string => {
    const nowLabel = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    const senderKey = guestNickname.trim() || '__anon__';
    const roomKey = `${senderKey}::${target}`;
    const ticket = 'CHAT-' + Math.floor(110 + Math.random() * 889);

    const newThread: InboxMessage = {
      id: ticket,
      recipient: target,
      topic: `แชทตรงกับ ${target.split(' ')[0]}`,
      sender: guestNickname || 'ไม่ระบุตัวตน',
      clientId,
      source: 'chat',
      message: text,
      time: nowLabel,
      isRead: false,
      hasUnreadForUser: false,
      replies: [],
    };

    setInboxMessages((prev) => [newThread, ...prev]);
    setMyThreadIds((prev) => (prev.includes(ticket) ? prev : [ticket, ...prev]));
    setSideChatTickets((prev) => ({ ...prev, [roomKey]: ticket }));

    void apiJson('/api/inbox', {
      method: 'POST',
      body: JSON.stringify(newThread),
    });

    return ticket;
  };

  const handleReplyThread = (threadId: string, text: string, from: 'user' | 'council') => {
    const nowLabel = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    const replyId = `REP-${Date.now()}`;
    const senderName = from === 'council' ? councilRoleLabel : guestNickname || 'ไม่ระบุตัวตน';

    setInboxMessages((prev) =>
      prev.map((m) =>
        m.id === threadId
          ? {
              ...m,
              isRead: from === 'council',
              hasUnreadForUser: from === 'council',
              replies: [
                ...(m.replies || []),
                {
                  id: replyId,
                  from,
                  sender: senderName,
                  text,
                  time: nowLabel,
                },
              ],
            }
          : m
      )
    );

    void apiJson(`/api/inbox/${encodeURIComponent(threadId)}/reply`, {
      method: 'POST',
      body: JSON.stringify({
        id: replyId,
        from,
        sender: senderName,
        text,
        time: nowLabel,
      }),
    });
  };

  const handleSendPrivateChat = (text: string) => {
    if (privateChatTicketId && inboxMessages.some((m) => m.id === privateChatTicketId)) {
      handleReplyThread(privateChatTicketId, text, 'user');
      return;
    }

    const target = privateChatMember
      ? `${privateChatMember.name.split(' ')[0]} (${privateChatMember.role})`
      : 'สภานักเรียนส่วนรวม';
    const createdId = handleStartMessengerThread(target, text);
    setPrivateChatTicketId(createdId);
  };

  const handleReplyInbox = (id: string, replyText: string, senderName: string) => {
    if (!canEditCouncil) return;
    const nowLabel = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    const replyId = `REP-${Date.now()}`;

    setInboxMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              isRead: true,
              hasUnreadForUser: true,
              replies: [
                ...(m.replies || []),
                {
                  id: replyId,
                  from: 'council',
                  sender: senderName,
                  text: replyText,
                  time: nowLabel,
                },
              ],
            }
          : m
      )
    );

    void apiJson(`/api/inbox/${encodeURIComponent(id)}/reply`, {
      method: 'POST',
      body: JSON.stringify({
        id: replyId,
        from: 'council',
        sender: senderName,
        text: replyText,
        time: nowLabel,
      }),
    });

    showToast(`ส่งคำตอบกลับในรหัส ${id} แล้ว`);
  };

  const handleMarkThreadRead = useCallback(
    (id: string, isRead: boolean) => {
      if (!canEditCouncil) return;
      setInboxMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isRead } : m))
      );
      void apiJson(`/api/inbox/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ isRead }),
      });
    },
    [canEditCouncil]
  );

  const handleMarkUserThreadSeen = useCallback((id: string) => {
    setInboxMessages((prev) =>
      prev.map((m) => (m.id === id && m.hasUnreadForUser ? { ...m, hasUnreadForUser: false } : m))
    );
    void apiJson(`/api/inbox/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ hasUnreadForUser: false }),
    });
  }, []);

  const handleToggleReadInbox = (id: string) => {
    if (!canEditCouncil) return;
    const target = inboxMessages.find((m) => m.id === id);
    handleMarkThreadRead(id, !(target?.isRead ?? false));
  };

  const handleDeleteInbox = (id: string) => {
    if (!canEditCouncil) return;
    setInboxMessages((prev) => prev.filter((m) => m.id !== id));
    void apiJson(`/api/inbox/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    showToast('ลบข้อความออกจากกล่องสภาแล้ว');
  };

  const handleMarkAllInboxRead = () => {
    if (!canEditCouncil) return;
    setInboxMessages((prev) => prev.map((m) => ({ ...m, isRead: true })));
    void apiJson('/api/inbox/mark-all-read', { method: 'POST' });
    showToast('ทำเครื่องหมายว่าอ่านแล้วทั้งหมด');
  };

  // Merch Edit & Pre-order Handlers
  const handleOpenEditMerch = () => {
    if (!canEditCouncil) {
      showToast('เฉพาะสภานักเรียนและ admin เท่านั้นที่แก้ไขรูป/ราคากระเป๋าผ้าได้');
      setLoginModalOpen(true);
      return;
    }
    setMerchEditModalOpen(true);
  };

  const handleSaveMerch = (updated: MerchData) => {
    setMerch(updated);
    syncSectionToServer('merch', updated);
    showToast('อัปเดตข้อมูลและการตั้งค่าพรีออเดอร์เรียบร้อย');
  };

  const handleTogglePreorderOpen = () => {
    if (!canEditCouncil) {
      showToast('เฉพาะสภานักเรียนและ admin เท่านั้น');
      setLoginModalOpen(true);
      return;
    }
    const nextMerch = { ...merch, isPreorderOpen: !merch.isPreorderOpen };
    setMerch(nextMerch);
    syncSectionToServer('merch', nextMerch);
    showToast(nextMerch.isPreorderOpen ? 'เปิดรับพรีออเดอร์กระเป๋าผ้าแล้ว' : 'ปิดรับพรีออเดอร์กระเป๋าผ้าแล้ว');
  };

  const handleSaveSiteEdit = (heroTitle: string, heroDesc: string, merchPrice: string) => {
    const nextSiteContent = { heroTitle, heroDesc };
    const nextMerch = { ...merch, price: merchPrice };
    setSiteContent(nextSiteContent);
    setMerch(nextMerch);
    syncSectionToServer('siteContent', nextSiteContent);
    syncSectionToServer('merch', nextMerch);
    showToast('อัปเดตข้อมูลหน้าเว็บเรียบร้อย');
  };

  const preordersTotalQty = preorders.reduce((sum, item) => sum + item.quantity, 0);
  const remainingPreorders = Math.max(0, (merch.maxOrders || 0) - preordersTotalQty);

  const handlePreorderSubmit = (customerName: string, quantity: number, contact: string) => {
    if (!merch.isPreorderOpen || remainingPreorders <= 0) {
      showToast('ขออภัย ขณะนี้ปิดรับพรีออเดอร์หรือครบจำนวนแล้ว');
      return;
    }
    const safeQty = Math.min(remainingPreorders, Math.max(1, quantity));
    const newOrder: PreorderRecord = {
      id: `ORD-${Date.now()}`,
      customerName,
      quantity: safeQty,
      contact,
      createdAt: new Date().toISOString(),
    };
    setPreorders((prev) => [newOrder, ...prev]);
    void apiJson('/api/preorders', {
      method: 'POST',
      body: JSON.stringify(newOrder),
    });
    const nextRemaining = Math.max(0, remainingPreorders - safeQty);
    showToast(`จองสำเร็จ ${safeQty} ใบ (เหลืออีก ${nextRemaining} ใบ) กรุณาทัก LINE @newgentnw.shop`);
  };

  const handleDeletePreorder = (id: string) => {
    if (!canEditCouncil) return;
    setPreorders((prev) => prev.filter((item) => item.id !== id));
    void apiJson(`/api/preorders/${encodeURIComponent(id)}`, { method: 'DELETE' });
    showToast('ลบรายการจองแล้ว คืนจำนวนคงเหลือเรียบร้อย');
  };

  const handleClearPreorders = () => {
    if (!canEditCouncil) return;
    setPreorders([]);
    void apiJson('/api/preorders', { method: 'DELETE' });
    showToast('ล้างรายการจองทั้งหมดแล้ว');
  };

  const monthlyEventCount = events.filter((e) =>
    e.date.startsWith(`${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`)
  ).length;

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        page={page}
        role={role}
        guestNickname={guestNickname}
        theme={theme}
        unreadInboxCount={unreadInboxCount}
        onNavigateHome={navigateHome}
        onNavigateCouncil={() => navigateCouncil()}
        onOpenNicknameModal={() => setNicknameModalOpen(true)}
        onChangeTheme={handleChangeTheme}
        onOpenSiteEdit={() => setSiteEditModalOpen(true)}
        onOpenInbox={() => setInboxModalOpen(true)}
        onLoginLogoutClick={handleLoginLogoutClick}
      />

      {page === 'home' ? (
        <main id="top" className="flex-1">
          {/* Hero Section */}
          <section id="hero-section" className={themeConfig.heroClass}>
            <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-7 flex flex-col gap-gutter-lg animate-enter">
                <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container">
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                    campaign
                  </span>
                  <span className="font-label text-label-sm">
                    พอร์ทัลกลางสภานักเรียน ประจำปีการศึกษา 2569
                  </span>
                </div>

                <h1
                  className={`font-display text-display-lg-mobile lg:text-display-lg text-balance font-animate ${
                    themeConfig.isDark ? 'text-dark-on-surface' : 'text-light-on-surface'
                  }`}
                >
                  {siteContent.heroTitle}
                </h1>

                <p
                  className={`font-body text-body-lg max-w-prose text-pretty ${
                    themeConfig.isDark ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                  }`}
                >
                  {siteContent.heroDesc}
                </p>

                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => navigateHome('calendar')}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg shadow-md hover:brightness-95 active:scale-95 transition-transform duration-state-change whitespace-nowrap cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      calendar_month
                    </span>
                    <span>เช็กปฏิทินกิจกรรม</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateHome('consultation')}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg shadow-sm hover:brightness-95 active:scale-95 transition-transform duration-state-change whitespace-nowrap cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      forum
                    </span>
                    <span>กล่องคำปรึกษาส่วนตัว</span>
                  </button>
                </div>

                {/* Quick Stats */}
                <div
                  className={`grid grid-cols-3 gap-gutter-md pt-gutter-md border-t max-w-lg ${
                    themeConfig.isDark ? 'border-dark-outline-variant' : 'border-light-outline-variant'
                  }`}
                >
                  <div>
                    <p
                      className={`font-headline text-headline-md tabular-nums ${
                        themeConfig.isDark ? 'text-dark-primary' : 'text-light-primary'
                      }`}
                    >
                      {monthlyEventCount}
                    </p>
                    <p
                      className={`font-body text-label-sm ${
                        themeConfig.isDark ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                      }`}
                    >
                      กิจกรรมเดือนนี้
                    </p>
                  </div>
                  <div>
                    <p
                      className={`font-headline text-headline-md tabular-nums ${
                        themeConfig.isDark ? 'text-dark-secondary' : 'text-light-secondary'
                      }`}
                    >
                      {members.length}
                    </p>
                    <p
                      className={`font-body text-label-sm ${
                        themeConfig.isDark ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                      }`}
                    >
                      กรรมการสภาพร้อมดูแล
                    </p>
                  </div>
                  <div>
                    <p
                      className={`font-headline text-headline-md tabular-nums ${
                        themeConfig.isDark ? 'text-dark-tertiary' : 'text-light-tertiary'
                      }`}
                    >
                      100%
                    </p>
                    <p
                      className={`font-body text-label-sm ${
                        themeConfig.isDark ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                      }`}
                    >
                      เก็บความลับคำปรึกษา
                    </p>
                  </div>
                </div>
              </div>

              {/* Hero Artwork Card */}
              <div className="lg:col-span-5 animate-enter animate-delay-1">
                <div className="relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-secondary p-gutter-md shadow-xl ring-1 ring-light-outline-variant/60">
                  <div className="aspect-square rounded-lg overflow-hidden bg-light-surface-container-low flex items-center justify-center">
                    {!heroImgError ? (
                      <img
                        src={HERO_POSTER_URL}
                        alt="โปสเตอร์ NEW GEN TNW สีเหลืองเทา"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-gutter-xl text-center bg-gradient-to-br from-light-primary-container to-light-secondary w-full h-full text-light-on-primary-container">
                        <span className="font-display font-bold text-display-lg">NEW GEN TNW</span>
                        <span className="font-body text-body-lg mt-2">สภานักเรียนยุคใหม่ 2569</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-gutter-md flex items-center justify-between gap-gutter-sm text-light-on-secondary">
                    <div>
                      <p className="font-title text-title-md">NEW GEN TNW 2569</p>
                      <p className="font-body text-label-sm opacity-90">พร้อมรับฟังทุกเสียงของชาว TNW</p>
                    </div>
                    <span className="px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm shadow-xs">
                      OPEN
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 1: Activity Calendar */}
          <CalendarSection
            events={events}
            currentYear={currentYear}
            currentMonth={currentMonth}
            selectedDateStr={selectedDateStr}
            role={role}
            isDarkTheme={themeConfig.isDark}
            isFocusedRing={focusedSection === 'calendar'}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onSelectDate={setSelectedDateStr}
            onOpenAddEvent={handleOpenAddEvent}
            onDeleteEvent={handleDeleteEvent}
          />

          {/* Section 2: Council Directory Preview */}
          <CouncilPreviewSection
            theme={theme}
            role={role}
            councilQrUrl={councilQrUrl}
            isFocusedRing={focusedSection === 'council'}
            onOpenCouncilPage={navigateCouncil}
            onOpenAddMember={() => handleOpenAddMember()}
            onUploadCouncilQr={handleUploadCouncilQr}
            onRequireQrAuth={handleRequireQrAuth}
          />

          {/* Section 3: Private Consultation Box & TNW Tote Bag Pre-order */}
          <ConsultationAndMerchSection
            role={role}
            guestNickname={guestNickname}
            members={members}
            inboxCount={inboxMessages.length}
            unreadInboxCount={unreadInboxCount}
            merch={merch}
            merchQrUrl={merchQrUrl}
            preordersTotalQty={preordersTotalQty}
            preordersCount={preorders.length}
            focusedSection={focusedSection}
            onSubmitConsultation={handleSubmitConsultation}
            onOpenConsultationChat={handleOpenConsultationChat}
            onOpenInbox={() => setInboxModalOpen(true)}
            onOpenEditMerch={handleOpenEditMerch}
            onTogglePreorderOpen={handleTogglePreorderOpen}
            onOpenPreorderList={() => setPreorderListModalOpen(true)}
            onOpenPreorder={() => {
              if (!merch.isPreorderOpen || remainingPreorders <= 0) {
                showToast('ขออภัย ขณะนี้ปิดรับพรีออเดอร์หรือครบจำนวนแล้ว');
                return;
              }
              setPreorderModalOpen(true);
            }}
            onUploadMerchQr={handleUploadMerchQr}
            onRequireQrAuth={handleRequireQrAuth}
            onCopyText={copyText}
          />
        </main>
      ) : (
        <CouncilDirectoryPage
          theme={theme}
          role={role}
          members={members}
          activeDept={activeDept}
          onSelectDept={setActiveDept}
          onBackHome={() => navigateHome('top')}
          onOpenAddMember={handleOpenAddMember}
          onOpenEditMember={handleOpenEditMember}
          onDeleteMember={handleDeleteMember}
          onUpdateMemberPhoto={handleUpdateMemberPhoto}
          onUpdateMemberPhotoPos={handleUpdateMemberPhotoPos}
          onCopyText={copyText}
          onStartChat={handleStartMemberChat}
        />
      )}

      {/* Footer */}
      <footer className="bg-light-inverse-surface text-light-inverse-on-surface pt-gutter-xl pb-[max(2rem,env(safe-area-inset-bottom,0px))] border-t border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-3 h-3 rounded-full bg-light-primary-container" />
            <span className="font-title text-title-md">
              {page === 'council'
                ? 'NEW GEN TNW — ทำเนียบสภานักเรียน'
                : 'NEW GEN TNW — สภานักเรียนโรงเรียน'}
            </span>
          </div>
          <p className="font-body text-body-md opacity-80 text-center sm:text-right">
            ติดต่อห้องสภานักเรียน อาคาร 1 ชั้น 1 • เปิดให้บริการทุกวันจันทร์–ศุกร์
          </p>
        </div>
      </footer>

      {/* Floating Side Shortcut Dock, Messenger Chat & Toast */}
      <FloatingWidgets
        page={page}
        role={role}
        guestNickname={guestNickname}
        clientId={clientId}
        myThreadIds={myThreadIds}
        members={members}
        inboxMessages={inboxMessages}
        sideChatTickets={sideChatTickets}
        toastMessage={toastMessage}
        messengerOpen={messengerOpen}
        activeThreadId={activeMessengerThreadId}
        onSetMessengerOpen={setMessengerOpen}
        onSelectThread={setActiveMessengerThreadId}
        onOpenInboxModal={() => setInboxModalOpen(true)}
        onNavigateSection={navigateHome}
        onStartChatThread={handleStartMessengerThread}
        onReplyThread={handleReplyThread}
        onMarkThreadRead={handleMarkThreadRead}
        onMarkUserThreadSeen={handleMarkUserThreadSeen}
      />

      {/* All Modals */}
      <LoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={(nextRole, msg) => {
          setRole(nextRole);
          showToast(msg);
        }}
      />

      <GuestNicknameModal
        open={nicknameModalOpen}
        currentNickname={guestNickname}
        onClose={() => setNicknameModalOpen(false)}
        onSave={handleSaveNickname}
      />

      <AddEventModal
        open={addEventModalOpen}
        defaultDate={selectedDateStr}
        onClose={() => setAddEventModalOpen(false)}
        onAddEvent={handleAddEvent}
      />

      <MemberModal
        open={memberModalOpen}
        editingMember={editingMember}
        defaultDept={memberModalDefaultDept}
        onClose={() => setMemberModalOpen(false)}
        onSave={handleSaveMember}
      />

      <PreorderModal
        open={preorderModalOpen}
        remainingCount={remainingPreorders}
        onClose={() => setPreorderModalOpen(false)}
        onSubmitOrder={handlePreorderSubmit}
      />

      <PreorderListModal
        open={preorderListModalOpen}
        preorders={preorders}
        maxOrders={merch.maxOrders}
        onClose={() => setPreorderListModalOpen(false)}
        onDeletePreorder={handleDeletePreorder}
        onClearPreorders={handleClearPreorders}
      />

      <InboxModal
        open={inboxModalOpen}
        messages={inboxMessages}
        members={members}
        roleLabel={councilRoleLabel}
        onClose={() => setInboxModalOpen(false)}
        onReplyMessage={handleReplyInbox}
        onToggleRead={handleToggleReadInbox}
        onDeleteMessage={handleDeleteInbox}
        onMarkAllRead={handleMarkAllInboxRead}
      />

      <SiteEditModal
        open={siteEditModalOpen}
        siteContent={siteContent}
        merchPrice={merch.price}
        onClose={() => setSiteEditModalOpen(false)}
        onSave={handleSaveSiteEdit}
      />

      <MerchEditModal
        open={merchEditModalOpen}
        merch={merch}
        orderedQty={preordersTotalQty}
        onClose={() => setMerchEditModalOpen(false)}
        onSave={handleSaveMerch}
      />

      <PrivateChatModal
        open={privateChatOpen}
        councilMember={privateChatMember}
        topic={privateChatTopic}
        messages={(() => {
          const linked = privateChatTicketId
            ? inboxMessages.find((m) => m.id === privateChatTicketId)
            : undefined;
          const greetingName = privateChatMember
            ? privateChatMember.name.split(' ')[0]
            : 'สภานักเรียน';
          const baseGreeting: ChatMessage = {
            from: 'council',
            senderLabel: greetingName,
            text: linked
              ? `สวัสดีครับ ได้รับข้อความเรื่อง "${linked.topic}" แล้วครับ สามารถพิมพ์คุยเพิ่มเติมในห้องแชทส่วนตัวนี้ได้โดยไม่เปิดเผยตัวตนเลยครับ`
              : `สวัสดีครับ นี่คือห้องแชทส่วนตัวของ ${greetingName} พิมพ์ข้อความพูดคุยได้โดยไม่เปิดเผยตัวตนเลยครับ (แชทข้อความเท่านั้น)`,
            time: 'พร้อมตอบ',
          };
          if (!linked) return [baseGreeting];
          return [
            { from: 'user', text: linked.message, time: linked.time },
            baseGreeting,
            ...(linked.replies || []).map((rep) => ({
              from: rep.from,
              senderLabel: rep.sender,
              text: rep.text,
              time: rep.time,
            })),
          ];
        })()}
        guestNickname={guestNickname}
        onClose={() => setPrivateChatOpen(false)}
        onSendMessage={handleSendPrivateChat}
      />
    </div>
  );
}
