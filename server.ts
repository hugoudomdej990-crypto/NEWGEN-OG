import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';

interface InboxReplyRecord {
  id: string;
  from: 'user' | 'council';
  sender: string;
  text: string;
  time: string;
}

interface InboxThreadRecord {
  id: string;
  recipient: string;
  topic: string;
  sender: string;
  clientId?: string;
  source?: 'consultation' | 'chat';
  message: string;
  time: string;
  isRead?: boolean;
  hasUnreadForUser?: boolean;
  replies?: InboxReplyRecord[];
}

interface PreorderItemRecord {
  id: string;
  customerName: string;
  quantity: number;
  contact: string;
  createdAt: string;
}

interface MerchStateRecord {
  price: string;
  desc: string;
  photo: string;
  isPreorderOpen: boolean;
  maxOrders: number;
}

interface SharedAppState {
  events: Array<Record<string, unknown>>;
  members: Array<Record<string, unknown>>;
  inboxMessages: InboxThreadRecord[];
  merch: MerchStateRecord;
  preorders: PreorderItemRecord[];
  siteContent: { heroTitle: string; heroDesc: string };
  councilQrUrl: string;
  merchQrUrl: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'tnw-store.json');

const DEFAULT_STORE: SharedAppState = {
  events: [
    {
      id: 1,
      type: 'กิจกรรม',
      date: '2026-12-10',
      title: 'เปิดรับพรีออเดอร์กระเป๋าผ้า TNW รอบแรก',
      time: '08:30 - 16:30 น.',
      location: 'บูธสภานักเรียน หน้าอาคาร 1',
    },
    {
      id: 2,
      type: 'นัดหมาย',
      date: '2026-12-12',
      title: 'ประชุมตัวแทนห้องเตรียมงานกีฬาสี',
      time: '15:30 - 17:00 น.',
      location: 'ห้องประชุมสภานักเรียน',
    },
    {
      id: 3,
      type: 'กิจกรรม',
      date: '2026-12-18',
      title: 'TNW Music & Acoustic Break',
      time: '12:00 - 13:00 น.',
      location: 'ลานอเนกประสงค์',
    },
    {
      id: 4,
      type: 'กิจกรรม',
      date: '2026-12-24',
      title: 'กิจกรรมส่งความสุขคริสต์มาส NEW GEN',
      time: '09:00 - 15:00 น.',
      location: 'สนามหญ้ากลางโรงเรียน',
    },
    {
      id: 5,
      type: 'กิจกรรม',
      date: '2026-12-25',
      title: 'ตลาดนัดนักเรียนและประกวดแต่งกาย',
      time: '10:00 - 15:30 น.',
      location: 'โดมอเนกประสงค์',
    },
    {
      id: 6,
      type: 'นัดหมาย',
      date: '2026-12-30',
      title: 'สรุปยอดกิจกรรมส่งท้ายปี 2569',
      time: '14:00 - 16:00 น.',
      location: 'ห้องสภานักเรียน',
    },
  ],
  members: [
    {
      id: 1,
      name: 'ภานุพงศ์ วัฒนากูล',
      role: 'ประธานสภานักเรียน',
      dept: 'ฝ่ายบริหารงานทั่วไป',
      duty: 'ดูแลภาพรวมการดำเนินงานสภา และประสานงานกับฝ่ายบริหารโรงเรียน',
      bio: 'สวัสดีครับน้องๆ ทุกคน มีอะไรอยากให้โรงเรียนดีขึ้น ทักมาคุยกันได้เสมอครับ!',
      photo: '',
      posX: 50,
      posY: 20,
      phone: '089-412-8831',
      line: '@panu.tnw',
      ig: '@panu.tnw',
      fb: 'Panupong TNW',
      tiktok: '@panu.council',
      otherContact: 'panu.tnw@school.ac.th',
    },
    {
      id: 2,
      name: 'ชญานิศ รัตนวงศ์',
      role: 'เลขานุการและประชาสัมพันธ์',
      dept: 'ฝ่ายบริหารงานทั่วไป',
      duty: 'ดูแลงานสารบรรณ ประชาสัมพันธ์เพจ NEW GEN TNW และพรีออเดอร์กระเป๋าผ้า',
      bio: 'ติดต่อสอบถามเรื่องกระเป๋าผ้า TNW หรือฝากประชาสัมพันธ์กิจกรรมทักมาได้เลย!',
      photo: '',
      posX: 50,
      posY: 20,
      phone: '086-901-3345',
      line: '@chayanit.pr',
      ig: '@chayanit.pr',
      fb: 'Chayanit PR TNW',
      tiktok: '@newgentnw.official',
      otherContact: 'pr.tnw@school.ac.th',
    },
    {
      id: 3,
      name: 'ณัฐณิชา ศรีสวัสดิ์',
      role: 'รองประธานฝ่ายกิจการนักเรียน',
      dept: 'ฝ่ายกิจการนักเรียน',
      duty: 'วางแผนตารางกิจกรรมโรงเรียน กีฬาสี และงานเทศกาลตลอดปี',
      bio: 'สายกิจกรรมตัวจริง ใครมีไอเดียงานสนุกๆ มาแชร์กันได้เลยค่ะ',
      photo: '',
      posX: 50,
      posY: 20,
      phone: '082-774-1920',
      line: '@nicha.act',
      ig: '@nicha.activities',
      fb: 'Nicha Srisawat',
      tiktok: '@nicha.tnw',
      otherContact: '',
    },
    {
      id: 4,
      name: 'กฤตภาส แสงจันทร์',
      role: 'หัวหน้าฝ่ายสวัสดิการและกิจการ',
      dept: 'ฝ่ายกิจการนักเรียน',
      duty: 'ดูแลกล่องคำปรึกษาส่วนตัว รับฟังปัญหา และความเรียบร้อยในโรงเรียน',
      bio: 'พร้อมรับฟังทุกเรื่องอย่างเป็นความลับ ไม่ต้องเกรงใจนะครับ',
      photo: '',
      posX: 50,
      posY: 20,
      phone: '094-228-7109',
      line: '@krittapas.care',
      ig: '@krittapas.care',
      fb: 'Krittapas Care',
      tiktok: '',
      otherContact: 'care.tnw@school.ac.th',
    },
    {
      id: 5,
      name: 'ธนกร วิริยะกุล',
      role: 'หัวหน้าฝ่ายวิชาการ',
      dept: 'ฝ่ายวิชาการ',
      duty: 'จัดกิจกรรมติวเข้มก่อนสอบ สัปดาห์วิชาการ และแนะแนวสายการเรียน',
      bio: 'อยากให้สภาจัดติววิชาไหน บอกพี่ได้เลยนะครับ!',
      photo: '',
      posX: 50,
      posY: 20,
      phone: '083-519-2041',
      line: '@thanakorn.aca',
      ig: '@thanakorn.study',
      fb: 'Thanakorn Academic',
      tiktok: '@tnw.study',
      otherContact: '',
    },
    {
      id: 6,
      name: 'ปวริศร์ ใจมั่น',
      role: 'หัวหน้าฝ่ายงบประมาณ',
      dept: 'ฝ่ายงบประมาณ',
      duty: 'จัดทำงบประมาณโครงการ ตรวจสอบบัญชี และสรุปรายงานการเงินสภา',
      bio: 'พร้อมดูแลงบประมาณทุกโครงการของนักเรียนอย่างโปร่งใสครับ',
      photo: '',
      posX: 50,
      posY: 20,
      phone: '091-553-0428',
      line: '@pawarit.fin',
      ig: '@pawarit.fin',
      fb: 'Pawarit Jaiman',
      tiktok: '',
      otherContact: 'budget.tnw@school.ac.th',
    },
  ],
  inboxMessages: [
    {
      id: 'TNW-104',
      recipient: 'กฤตภาส (หัวหน้าฝ่ายสวัสดิการและกิจการ)',
      topic: 'เรื่องสวัสดิการ/สิ่งอำนวยความสะดวก',
      sender: 'ไม่ระบุตัวตน',
      source: 'consultation',
      message: 'อยากให้เพิ่มจุดเติมน้ำดื่มเย็นบริเวณอาคาร 3 ครับ ช่วงพักเที่ยงคิวยาวมาก',
      time: '10 ธ.ค. 11:20',
      isRead: false,
      hasUnreadForUser: false,
      replies: [],
    },
    {
      id: 'TNW-105',
      recipient: 'สภานักเรียนส่วนรวม',
      topic: 'เสนอแนะกิจกรรมโรงเรียน',
      sender: 'ม.4/3',
      source: 'consultation',
      message: 'อยากให้จัดบอร์ดเกมคลายเครียดช่วงพักกลางวันเดือนละครั้งครับ',
      time: '10 ธ.ค. 14:05',
      isRead: false,
      hasUnreadForUser: false,
      replies: [],
    },
  ],
  merch: {
    price: '199 THB',
    desc: 'กระเป๋าผ้าแคนวาสหนา 14 oz จุหนังสือและ iPad ได้สบาย สกรีนลาย NEW GEN TNW สีเหลือง-เทาสุดเท่ รายได้สมทบทุนกิจกรรมนักเรียน',
    photo:
      'https://lh3.googleusercontent.com/aida/ALJJyrCK1AEdQT0OQhPrkT99xRMgei8mi6JOs0c79DVc-fmriD_7zqMzuBwUpJjBNXYwQTL51KzgW_NKfnuvnmfmDk9vh7sx61ErYTVWvVtFeTa8w8i9yFYS5K5IlwXkEOYtMhnkIQN5JD8FS2MJgbSuyt--pUG43T6SVM-6lsX_oVeth7oOYbXhY447AxPZVtdQpF28obEmpPzAQU3-WaDxEo-VhlI2l9Zi9yWwNAlJCLNU4kOwJlfH',
    isPreorderOpen: true,
    maxOrders: 100,
  },
  preorders: [],
  siteContent: {
    heroTitle: 'NEW GEN TNW พลังสร้างสรรค์ของนักเรียนทุกคน',
    heroDesc:
      'ติดตามตารางกิจกรรมโรงเรียน เช็กรายชื่อและช่องทางติดต่อกรรมการสภานักเรียน ส่งเรื่องปรึกษาแบบส่วนตัว หรือสั่งจองกระเป๋าผ้า TNW รุ่นพิเศษได้ครบจบในที่เดียว',
  },
  councilQrUrl: '',
  merchQrUrl: '',
};

