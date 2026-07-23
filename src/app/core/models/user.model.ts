export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'MANAGER' | 'DEVELOPER';
  avatarUrl?: string;
  createdAt?: string;
}

export interface TeamMember {
  userId: string;
  teamId: string;
  role: 'LEAD' | 'MEMBER';
  user?: User;
  joinedAt: string;
}
