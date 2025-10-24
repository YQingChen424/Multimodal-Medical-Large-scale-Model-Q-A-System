// 用户相关类型
export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'doctor' | 'nurse' | 'patient' | 'admin';
  profile: {
    firstName: string;
    lastName: string;
    phone?: string;
    avatar?: string;
    specialization?: string;
    licenseNumber?: string;
    dateOfBirth?: string;
    gender?: 'male' | 'female' | 'other';
    address?: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
  };
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

// 认证相关类型
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  role: string;
  profile: {
    firstName: string;
    lastName: string;
    phone?: string;
    specialization?: string;
    licenseNumber?: string;
    dateOfBirth?: string;
    gender?: string;
    address?: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
  };
}

// 医学记录相关类型
export interface MedicalRecord {
  _id: string;
  patientId: string;
  doctorId: string;
  recordType: 'consultation' | 'diagnosis' | 'treatment' | 'followup';
  title: string;
  description: string;
  symptoms: string[];
  diagnosis: {
    primary: string;
    secondary?: string[];
    icd10?: string;
    confidence: number;
  };
  treatment?: {
    medications: Array<{
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions?: string;
    }>;
    procedures: Array<{
      name: string;
      date: string;
      description: string;
      results?: string;
    }>;
    recommendations: string[];
  };
  vitalSigns?: {
    bloodPressure?: {
      systolic: number;
      diastolic: number;
    };
    heartRate?: number;
    temperature?: number;
    respiratoryRate?: number;
    oxygenSaturation?: number;
    weight?: number;
    height?: number;
    bmi?: number;
  };
  attachments: Array<{
    type: 'image' | 'document' | 'lab_result' | 'scan';
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
    description?: string;
  }>;
  aiAnalysis?: {
    summary: string;
    keyFindings: string[];
    recommendations: string[];
    confidence: number;
    modelUsed: string;
    analysisDate: string;
  };
  status: 'active' | 'archived' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

// 对话相关类型
export interface Message {
  _id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  attachments?: Array<{
    type: 'image' | 'document' | 'audio' | 'video';
    filename: string;
    url: string;
    mimeType: string;
    size: number;
    description?: string;
  }>;
  metadata?: {
    model?: string;
    confidence?: number;
    processingTime?: number;
    tokens?: number;
  };
  timestamp: string;
}

export interface Conversation {
  _id: string;
  userId: string;
  doctorId?: string;
  title: string;
  messages: Message[];
  context: {
    patientId?: string;
    medicalRecordId?: string;
    sessionType: 'general' | 'diagnosis' | 'consultation' | 'followup';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    tags: string[];
  };
  status: 'active' | 'archived' | 'deleted';
  aiAnalysis?: {
    summary: string;
    keyTopics: string[];
    sentiment: 'positive' | 'neutral' | 'negative';
    urgency: 'low' | 'medium' | 'high';
    recommendations: string[];
  };
  createdAt: string;
  updatedAt: string;
}

// AI相关类型
export interface AIResponse {
  content: string;
  confidence: number;
  model: string;
  tokens: number;
  processingTime: number;
  suggestions?: string[];
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  attachments?: Array<{
    type: 'image' | 'document';
    url: string;
    description?: string;
  }>;
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
  timestamp: string;
  path?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

// 文件上传类型
export interface UploadedFile {
  _id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  type: 'image' | 'document' | 'lab_result' | 'scan';
  description?: string;
  uploadedBy: string;
  createdAt: string;
}

// 统计数据类型
export interface DashboardStats {
  totalPatients: number;
  totalRecords: number;
  totalConversations: number;
  activeDoctors: number;
  recentRecords: MedicalRecord[];
  recentConversations: Conversation[];
  monthlyStats: {
    month: string;
    records: number;
    conversations: number;
  }[];
}

// 搜索和过滤类型
export interface SearchFilters {
  query?: string;
  recordType?: string;
  status?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  doctorId?: string;
  patientId?: string;
}

export interface SortOptions {
  field: string;
  order: 'asc' | 'desc';
}

// 表单类型
export interface MedicalRecordForm {
  patientId: string;
  recordType: string;
  title: string;
  description: string;
  symptoms: string[];
  diagnosis: {
    primary: string;
    secondary: string[];
    icd10: string;
    confidence: number;
  };
  treatment?: {
    medications: Array<{
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions: string;
    }>;
    procedures: Array<{
      name: string;
      date: string;
      description: string;
      results: string;
    }>;
    recommendations: string[];
  };
  vitalSigns?: {
    bloodPressure?: {
      systolic: number;
      diastolic: number;
    };
    heartRate?: number;
    temperature?: number;
    respiratoryRate?: number;
    oxygenSaturation?: number;
    weight?: number;
    height?: number;
  };
}

// 通知类型
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

// 设置类型
export interface UserSettings {
  theme: 'light' | 'dark';
  language: 'zh-CN' | 'en-US';
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  ai: {
    preferredModel: string;
    confidenceThreshold: number;
    autoAnalysis: boolean;
  };
}
