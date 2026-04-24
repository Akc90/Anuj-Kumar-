export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  premium: boolean;
  planType: string;
  planStatus: string;
  createdAt: any;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  folder: string;
  isLocked: boolean;
  isEncrypted: boolean;
  pinned: boolean;
  color?: string;
  createdAt: any;
  updatedAt: any;
}

export interface Folder {
  id: string;
  userId: string;
  name: string;
  createdAt: any;
}

export type PlanType = 'starter' | 'basic' | 'creator' | 'pro' | 'advanced' | 'business' | 'ultimate' | 'lifetime';
