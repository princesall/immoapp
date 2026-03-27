export type UserRole = 'admin' | 'agency' | 'client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  password?: string;
  username?: string;
  isVerified?: boolean;
  agencyId?: string;
}

export interface AgencyAccount {
  id: string;
  agencyId: string;
  agencyName: string;
  agencyEmail: string;
  username: string;
  password: string;
  createdAt: string;
}

export interface Agency {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  logo?: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  propertyCount: number;
  contactName?: string;
}

export type PropertyType = 'apartment' | 'house' | 'villa' | 'land' | 'commercial';
export type PropertyStatus = 'available' | 'rented' | 'sold';
export type ListingType = 'sale' | 'rent';

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  type: PropertyType;
  listingType: ListingType;
  status: PropertyStatus;
  address: string;
  city: string;
  area: number;
  rooms: number;
  bathrooms: number;
  images: string[];
  agencyId: string;
  agencyName: string;
  createdAt: string;
  features: string[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  receiverId: string;
  receiverName: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames: string[];
  participantRoles: UserRole[];
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  propertyId?: string;
  propertyTitle?: string;
}

export interface ClientAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  password: string;
  isVerified: boolean;
  createdAt: string;
}
