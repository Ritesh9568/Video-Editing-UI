// FILE: src/app/core/models/staff.model.ts
export interface Staff {
  id: string;
  name?: string;
  fullName?: string;
  email: string;
  role: 'owner' | 'head' | 'editor' | 'shooter' | 'other' | string;
  phone?: string;
  studioId?: string | number | null;
  notes?: string;
}

export interface CreateStaffRequest {
  name?: string;
  fullName?: string;
  email: string;
  role: 'owner' | 'head' | 'editor' | 'shooter' | 'other' | string;
  phone?: string;
  password?: string;
  studioId?: string | number | null;
  notes?: string;
}