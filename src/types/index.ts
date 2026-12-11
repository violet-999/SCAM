export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'reward' | 'referral';
  description: string;
  date: string;
  amount: number;
  status: 'Successful' | 'Pending' | 'Failed';
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  accountNumber: string;
  avatarUrl?: string;
}