function loadStore(): SharedAppState {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return structuredClone(DEFAULT_STORE);
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<SharedAppState>;
    return {
      events: Array.isArray(parsed.events) ? parsed.events : structuredClone(DEFAULT_STORE.events),
      members: Array.isArray(parsed.members) ? parsed.members : structuredClone(DEFAULT_STORE.members),
      inboxMessages: Array.isArray(parsed.inboxMessages)
        ? parsed.inboxMessages
        : structuredClone(DEFAULT_STORE.inboxMessages),
      merch:
        parsed.merch && typeof parsed.merch === 'object'
          ? { ...DEFAULT_STORE.merch, ...parsed.merch }
          : structuredClone(DEFAULT_STORE.merch),
      preorders: Array.isArray(parsed.preorders) ? parsed.preorders : [],
      siteContent:
        parsed.siteContent && typeof parsed.siteContent === 'object'
          ? { ...DEFAULT_STORE.siteContent, ...parsed.siteContent }
          : structuredClone(DEFAULT_STORE.siteContent),
      councilQrUrl: typeof parsed.councilQrUrl === 'string' ? parsed.councilQrUrl : '',
      merchQrUrl: typeof parsed.merchQrUrl === 'string' ? parsed.merchQrUrl : '',
    };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

let store: SharedAppState = loadStore();

function saveStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store), 'utf-8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist store:', err);
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '15mb' }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const broadcast = (payload: unknown) => {
    const data = JSON.stringify(payload);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    }
  };

  wss.on('connection', (ws) => {
    ws.send(JSON.stringify({ type: 'state:init', state: store }));

    const heartbeat = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      }
    }, 25000);

    ws.on('close', () => {
      clearInterval(heartbeat);
    });
  });

  // Health & full state
  app.get('/api/state', (_req, res) => {
    res.json(store);
  });

  // Create new consultation or chat thread (idempotent by id)
  app.post('/api/inbox', (req, res) => {
    const body = req.body as Partial<InboxThreadRecord>;
    if (!body || typeof body.message !== 'string' || !body.message.trim()) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const threadId = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : `TNW-${Date.now()}`;
    const existing = store.inboxMessages.find((m) => m.id === threadId);
    if (existing) {
      res.json({ thread: existing, inboxMessages: store.inboxMessages });
      return;
    }

    const thread: InboxThreadRecord = {
      id: threadId,
      recipient: typeof body.recipient === 'string' && body.recipient.trim() ? body.recipient.trim() : 'สภานักเรียนส่วนรวม',
      topic: typeof body.topic === 'string' && body.topic.trim() ? body.topic.trim() : 'ปรึกษาปัญหาส่วนตัว',
      sender: typeof body.sender === 'string' && body.sender.trim() ? body.sender.trim() : 'ไม่ระบุตัวตน',
      clientId: typeof body.clientId === 'string' ? body.clientId : undefined,
      source: body.source === 'chat' ? 'chat' : 'consultation',
      message: body.message.trim(),
      time:
        typeof body.time === 'string' && body.time.trim()
          ? body.time.trim()
          : new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      isRead: false,
      hasUnreadForUser: false,
      replies: [],
    };

    store.inboxMessages = [thread, ...store.inboxMessages];
    saveStore();
    broadcast({ type: 'inbox:sync', inboxMessages: store.inboxMessages });
    res.status(201).json({ thread, inboxMessages: store.inboxMessages });
  });

  // Append Messenger reply (from student or council)
  app.post('/api/inbox/:id/reply', (req, res) => {
    const { id } = req.params;
    const body = req.body as Partial<InboxReplyRecord>;
    if (!body || typeof body.text !== 'string' || !body.text.trim()) {
      res.status(400).json({ error: 'Reply text is required' });
      return;
    }

    const target = store.inboxMessages.find((m) => m.id === id);
    if (!target) {
      res.status(404).json({ error: 'Thread not found' });
      return;
    }

    const replyId = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : `REP-${Date.now()}`;
    const existingReplies = target.replies || [];
    if (!existingReplies.some((r) => r.id === replyId)) {
      const fromRole: 'user' | 'council' = body.from === 'council' ? 'council' : 'user';
      const reply: InboxReplyRecord = {
        id: replyId,
        from: fromRole,
        sender: typeof body.sender === 'string' && body.sender.trim() ? body.sender.trim() : fromRole === 'council' ? 'สภานักเรียน' : 'ไม่ระบุตัวตน',
        text: body.text.trim(),
        time:
          typeof body.time === 'string' && body.time.trim()
            ? body.time.trim()
            : new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      };

      store.inboxMessages = store.inboxMessages.map((m) =>
        m.id === id
          ? {
              ...m,
              isRead: fromRole === 'council',
              hasUnreadForUser: fromRole === 'council' ? true : false,
              replies: [...(m.replies || []), reply],
            }
          : m
      );
      saveStore();
      broadcast({ type: 'inbox:sync', inboxMessages: store.inboxMessages });
    }

    res.json({ inboxMessages: store.inboxMessages });
  });

  // Update read / user-read status
  app.patch('/api/inbox/:id', (req, res) => {
    const { id } = req.params;
    const body = req.body as { isRead?: boolean; hasUnreadForUser?: boolean };
    let changed = false;
    store.inboxMessages = store.inboxMessages.map((m) => {
      if (m.id !== id) return m;
      changed = true;
      return {
        ...m,
        ...(typeof body.isRead === 'boolean' ? { isRead: body.isRead } : {}),
        ...(typeof body.hasUnreadForUser === 'boolean' ? { hasUnreadForUser: body.hasUnreadForUser } : {}),
      };
    });
    if (changed) {
      saveStore();
      broadcast({ type: 'inbox:sync', inboxMessages: store.inboxMessages });
    }
    res.json({ inboxMessages: store.inboxMessages });
  });

  app.post('/api/inbox/mark-all-read', (_req, res) => {
    store.inboxMessages = store.inboxMessages.map((m) => ({ ...m, isRead: true }));
    saveStore();
    broadcast({ type: 'inbox:sync', inboxMessages: store.inboxMessages });
    res.json({ inboxMessages: store.inboxMessages });
  });

  app.delete('/api/inbox/:id', (req, res) => {
    const { id } = req.params;
    store.inboxMessages = store.inboxMessages.filter((m) => m.id !== id);
    saveStore();
    broadcast({ type: 'inbox:sync', inboxMessages: store.inboxMessages });
    res.json({ inboxMessages: store.inboxMessages });
  });

  // Pre-orders
  app.post('/api/preorders', (req, res) => {
    const body = req.body as Partial<PreorderItemRecord>;
    if (!body || typeof body.customerName !== 'string' || !body.customerName.trim()) {
      res.status(400).json({ error: 'Customer name is required' });
      return;
    }
    const orderedQty = store.preorders.reduce((sum, item) => sum + item.quantity, 0);
    const remaining = Math.max(0, (store.merch.maxOrders || 0) - orderedQty);
    if (!store.merch.isPreorderOpen || remaining <= 0) {
      res.status(409).json({ error: 'Pre-order is closed or sold out', preorders: store.preorders });
      return;
    }
    const orderId = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : `ORD-${Date.now()}`;
    if (!store.preorders.some((o) => o.id === orderId)) {
      const requestedQty = typeof body.quantity === 'number' && body.quantity > 0 ? Math.floor(body.quantity) : 1;
      const safeQty = Math.min(remaining, Math.max(1, requestedQty));
      const newOrder: PreorderItemRecord = {
        id: orderId,
        customerName: body.customerName.trim(),
        quantity: safeQty,
        contact: typeof body.contact === 'string' ? body.contact.trim() : '',
        createdAt: typeof body.createdAt === 'string' ? body.createdAt : new Date().toISOString(),
      };
      store.preorders = [newOrder, ...store.preorders];
      saveStore();
      broadcast({ type: 'state:patch', patch: { preorders: store.preorders } });
    }
    res.status(201).json({ preorders: store.preorders });
  });

  app.delete('/api/preorders/:id', (req, res) => {
    store.preorders = store.preorders.filter((item) => item.id !== req.params.id);
    saveStore();
    broadcast({ type: 'state:patch', patch: { preorders: store.preorders } });
    res.json({ preorders: store.preorders });
  });

  app.delete('/api/preorders', (_req, res) => {
    store.preorders = [];
    saveStore();
    broadcast({ type: 'state:patch', patch: { preorders: store.preorders } });
    res.json({ preorders: store.preorders });
  });

  // Generic section sync (events, members, merch, siteContent, councilQrUrl, merchQrUrl)
  app.put('/api/state/:section', (req, res) => {
    const { section } = req.params;
    const value = (req.body as { value?: unknown })?.value;
    if (
      section === 'events' ||
      section === 'members' ||
      section === 'merch' ||
      section === 'siteContent' ||
      section === 'councilQrUrl' ||
      section === 'merchQrUrl'
    ) {
      if (section === 'events' && Array.isArray(value)) {
        store.events = value as Array<Record<string, unknown>>;
      } else if (section === 'members' && Array.isArray(value)) {
        store.members = value as Array<Record<string, unknown>>;
      } else if (section === 'merch' && value && typeof value === 'object') {
        store.merch = value as MerchStateRecord;
      } else if (section === 'siteContent' && value && typeof value === 'object') {
        store.siteContent = value as { heroTitle: string; heroDesc: string };
      } else if (section === 'councilQrUrl' && typeof value === 'string') {
        store.councilQrUrl = value;
      } else if (section === 'merchQrUrl' && typeof value === 'string') {
        store.merchQrUrl = value;
      } else {
        res.status(400).json({ error: 'Invalid payload' });
        return;
      }
      saveStore();
      broadcast({ type: 'state:patch', patch: { [section]: store[section] } });
      res.json({ ok: true });
      return;
    }
    res.status(404).json({ error: 'Unknown section' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`NEW GEN TNW server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
