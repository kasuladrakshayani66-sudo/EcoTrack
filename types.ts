
export enum WasteType {
  DRY = 'Dry',
  WET = 'Wet',
  HAZARDOUS = 'Hazardous',
  BULK = 'Bulk'
}

export enum RequestStatus {
  PENDING = 'Pending Approval',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  ASSIGNED = 'Assigned',
  IN_TRANSIT = 'In Transit',
  COMPLETED = 'Completed'
}

export enum UserRole {
  RESIDENT = 'Resident',
  ADMIN = 'Admin'
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: UserRole;
  ecoPoints?: number;
  password?: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  sender: 'user' | 'admin' | 'bot';
  text: string;
  timestamp: string;
  isRead: boolean;
  needsHuman?: boolean;
}

export interface WasteRequest {
  id: string;
  userId: string;
  userName: string;
  phone: string;
  address: string;
  location?: {
    lat: number;
    lng: number;
    area: string;
  };
  wasteType: WasteType;
  preferredDate: string;
  preferredTime: string; // New field for time slot
  imageUrl?: string;
  status: RequestStatus;
  createdAt: string;
  driverInfo?: {
    name: string;
    vehicleNo: string;
    phone: string;
  };
  geminiAnalysis?: {
    classification: string;
    hazardLevel: string;
    description: string;
  };
}

export interface DashboardStats {
  total: number;
  pending: number;
  assigned: number;
  completed: number;
  rejected: number;
}
