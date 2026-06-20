export type UserRole = 'admin' | 'compliance' | 'marketing' | 'management';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  avatar: string;
}

export type ClaimStatus = 'Draft' | 'Under Review' | 'Approved' | 'Rejected' | 'Expired' | 'Archived';

export interface Claim {
  id: string;
  title: string;
  statement: string;
  productName: 'Groundnut Oil' | 'Sesame Oil' | 'Coconut Oil' | 'Sunflower Oil';
  productCategory: 'Wood-Pressed' | 'Cold-Pressed';
  claimCategory: 'Health Claim' | 'Nutritional Claim' | 'Composition Claim' | 'Process Claim';
  evidence: string;
  references: string;
  sourceLinks: string;
  status: ClaimStatus;
  reviewerId: string;
  reviewerName: string;
  reviewDate: string; // ISO string
  expiryDate: string; // ISO string
  notes: string;
  confidenceScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  warnings: string[];
  recommendations: string[];
}

export interface AuditLog {
  id: string;
  timestamp: string; // ISO string
  userId: string;
  userName: string;
  userRole: UserRole;
  action: 'Created Claim' | 'Updated Claim' | 'Status Transition' | 'Auto-Verified' | 'Bulk Action' | 'Deleted Claim';
  claimId: string;
  claimTitle: string;
  details: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'danger' | 'success';
  read: boolean;
  timestamp: string; // ISO string
  claimId?: string;
}

// Default Users Seed Data
export const USERS: User[] = [
  {
    id: 'user_admin',
    name: 'Rajesh Kumar',
    role: 'admin',
    email: 'rajesh@arviedibles.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
  },
  {
    id: 'user_compliance',
    name: "Dr. Sarah D'Souza",
    role: 'compliance',
    email: 'sarah.dsouza@arviedibles.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face'
  },
  {
    id: 'user_marketing',
    name: 'Amit Patel',
    role: 'marketing',
    email: 'amit@arviedibles.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face'
  },
  {
    id: 'user_management',
    name: 'Vikram Shah',
    role: 'management',
    email: 'vikram@arviedibles.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
  }
];

