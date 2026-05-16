export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  company?: string;
  videoTypes?: string[];
}

export interface CreateCustomerRequest {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  company?: string;
  videoTypes?: string[];
}

export interface UpdateCustomerRequest extends CreateCustomerRequest {
  id: string;
}
