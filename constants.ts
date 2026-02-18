
import { WasteType, RequestStatus, UserRole } from './types';

export const APP_NAME = "SmartCity";
export const TAGLINE = "Making cities cleaner with one click.";

export const WASTE_TYPES = Object.values(WasteType);

export const MOCK_USERS = [
  {
    id: 'u1',
    name: 'Sarah Jenkins',
    email: 'sarah@example.com',
    password: 'password123',
    phone: '9876543210',
    address: 'Flat 402, Green Valley Apartments, Sector 12',
    role: UserRole.RESIDENT,
    ecoPoints: 450
  },
  {
    id: 'admin1',
    name: 'Cmdr. Richards',
    email: 'admin@smartcity.gov',
    password: 'admin',
    role: UserRole.ADMIN
  }
];

export const MOCK_REQUESTS = [
  {
    id: 'req1',
    userId: 'u1',
    userName: 'Sarah Jenkins',
    phone: '9876543210',
    address: 'Flat 402, Green Valley Apartments',
    wasteType: WasteType.DRY,
    preferredDate: '2024-05-20',
    status: RequestStatus.PENDING,
    createdAt: new Date().toISOString(),
    location: { lat: 18.5204, lng: 73.8567, area: 'Sector 12' }
  },
  {
    id: 'req2',
    userId: 'u1',
    userName: 'Sarah Jenkins',
    phone: '9876543210',
    address: 'Flat 402, Green Valley Apartments',
    wasteType: WasteType.WET,
    preferredDate: '2024-05-18',
    status: RequestStatus.COMPLETED,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    location: { lat: 18.5205, lng: 73.8568, area: 'Sector 12' }
  }
];
