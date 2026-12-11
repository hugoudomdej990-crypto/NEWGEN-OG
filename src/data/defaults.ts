import {
  CalendarEvent,
  CouncilMember,
  DepartmentInfo,
  InboxMessage,
  MerchData,
  SiteContent,
  ThemeKey,
} from '../types';

export const HERO_POSTER_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDdaK7SS0c8Lim5oqgu1K6a3O-e6nt_b1pMoYFZIlLjNjxcLteYBZ1jz2Y8_yMbG0l31c2hEZfXckTjGbEChxWmSSXgRjey1YDatHCwhwMW5qQzp0in12nHpk8xAYj_epUQq1FyKCqbxF87zbA5B4AV2S6GWHX9zXPRZ4QQTxcOgUBc-_xQqo7Mt8G-l9ztn2rSuwAMmWSZSYfapim1wXhnE9d9CSS71ci7tPx-JQXvPNrhyt5p2FIvbjA';

export const TOTE_BAG_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCK1AEdQT0OQhPrkT99xRMgei8mi6JOs0c79DVc-fmriD_7zqMzuBwUpJjBNXYwQTL51KzgW_NKfnuvnmfmDk9vh7sx61ErYTVWvVtFeTa8w8i9yFYS5K5IlwXkEOYtMhnkIQN5JD8FS2MJgbSuyt--pUG43T6SVM-6lsX_oVeth7oOYbXhY447AxPZVtdQpF28obEmpPzAQU3-WaDxEo-VhlI2l9Zi9yWwNAlJCLNU4kOwJlfH';

export const THAI_MONTHS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

export const DEPARTMENTS: DepartmentInfo[] = [
  {
    id: 'ฝ่ายบริหารงานทั่วไป',
    icon: 'account_balance',
    shortDesc: 'ภาพรวมสภา การประชุม และประชาสัมพันธ์',
    desc: 'ประสานงานภาพรวมสภานักเรียน การประชุม งานสารบรรณ และการติดต่อฝ่ายบริหารโรงเรียน',
  },
  {
    id: 'ฝ่ายกิจการนักเรียน',
    icon: 'celebration',
    shortDesc: 'กิจกรรมโรงเรียน กีฬาสี และสวัสดิการ',
    desc: 'ดูแลกิจกรรมโรงเรียน กีฬาสี ชมรม ดนตรีพักเที่ยง และสวัสดิการนักเรียน',
  },
  {
    id: 'ฝ่ายวิชาการ',
    icon: 'menu_book',
    shortDesc: 'ติวหนังสือ สัปดาห์วิชาการ และแนะแนว',
    desc: 'ส่งเสริมการเรียนรู้ ติวหนังสือ กิจกรรมสัปดาห์วิชาการ และแนะแนวการศึกษาต่อ',
  },
  {
    id: 'ฝ่ายงบประมาณ',
    icon: 'payments',
    shortDesc: 'งบประมาณโครงการ บัญชี และความโปร่งใส',
    desc: 'วางแผนงบประมาณโครงการ ดูแลรายรับ-รายจ่าย และความโปร่งใสของสภานักเรียน',
  },
];

export const DEFAULT_EVENTS: CalendarEvent[] = [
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
];

export const DEFAULT_MEMBERS: CouncilMember[] = [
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
];

export const DEFAULT_INBOX: InboxMessage[] = [
  {
    id: 'TNW-104',
    recipient: 'กฤตภาส (สวัสดิการ)',
    topic: 'เรื่องสวัสดิการ/สิ่งอำนวยความสะดวก',
    sender: 'ไม่ระบุตัวตน',
    message: 'อยากให้เพิ่มจุดเติมน้ำดื่มเย็นบริเวณอาคาร 3 ครับ ช่วงพักเที่ยงคิวยาวมาก',
    time: '10 ธ.ค. 11:20',
    isRead: false,
    replies: [],
  },
  {
    id: 'TNW-105',
    recipient: 'สภานักเรียนส่วนรวม',
    topic: 'เสนอแนะกิจกรรมโรงเรียน',
    sender: 'ม.4/3',
    message: 'อยากให้จัดบอร์ดเกมคลายเครียดช่วงพักกลางวันเดือนละครั้งครับ',
    time: '10 ธ.ค. 14:05',
    isRead: false,
    replies: [],
  },
];

