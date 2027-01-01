export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export type UserRole = 'guest' | 'user' | 'donor' | 'moderator' | 'admin' | 'superadmin';

export interface UserProfile {
  uid: string;
  fullName: string;
  phone: string;
  email: string;
  role: UserRole;
  photoURL?: string;
  accountStatus: 'active' | 'suspended';
  createdAt: number;
  updatedAt: number;
}

export interface Donor {
  id?: string;
  userId: string;
  fullName: string;
  phone: string;
  bloodGroup: BloodGroup;
  division: string;
  district: string;
  upazila: string;
  area: string;
  address?: string;
  whatsapp?: string;
  lastDonationDate?: string;
  availability: 'available' | 'unavailable';
  verified: boolean;
  contactVisibility: 'public' | 'request_only';
  createdAt: number;
  updatedAt: number;
  photoURL?: string;
}

export interface BloodRequest {
  id?: string;
  requesterId: string;
  requesterName: string;
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  hospitalName: string;
  hospitalAddress: string;
  division: string;
  district: string;
  upazila: string;
  area: string;
  requiredDate: string;
  requiredTime: string;
  contactPhone: string;
  additionalDetails?: string;
  priority: 'critical' | 'high' | 'normal';
  status: 'pending' | 'active' | 'donor_found' | 'fulfilled' | 'cancelled';
  createdAt: number;
  updatedAt: number;
}

export interface CommunityMessage {
  id?: string;
  userId: string;
  userName: string;
  userRole?: string;
  message: string;
  createdAt: number;
  reactions: Record<string, number>; // e.g. { 'like': 5, 'heart': 3 }
  pinned?: boolean;
  borderColor?: string; // hex or tailwind color
  replyToId?: string;
  replyToName?: string;
  replyToText?: string;
}

export interface DonationRecord {
  id?: string;
  donorId: string;
  userId: string;
  donationDate: string;
  hospitalOrCenter: string;
  location: string;
  notes?: string;
  verificationStatus: 'pending' | 'verified';
  createdAt: number;
}

export interface ReportItem {
  id?: string;
  reporterId: string;
  targetId: string;
  targetType: 'donor' | 'request' | 'message' | 'user';
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: number;
}

export interface Announcement {
  id?: string;
  title: string;
  content: string;
  adminName: string;
  createdAt: number;
  pinned: boolean;
}

export interface AdminSettings {
  siteName: string;
  tagline: string;
  developerCredit: string;
  emergencyHelpline: string;
  contactEmail: string;
  announcementBanner?: string;
}

export interface DonationMethod {
  id: string;
  label: string;
  accountType: string;
  accountNumber: string;
  accountName?: string;
  instructions?: string;
}

export interface DonationSettings {
  enabled: boolean;
  title?: string;
  description?: string;
  methods: DonationMethod[];
  contactPhone?: string;
  contactEmail?: string;
  contactAddress?: string;
  updatedAt: number;
  updatedBy?: string;
}