// Seed Claims
const SEED_CLAIMS: Claim[] = [
  {
    id: 'claim_1',
    title: 'MCT Digestive Health Benefits',
    statement: 'Our Wood-pressed Coconut Oil contains medium-chain triglycerides (MCTs) which promote healthy digestion and support metabolic rate.',
    productName: 'Coconut Oil',
    productCategory: 'Wood-Pressed',
    claimCategory: 'Health Claim',
    evidence: 'MCTs are absorbed directly from the GI tract and travel to the liver, where they are rapidly oxidized for energy. Unlike LCTs, they do not require bile salts for digestion.',
    references: 'Journal of Dairy Science, Vol. 89, Issue 7, "Medium-chain fatty acids: Functional lipids for the prevention of metabolic syndrome"',
    sourceLinks: 'https://pubmed.ncbi.nlm.nih.gov/16702223/',
    status: 'Under Review',
    reviewerId: 'user_compliance',
    reviewerName: "Dr. Sarah D'Souza",
    reviewDate: '2026-06-15T10:00:00Z',
    expiryDate: '2026-12-15T10:00:00Z',
    notes: 'Awaiting third-party clinical validation statement for final sign-off.',
    confidenceScore: 78,
    riskLevel: 'medium',
    warnings: ['Contains direct functional health claims that require qualifier phrases like "may support".'],
    recommendations: ['Revise statement to: "Wood-pressed Coconut Oil contains MCTs which may help support digestion."']
  },
  {
    id: 'claim_2',
    title: 'MUFA Cholesterol Regulation',
    statement: 'Cold-pressed Groundnut Oil is high in monounsaturated fats (MUFA) which help maintain normal blood cholesterol levels.',
    productName: 'Groundnut Oil',
    productCategory: 'Cold-Pressed',
    claimCategory: 'Nutritional Claim',
    evidence: 'Contains over 45% oleic acid (MUFA) which is recognized for replacing saturated fats in the diet to help maintain LDL cholesterol levels.',
    references: 'American Journal of Clinical Nutrition, "Groundnut Oil consumption and cardiovascular health markers"',
    sourceLinks: 'https://academic.oup.com/ajcn',
    status: 'Approved',
    reviewerId: 'user_compliance',
    reviewerName: "Dr. Sarah D'Souza",
    reviewDate: '2026-04-10T14:30:00Z',
    expiryDate: '2026-10-10T14:30:00Z',
    notes: 'Fully backed by FSSAI nutritional guidelines on MUFA.',
    confidenceScore: 95,
    riskLevel: 'low',
    warnings: [],
    recommendations: []
  },
  {
    id: 'claim_3',
    title: 'Arthritis & Joint Pain Relief',
    statement: 'Our Wood-pressed Sesame Oil cures joint pain and arthritis swelling in 10 days.',
    productName: 'Sesame Oil',
    productCategory: 'Wood-Pressed',
    claimCategory: 'Health Claim',
    evidence: 'Traditional ayurvedic references mention sesame oil massage for joint stiffness.',
    references: 'Charaka Samhita, Sutrasthana Chapter 22',
    sourceLinks: 'https://example.com/ayurvedic-texts',
    status: 'Rejected',
    reviewerId: 'user_compliance',
    reviewerName: "Dr. Sarah D'Souza",
    reviewDate: '2026-06-01T09:15:00Z',
    expiryDate: '2026-12-01T09:15:00Z',
    notes: 'Completely unapproved medical curative claim. FSSAI strictly prohibits claiming any food oil "cures" disease.',
    confidenceScore: 35,
    riskLevel: 'high',
    warnings: ['Uses prohibited curative terms: "cures", "arthritis swelling", "in 10 days".', 'Lacks modern clinical research links.'],
    recommendations: ['Rewrite to remove curative claims.', 'Pivot to: "Wood-pressed Sesame Oil is traditionally used for massage and contains sesamol which supports joint mobility."']
  },
  {
    id: 'claim_4',
    title: 'Vitamin E Natural Antioxidant',
    statement: 'Wood-pressed Sunflower Oil is rich in Vitamin E, a natural antioxidant that protects cells from oxidative stress.',
    productName: 'Sunflower Oil',
    productCategory: 'Wood-Pressed',
    claimCategory: 'Nutritional Claim',
    evidence: 'Lab analysis indicates 35mg of Alpha-Tocopherol per 100g, exceeding 100% of Daily Reference Intake.',
    references: 'FSSAI schedule IV nutritional parameters; Codex Standard for Named Vegetable Oils.',
    sourceLinks: 'https://fssai.gov.in',
    status: 'Approved',
    reviewerId: 'user_compliance',
    reviewerName: "Dr. Sarah D'Souza",
    reviewDate: '2026-05-20T11:00:00Z',
    expiryDate: '2026-11-20T11:00:00Z',
    notes: 'Approved without objections. Verified lab reports uploaded.',
    confidenceScore: 100,
    riskLevel: 'low',
    warnings: [],
    recommendations: []
  },
  {
    id: 'claim_5',
    title: 'Organic Heart Disease Prevention',
    statement: 'Our Coconut Oil is 100% organic and prevents heart attacks.',
    productName: 'Coconut Oil',
    productCategory: 'Wood-Pressed',
    claimCategory: 'Health Claim',
    evidence: 'Anecdotal reports from health blogs.',
    references: '',
    sourceLinks: '',
    status: 'Draft',
    reviewerId: '',
    reviewerName: '',
    reviewDate: '',
    expiryDate: '',
    notes: 'Initial marketing copy pitch. Draft status.',
    confidenceScore: 22,
    riskLevel: 'high',
    warnings: [
      'Missing scientific references.',
      'Missing external source links.',
      'Contains forbidden terms: "prevents", "heart attacks".',
      'Uses uncertified claim "100% organic" without attaching USDA/Jaivik Bharat certification details.'
    ],
    recommendations: [
      'Remove curative terms immediately.',
      'Add peer-reviewed scientific studies.',
      'Change "100% organic" to "certified organic" only if organic certifications are uploaded.'
    ]
  },
  {
    id: 'claim_6',
    title: 'Sesamol Antioxidant Content',
    statement: 'Wood-pressed Sesame Oil contains sesamol, a powerful antioxidant that helps maintain healthy cellular structures.',
    productName: 'Sesame Oil',
    productCategory: 'Wood-Pressed',
    claimCategory: 'Nutritional Claim',
    evidence: 'High levels of sesamol and sesamolin in wood-pressed extraction vs chemical refining.',
    references: 'Food Chemistry Journal, "Antioxidant properties of sesame lignans under various extraction methods"',
    sourceLinks: 'https://doi.org/10.1016/j.foodchem',
    status: 'Expired',
    reviewerId: 'user_compliance',
    reviewerName: "Dr. Sarah D'Souza",
    reviewDate: '2025-10-10T14:00:00Z',
    expiryDate: '2026-04-10T14:00:00Z',
    notes: 'Claim needs review as the 6-month validity period has expired.',
    confidenceScore: 92,
    riskLevel: 'low',
    warnings: ['The compliance review for this claim has expired. Re-validation required.'],
    recommendations: ['Schedule a fresh compliance review to confirm the claim status.']
  }
];

