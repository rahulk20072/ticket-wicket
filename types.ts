export enum TicketStatus {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
}

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  role: 'agent' | 'customer';
}

export interface Message {
  id: string;
  ticketId: string;
  senderId: string;
  content: string;
  timestamp: string; // ISO string
  isInternal: boolean;
}

export interface Ticket {
  id: string;
  subject: string;
  customerName: string;
  customerEmail: string;
  status: TicketStatus;
  priority: Priority;
  createdAt: string;
  tags: string[];
  messages: Message[];
}

export type FilterState = {
  status: TicketStatus | 'All';
  dateRange: 'All' | 'Today' | 'Week' | 'Month';
};

export interface ChartDataPoint {
  name: string;
  Open: number;
  InProgress: number;
  Resolved: number;
}
