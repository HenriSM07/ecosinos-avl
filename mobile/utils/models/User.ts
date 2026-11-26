import { UserRole } from '../types/UserRole';
import { Pagination } from './Pagination';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  contributionPoints: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserResponse {
  users: User[];
  pagination: Pagination;
}