// Seed Audit Logs
const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log_1',
    timestamp: '2025-10-10T14:00:00Z',
    userId: 'user_compliance',
    userName: "Dr. Sarah D'Souza",
    userRole: 'compliance',
    action: 'Status Transition',
    claimId: 'claim_6',
    claimTitle: 'Sesamol Antioxidant Content',
    details: 'Changed status from Under Review to Approved. Notes: "Lab reports confirm sesamol levels are stable under cold extraction."'
  },
  {
    id: 'log_2',
    timestamp: '2026-04-10T14:30:00Z',
    userId: 'user_compliance',
    userName: "Dr. Sarah D'Souza",
    userRole: 'compliance',
    action: 'Status Transition',
    claimId: 'claim_2',
    claimTitle: 'MUFA Cholesterol Regulation',
    details: 'Changed status from Draft to Approved. Approved FSSAI standard MUFA claim.'
  },
  {
    id: 'log_3',
    timestamp: '2026-05-20T11:00:00Z',
    userId: 'user_compliance',
    userName: "Dr. Sarah D'Souza",
    userRole: 'compliance',
    action: 'Status Transition',
    claimId: 'claim_4',
    claimTitle: 'Vitamin E Natural Antioxidant',
    details: 'Approved claim. Lab reports matching schedule IV nutritional recommendations.'
  },
  {
    id: 'log_4',
    timestamp: '2026-06-01T09:15:00Z',
    userId: 'user_compliance',
    userName: "Dr. Sarah D'Souza",
    userRole: 'compliance',
    action: 'Status Transition',
    claimId: 'claim_3',
    claimTitle: 'Arthritis & Joint Pain Relief',
    details: 'Changed status from Under Review to Rejected. Details: "Unscientific curative claims are strictly banned by FSSAI."'
  },
  {
    id: 'log_5',
    timestamp: '2026-06-15T09:30:00Z',
    userId: 'user_marketing',
    userName: 'Amit Patel',
    userRole: 'marketing',
    action: 'Created Claim',
    claimId: 'claim_1',
    claimTitle: 'MCT Digestive Health Benefits',
    details: 'Created claim as draft. Added initial studies on Coconut oil MCT digestion.'
  },
  {
    id: 'log_6',
    timestamp: '2026-06-15T10:00:00Z',
    userId: 'user_marketing',
    userName: 'Amit Patel',
    userRole: 'marketing',
    action: 'Status Transition',
    claimId: 'claim_1',
    claimTitle: 'MCT Digestive Health Benefits',
    details: 'Moved status from Draft to Under Review. Requested review from Dr. Sarah.'
  },
  {
    id: 'log_7',
    timestamp: '2026-06-19T18:00:00Z',
    userId: 'user_marketing',
    userName: 'Amit Patel',
    userRole: 'marketing',
    action: 'Created Claim',
    claimId: 'claim_5',
    claimTitle: 'Organic Heart Disease Prevention',
    details: 'Created claim copy draft for coconut oil packaging pitch.'
  }
];

// Seed Notifications
const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: 'noti_1',
    title: 'Claim Review Expired',
    message: 'The compliance review for "Sesamol Antioxidant Content" has expired. Re-verification required.',
    type: 'danger',
    read: false,
    timestamp: '2026-04-10T14:01:00Z',
    claimId: 'claim_6'
  },
  {
    id: 'noti_2',
    title: 'New Review Requested',
    message: 'Amit Patel has submitted "MCT Digestive Health Benefits" for compliance review.',
    type: 'info',
    read: false,
    timestamp: '2026-06-15T10:01:00Z',
    claimId: 'claim_1'
  },
  {
    id: 'noti_3',
    title: 'High-Risk Claim Created',
    message: 'Draft claim "Organic Heart Disease Prevention" contains critical warnings: "prevents", "heart attacks".',
    type: 'warning',
    read: false,
    timestamp: '2026-06-19T18:02:00Z',
    claimId: 'claim_5'
  }
];

// Local Storage Helper Methods
const STORAGE_KEYS = {
  CLAIMS: 'arvi_claims',
  AUDIT_LOGS: 'arvi_audit_logs',
  NOTIFICATIONS: 'arvi_notifications',
  CURRENT_USER: 'arvi_current_user',
  THEME: 'arvi_theme'
};

export const initDb = (force = false) => {
  if (force || !localStorage.getItem(STORAGE_KEYS.CLAIMS)) {
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(SEED_CLAIMS));
  }
  if (force || !localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)) {
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(SEED_AUDIT_LOGS));
  }
  if (force || !localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(SEED_NOTIFICATIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(USERS[0])); // Rajesh Kumar Admin
  }
};

export const getClaims = (): Claim[] => {
  initDb();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.CLAIMS) || '[]');
};

export const saveClaims = (claims: Claim[]) => {
  localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(claims));
};

export const getAuditLogs = (): AuditLog[] => {
  initDb();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS) || '[]');
};

export const saveAuditLogs = (logs: AuditLog[]) => {
  localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
};

export const getNotifications = (): Notification[] => {
  initDb();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
};

export const saveNotifications = (notifications: Notification[]) => {
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
};

export const getCurrentUser = (): User => {
  initDb();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || JSON.stringify(USERS[0]));
};

export const saveCurrentUser = (user: User) => {
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
};

export const getTheme = (): 'light' | 'dark' => {
  return (localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark') || 'light';
};

export const saveTheme = (theme: 'light' | 'dark') => {
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
};

export const addAuditLog = (
  userId: string,
  userName: string,
  userRole: UserRole,
  action: AuditLog['action'],
  claimId: string,
  claimTitle: string,
  details: string
) => {
  const logs = getAuditLogs();
  const newLog: AuditLog = {
    id: `log_${Date.now()}`,
    timestamp: new Date().toISOString(),
    userId,
    userName,
    userRole,
    action,
    claimId,
    claimTitle,
    details
  };
  logs.unshift(newLog); // Put newest logs at top
  saveAuditLogs(logs);
};
