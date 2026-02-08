
export interface Trader {
    id: string;
    name: string;
    phone: string;
    avatar: string; // URL or initial
    avatarColor?: string; // Tailwind class for bg
    debt: number; // Total Global Debt
    farmDebts?: { [farmId: string]: number }; // Debt per farm
    lastTransaction?: string;
    isVerified?: boolean;
    type?: string; // e.g., "Wholesale"
  }
  
  export interface Transaction {
    id: string;
    traderId: string;
    traderName: string;
    traderAvatar: string;
    farmId?: string; // Optional for payments (legacy), required for sales and new payments
    farmName?: string;
    type: 'sale' | 'payment' | 'transfer';
    amount: number; // For sale: this is the Remaining (Debt) amount. For payment: amount paid.
    totalPrice?: number; // Total value of the sale
    paidAmount?: number; // Amount paid during the sale
    date: string; // ISO string or relative time
    quantity?: number;
    unit?: 'carton' | 'tray';
    status: 'completed' | 'pending' | 'credit';
  }
  
  export interface Farm {
    id: string;
    name: string;
    capacity?: string;
  }
