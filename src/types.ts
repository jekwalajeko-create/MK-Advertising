export type UserRole = 'admin' | 'art-director' | 'designer' | 'accountant' | 'client';

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  username?: string;
  fcmToken?: string;
  createdAt: string;
}

export interface PortfolioProject {
  id: string;
  imageUrl: string;
  title: string;
  category: string;
  description: string;
  authorId: string;
  createdAt: string;
}

export type DesignCategory = 
  | 'logo-branding' 
  | 'digital-campaign' 
  | 'high-fidelity-ui' 
  | 'print-editorial' 
  | 'editorial-concept';

export type DesignStyle = 
  | 'avant-garde' 
  | 'swiss-minimal' 
  | 'heritage-editorial' 
  | 'cyber-brutalist';

export interface SelectedServiceItem {
  serviceId: string;
  name: string;
  nameAr: string;
  price: number;
  quantity: number;
  comment: string;
}

export interface DesignRequest {
  id: string;
  clientUid: string;
  clientName: string;
  contactPhone: string;
  contactEmail: string;
  companyName: string;
  designType: DesignCategory;
  quantity: number;
  styleSelection: DesignStyle;
  comments: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  price?: number;
  paymentStatus?: 'unpaid' | 'paid';
  invoiceGenerated?: boolean;
  selectedServices?: SelectedServiceItem[];
  attachedImageUrl?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface ChatThread {
  id: string; // Typically matches clientUid
  clientUid: string;
  clientName: string;
  lastMessage: string;
  updatedAt: string;
  unreadCount: number;
}

export interface QuestionnaireService {
  id: string;
  name: string;
  nameAr: string;
  price: number;
  category: 'social' | 'print';
}

export interface SiteSettings {
  logoUrl?: string;
  whatsappPhone: string;
  telegramLink: string;
  supportEmail: string;
  siteName?: string;
  coverUrl?: string;
  branches?: string[];
  services?: QuestionnaireService[];
}

export interface DesignTask {
  id: string;
  requestId: string;
  clientUid: string;
  companyName: string;
  title: string;
  description: string;
  styleSpecification: DesignStyle;
  assignedDesignerId: string;
  assignedDesignerName: string;
  status: 'assigned' | 'in-progress' | 'submitted' | 'approved';
  submittedWorkLink?: string;
  submittedWorkName?: string;
  createdAt: string;
  updatedAt: string;
}
