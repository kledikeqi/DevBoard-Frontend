export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role?: string;
  avatarUrl?: string;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends AuthRequest {
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}