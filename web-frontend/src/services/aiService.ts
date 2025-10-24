import api from './api';
import { ApiResponse, AIResponse, Conversation, Message, ChatMessage } from '@/types';

export const aiService = {
  // 处理医学问答
  async processMedicalQuery(data: {
    query: string;
    context?: {
      medicalHistory?: string;
      currentSymptoms?: string[];
      patientInfo?: {
        age: number;
        gender: string;
        medicalHistory: string[];
      };
      attachments?: Array<{
        type: 'image' | 'document';
        url: string;
        description?: string;
      }>;
    };
  }): Promise<ApiResponse<{
    query: string;
    response: string;
    confidence: number;
    model: string;
    processingTime: number;
    suggestions: string[];
  }>> {
    const response = await api.post('/ai/chat', data);
    return response.data;
  },

  // 分析医学影像
  async analyzeMedicalImage(data: {
    imageUrl: string;
    imageType: 'xray' | 'ct' | 'mri' | 'ultrasound' | 'other';
    clinicalContext?: string;
  }): Promise<ApiResponse<{
    imageUrl: string;
    imageType: string;
    analysis: string;
    confidence: number;
    model: string;
    processingTime: number;
    suggestions: string[];
  }>> {
    const response = await api.post('/ai/analyze-image', data);
    return response.data;
  },

  // 生成诊断建议
  async generateDiagnosisSuggestions(data: {
    symptoms: string[];
    medicalHistory?: string[];
    vitalSigns?: Record<string, any>;
    labResults?: Record<string, any>;
  }): Promise<ApiResponse<{
    symptoms: string[];
    diagnosis: string;
    confidence: number;
    model: string;
    processingTime: number;
    suggestions: string[];
  }>> {
    const response = await api.post('/ai/diagnosis', data);
    return response.data;
  },

  // 获取对话列表
  async getConversations(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<{
    conversations: Conversation[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    const response = await api.get('/ai/conversations', { params });
    return response.data;
  },

  // 获取对话详情
  async getConversation(conversationId: string): Promise<ApiResponse<Conversation>> {
    const response = await api.get(`/ai/conversations/${conversationId}`);
    return response.data;
  },

  // 创建新对话
  async createConversation(data: {
    title: string;
    context?: {
      patientId?: string;
      medicalRecordId?: string;
      sessionType?: 'general' | 'diagnosis' | 'consultation' | 'followup';
      priority?: 'low' | 'medium' | 'high' | 'urgent';
      tags?: string[];
    };
  }): Promise<ApiResponse<Conversation>> {
    const response = await api.post('/ai/conversations', data);
    return response.data;
  },

  // 发送消息到对话
  async sendMessage(conversationId: string, data: {
    content: string;
    attachments?: Array<{
      type: 'image' | 'document' | 'audio' | 'video';
      filename: string;
      url: string;
      mimeType: string;
      size: number;
      description?: string;
    }>;
  }): Promise<ApiResponse<{
    userMessage: Message;
    aiResponse: Message & {
      confidence: number;
      model: string;
      processingTime: number;
      suggestions: string[];
    };
  }>> {
    const response = await api.post(`/ai/conversations/${conversationId}/messages`, data);
    return response.data;
  },

  // 更新对话
  async updateConversation(conversationId: string, data: {
    status?: 'active' | 'archived' | 'deleted';
    title?: string;
    context?: {
      sessionType?: 'general' | 'diagnosis' | 'consultation' | 'followup';
      priority?: 'low' | 'medium' | 'high' | 'urgent';
      tags?: string[];
    };
  }): Promise<ApiResponse<Conversation>> {
    const response = await api.patch(`/ai/conversations/${conversationId}`, data);
    return response.data;
  },

  // 删除对话
  async deleteConversation(conversationId: string): Promise<ApiResponse> {
    const response = await api.delete(`/ai/conversations/${conversationId}`);
    return response.data;
  }
};