export const DEFAULT_MERCH: MerchData = {
  price: '199 THB',
  desc: 'กระเป๋าผ้าแคนวาสหนา 14 oz จุหนังสือและ iPad ได้สบาย สกรีนลาย NEW GEN TNW สีเหลือง-เทาสุดเท่ รายได้สมทบทุนกิจกรรมนักเรียน',
  photo: TOTE_BAG_URL,
  isPreorderOpen: true,
  maxOrders: 100,
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroTitle: 'NEW GEN TNW พลังสร้างสรรค์ของนักเรียนทุกคน',
  heroDesc:
    'ติดตามตารางกิจกรรมโรงเรียน เช็กรายชื่อและช่องทางติดต่อกรรมการสภานักเรียน ส่งเรื่องปรึกษาแบบส่วนตัว หรือสั่งจองกระเป๋าผ้า TNW รุ่นพิเศษได้ครบจบในที่เดียว',
};

export interface ThemeConfig {
  key: ThemeKey;
  label: string;
  isDark: boolean;
  swatchClass: string;
  bodyClass: string;
  heroClass: string;
  councilClass: string;
}

export const BG_THEMES: Record<ThemeKey, ThemeConfig> = {
  white: {
    key: 'white',
    label: 'สีขาว',
    isDark: false,
    swatchClass: 'bg-light-surface-container-lowest border border-light-outline',
    bodyClass:
      'bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container',
    heroClass:
      'relative overflow-hidden bg-light-surface-container-lowest border-b border-light-outline-variant transition-colors duration-surface-enter',
    councilClass:
      'py-section bg-light-surface-container-low border-y border-light-outline-variant transition-colors duration-surface-enter',
  },
  grey: {
    key: 'grey',
    label: 'สีเทา',
    isDark: false,
    swatchClass: 'bg-light-secondary border border-light-outline',
    bodyClass:
      'bg-light-secondary-container text-light-on-surface font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container',
    heroClass:
      'relative overflow-hidden bg-light-secondary-container border-b border-light-outline-variant transition-colors duration-surface-enter',
    councilClass:
      'py-section bg-light-surface-container-high border-y border-light-outline-variant transition-colors duration-surface-enter',
  },
  yellow: {
    key: 'yellow',
    label: 'สีเหลือง',
    isDark: false,
    swatchClass: 'bg-light-primary-container border border-light-outline',
    bodyClass:
      'bg-light-primary-container/30 text-light-on-surface font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container',
    heroClass:
      'relative overflow-hidden bg-light-primary-container/40 border-b border-light-outline-variant transition-colors duration-surface-enter',
    councilClass:
      'py-section bg-light-primary-container/20 border-y border-light-outline-variant transition-colors duration-surface-enter',
  },
  'yellow-grey': {
    key: 'yellow-grey',
    label: 'สีเหลืองเทา',
    isDark: false,
    swatchClass:
      'bg-gradient-to-br from-light-primary-container to-light-secondary border border-light-outline',
    bodyClass:
      'bg-gradient-to-br from-light-primary-container/45 via-light-surface to-light-secondary-container text-light-on-surface font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container',
    heroClass:
      'relative overflow-hidden bg-gradient-to-br from-light-primary-container/50 to-light-secondary-container/75 border-b border-light-outline-variant shadow-sm transition-colors duration-surface-enter',
    councilClass:
      'py-section bg-gradient-to-r from-light-secondary-container/65 to-light-primary-container/30 border-y border-light-outline-variant transition-colors duration-surface-enter',
  },
  'dark-yellow-grey': {
    key: 'dark-yellow-grey',
    label: 'เหลืองเทาเข้ม',
    isDark: true,
    swatchClass:
      'bg-gradient-to-br from-dark-primary to-dark-surface-container-high border border-light-outline',
    bodyClass:
      'bg-gradient-to-br from-dark-surface-container-high via-dark-surface to-dark-primary-container/35 text-dark-on-surface font-body antialiased selection:bg-dark-primary-container selection:text-dark-on-primary-container',
    heroClass:
      'relative overflow-hidden bg-gradient-to-br from-dark-surface-container-high via-dark-surface-container to-dark-primary-container/40 text-dark-on-surface border-b border-dark-outline-variant shadow-md transition-colors duration-surface-enter',
    councilClass:
      'py-section bg-gradient-to-r from-dark-surface-container to-dark-primary-container/25 text-dark-on-surface border-y border-dark-outline-variant transition-colors duration-surface-enter',
  },
  black: {
    key: 'black',
    label: 'สีดำ',
    isDark: true,
    swatchClass: 'bg-dark-surface border border-light-outline',
    bodyClass:
      'bg-dark-surface text-dark-on-surface font-body antialiased selection:bg-dark-primary-container selection:text-dark-on-primary-container',
    heroClass:
      'relative overflow-hidden bg-dark-surface-container-low text-dark-on-surface border-b border-dark-outline-variant shadow-md transition-colors duration-surface-enter',
    councilClass:
      'py-section bg-dark-surface-container text-dark-on-surface border-y border-dark-outline-variant transition-colors duration-surface-enter',
  },
};
