export type Role = 'guest' | 'council' | 'president' | 'admin';

export type ThemeKey =
  | 'white'
  | 'grey'
  | 'yellow'
  | 'yellow-grey'
  | 'dark-yellow-grey'
  | 'black';

export type PageView = 'home' | 'council';

export type DepartmentId =
  | 'ฝ่ายบริหารงานทั่วไป'
  | 'ฝ่ายกิจการนักเรียน'
  | 'ฝ่ายวิชาการ'
  | 'ฝ่ายงบประมาณ';

export interface CalendarEvent {
  id: number;
  type: 'กิจกรรม' | 'นัดหมาย';
  date: string;
  title: string;
  time: string;
  location: string;
}

export interface CouncilMember {
  id: number;
  name: string;
  role: string;
  dept: DepartmentId;
  duty: string;
  bio: string;
  photo: string;
  posX: number;
  posY: number;
  phone: string;
  line: string;
  ig: string;
  fb: string;
  tiktok: string;
  otherContact: string;
}

export interface DepartmentInfo {
  id: DepartmentId;
  icon: string;
  shortDesc: string;
  desc: string;
}

export interface InboxReply {
  id: string;
  from: 'user' | 'council';
  sender: string;
  text: string;
  time: string;
}

export interface InboxMessage {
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
  replies?: InboxReply[];
}

export interface ChatMessage {
  from: 'user' | 'council';
  senderLabel?: string;
  text: string;
  time: string;
}

export interface MerchData {
  price: string;
  desc: string;
  photo: string;
  isPreorderOpen: boolean;
  maxOrders: number;
}

export interface SiteContent {
  heroTitle: string;
  heroDesc: string;
}

export interface PreorderRecord {
  id: string;
  customerName: string;
  quantity: number;
  contact: string;
  createdAt: string;
}
