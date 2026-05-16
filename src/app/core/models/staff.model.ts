export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'head' | 'editor' | 'shooter' | 'other';
  phone?: string;
  studioId?: string;
}

export interface CreateStaffRequest {
  name: string;
  email: string;
  role: 'owner' | 'head' | 'editor' | 'shooter' | 'other';
  phone?: string;
  password?: string;
  studioId?: string;
}
