import http from '@ohos.net.http';
import { preferences } from '@kit.ArkData';

export class MedicalAIService {
  private baseUrl: string = 'http://localhost:3000/api';
  private httpRequest: http.HttpRequest = new http.HttpRequest();

  /**
   * 发送医学问答请求
   */
  async sendMedicalQuery(query: string, context?: any): Promise<any> {
    try {
      const token = await this.getAuthToken();
      
      const response = await this.httpRequest.request(
        `${this.baseUrl}/ai/chat`,
        {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          extraData: {
            query: query,
            context: context || {}
          }
        }
      );

      if (response.responseCode === 200) {
        return JSON.parse(response.result as string);
      } else {
        throw new Error(`请求失败: ${response.responseCode}`);
      }
    } catch (error) {
      console.error('发送医学问答请求失败:', error);
      throw error;
    }
  }

  /**
   * 分析医学影像
   */
  async analyzeMedicalImage(imageUrl: string, imageType: string, clinicalContext?: string): Promise<any> {
    try {
      const token = await this.getAuthToken();
      
      const response = await this.httpRequest.request(
        `${this.baseUrl}/ai/analyze-image`,
        {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          extraData: {
            imageUrl: imageUrl,
            imageType: imageType,
            clinicalContext: clinicalContext
          }
        }
      );

      if (response.responseCode === 200) {
        return JSON.parse(response.result as string);
      } else {
        throw new Error(`请求失败: ${response.responseCode}`);
      }
    } catch (error) {
      console.error('分析医学影像失败:', error);
      throw error;
    }
  }

  /**
   * 获取对话历史
   */
  async getConversations(page: number = 1, limit: number = 20): Promise<any> {
    try {
      const token = await this.getAuthToken();
      
      const response = await this.httpRequest.request(
        `${this.baseUrl}/ai/conversations?page=${page}&limit=${limit}`,
        {
          method: http.RequestMethod.GET,
          header: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.responseCode === 200) {
        return JSON.parse(response.result as string);
      } else {
        throw new Error(`请求失败: ${response.responseCode}`);
      }
    } catch (error) {
      console.error('获取对话历史失败:', error);
      throw error;
    }
  }

  /**
   * 创建新对话
   */
  async createConversation(title: string, context?: any): Promise<any> {
    try {
      const token = await this.getAuthToken();
      
      const response = await this.httpRequest.request(
        `${this.baseUrl}/ai/conversations`,
        {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          extraData: {
            title: title,
            context: context || {}
          }
        }
      );

      if (response.responseCode === 200) {
        return JSON.parse(response.result as string);
      } else {
        throw new Error(`请求失败: ${response.responseCode}`);
      }
    } catch (error) {
      console.error('创建对话失败:', error);
      throw error;
    }
  }

  /**
   * 发送消息到对话
   */
  async sendMessage(conversationId: string, content: string, attachments?: any[]): Promise<any> {
    try {
      const token = await this.getAuthToken();
      
      const response = await this.httpRequest.request(
        `${this.baseUrl}/ai/conversations/${conversationId}/messages`,
        {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          extraData: {
            content: content,
            attachments: attachments || []
          }
        }
      );

      if (response.responseCode === 200) {
        return JSON.parse(response.result as string);
      } else {
        throw new Error(`请求失败: ${response.responseCode}`);
      }
    } catch (error) {
      console.error('发送消息失败:', error);
      throw error;
    }
  }

  /**
   * 获取认证令牌
   */
  private async getAuthToken(): Promise<string> {
    try {
      const dataPreferences = await preferences.getPreferences(getContext(), 'auth');
      const token = await dataPreferences.get('token', '');
      return token as string;
    } catch (error) {
      console.error('获取认证令牌失败:', error);
      return '';
    }
  }

  /**
   * 保存认证令牌
   */
  async saveAuthToken(token: string): Promise<void> {
    try {
      const dataPreferences = await preferences.getPreferences(getContext(), 'auth');
      await dataPreferences.put('token', token);
      await dataPreferences.flush();
    } catch (error) {
      console.error('保存认证令牌失败:', error);
    }
  }
}
