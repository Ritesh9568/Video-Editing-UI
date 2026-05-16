export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  passwords: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
