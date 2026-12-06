// Types will be exported here
export interface Country {
  code: string;
  name: string;
  currency: string;
  languages: string[];
  tradeBlocs: string[];
  ports: string[];
  nuitFormat: string;
  certificationsCommon: string[];
  paymentMethods: string[];
  logisticsCorridors: string[];
  regulatoryContacts: Record<string, string>;
  afcftaStatus: string;
  timezone: string;
}

export interface Company {
  id: string;
  userId: string;
  name: string;
  slug: string;
  countryCode: string;
  sector: string;
  subSector?: string;
  size: 'micro' | 'small' | 'medium' | 'large';
  description: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  verificationLevel: 1 | 2 | 3 | 4;
  verificationDocuments: VerificationDocument[];
  certifications: string[];
  capacity?: string;
  markets: string[];
  needs: string[];
  products: Product[];
  rating?: number;
  totalDeals: number;
  totalVolume: number;
  createdAt: string;
  updatedAt: string;
}

export interface VerificationDocument {
  id: string;
  type: 'bi' | 'nuit' | 'license' | 'selfie' | 'certificate' | 'other';
  url: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface Product {
  id: string;
  companyId: string;
  name: string;
  description: string;
  category: string;
  hsCode?: string;
  unit: string;
  minOrderQuantity: number;
  priceMin?: number;
  priceMax?: number;
  currency: string;
  certifications: string[];
  images: string[];
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Opportunity {
  id: string;
  companyId: string;
  type: 'buy' | 'sell' | 'partnership' | 'investment' | 'service';
  title: string;
  description: string;
  sector: string;
  subSector?: string;
  product?: string;
  hsCode?: string;
  targetCountries: string[];
  excludedCountries?: string[];
  volumeMin?: number;
  volumeMax?: number;
  volumeUnit: string;
  priceMin?: number;
  priceMax?: number;
  currency: string;
  incoterms?: string;
  paymentTerms?: string;
  certificationsRequired: string[];
  urgency: 'low' | 'medium' | 'high';
  status: 'draft' | 'active' | 'paused' | 'closed' | 'expired';
  matchScore?: number;
  views: number;
  inquiries: number;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export interface Deal {
  id: string;
  opportunityId: string;
  buyerId: string;
  sellerId: string;
  status: 'negotiating' | 'agreed' | 'contract_signed' | 'payment_pending' | 'payment_confirmed' | 'delivery_pending' | 'delivered' | 'completed' | 'disputed' | 'cancelled';
  value: number;
  currency: string;
  incoterms: string;
  paymentTerms: string;
  contractUrl?: string;
  paymentProofs: PaymentProof[];
  ratingBuyer?: Rating;
  ratingSeller?: Rating;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface PaymentProof {
  id: string;
  dealId: string;
  uploadedBy: string;
  fileUrl: string;
  fileType: string;
  amount: number;
  currency: string;
  reference: string;
  paidAt: string;
  status: 'pending' | 'confirmed' | 'rejected';
  confirmedBy?: string;
  confirmedAt?: string;
  rejectionReason?: string;
  ocrData?: Record<string, any>;
  createdAt: string;
}

export interface Rating {
  id: string;
  dealId: string;
  fromUserId: string;
  toUserId: string;
  communication: number;
  quality: number;
  timeliness: number;
  payment: number;
  documentation: number;
  comment?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  dealId?: string;
  opportunityId?: string;
  participants: ConversationParticipant[];
  lastMessage?: Message;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationParticipant {
  userId: string;
  companyId: string;
  role: 'buyer' | 'seller' | 'investor' | 'partner' | 'service_provider';
  joinedAt: string;
  leftAt?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: 'text' | 'file' | 'payment_proof' | 'system' | 'proposal';
  attachments: MessageAttachment[];
  readBy: string[];
  createdAt: string;
}

export interface MessageAttachment {
  id: string;
  messageId: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

export interface Subscription {
  id: string;
  companyId: string;
  tier: 'free' | 'professional' | 'enterprise';
  status: 'active' | 'past_due' | 'canceled' | 'trialing';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  paymentMethod?: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
}

export interface IntelligenceData {
  countryCode: string;
  sector: string;
  period: string;
  volume: number;
  value: number;
  avgPrice: number;
  topBuyers: string[];
  topSellers: string[];
  trends: Trend[];
  regulations: Regulation[];
  financing: FinancingOption[];
}

export interface Trend {
  metric: string;
  value: number;
  change: number;
  period: string;
}

export interface Regulation {
  id: string;
  countryCode: string;
  title: string;
  description: string;
  effectiveDate: string;
  affectedSectors: string[];
  source: string;
  url?: string;
}

export interface FinancingOption {
  id: string;
  provider: string;
  type: 'trade_finance' | 'factoring' | 'supply_chain' | 'vc' | 'dfi' | 'bank_loan';
  description: string;
  minAmount: number;
  maxAmount: number;
  currency: string;
  interestRate?: number;
  termMonths?: number;
  requirements: string[];
  contactUrl?: string;
  targetCountries: string[];
  targetSectors: string[];
}

export interface CorridorData {
  fromCountry: string;
  toCountry: string;
  modes: TransportMode[];
  avgCostPerKg: number;
  avgTimeDays: number;
  frequency: string;
  risks: string[];
  lastUpdated: string;
}

export interface TransportMode {
  type: 'sea' | 'air' | 'road' | 'rail';
  carriers: string[];
  avgCostPerKg: number;
  avgTimeDays: number;
  capacity: string;
}

export interface MatchScore {
  total: number;
  breakdown: {
    geography: number;
    sector: number;
    need: number;
    size: number;
    reputation: number;
  };
}