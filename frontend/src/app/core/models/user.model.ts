import { UserRole } from './auth.model';

export interface BankDetailsDto {
  bankAccountNo: string;
  bankName: string;
}

export interface UserProfileDto {
  id?: number;
  userId?: number;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  bankAccountNo?: string;
  bankName?: string;
}
