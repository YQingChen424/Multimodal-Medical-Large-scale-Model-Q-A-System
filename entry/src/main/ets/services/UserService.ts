import http from '@ohos.net.http';
import { preferences } from '@kit.ArkData';

export class UserService {
  private baseUrl: string = 'http://localhost:3000/api';
  private httpRequest: http.HttpRequest = new http.HttpRequest();

  /**
   * 用户登录
   */
  async login(phone: string, verificationCode: string): Promise<any> {
    try {
      const response = await this.httpRequest.request(
        `${this.baseUrl}/auth/login`,
        {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json'
          },
          extraData: {
            email: phone, // 使用手机号作为邮箱
            password: verificationCode // 使用验证码作为密码
          }
        }
      );

      if (response.responseCode === 200) {
        const result = JSON.parse(response.result as string);
        if (result.success && result.data.token) {
          await this.saveAuthToken(result.data.token);
          await this.saveUserInfo(result.data.user);
        }
        return result;
      } else {
        throw new Error(`登录失败: ${response.responseCode}`);
      }
    } catch (error) {
      console.error('用户登录失败:', error);
      throw error;
    }
  }

  /**
   * 用户注册
   */
  async register(userData: any): Promise<any> {
    try {
      const response = await this.httpRequest.request(
        `${this.baseUrl}/auth/register`,
        {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json'
          },
          extraData: userData
        }
      );

      if (response.responseCode === 200) {
        const result = JSON.parse(response.result as string);
        if (result.success && result.data.token) {
          await this.saveAuthToken(result.data.token);
          await this.saveUserInfo(result.data.user);
        }
        return result;
      } else {
        throw new Error(`注册失败: ${response.responseCode}`);
      }
    } catch (error) {
      console.error('用户注册失败:', error);
      throw error;
    }
  }

  /**
   * 获取当前用户信息
   */
  async getCurrentUser(): Promise<any> {
    try {
      const token = await this.getAuthToken();
      if (!token) {
        return null;
      }

      const response = await this.httpRequest.request(
        `${this.baseUrl}/auth/me`,
        {
          method: http.RequestMethod.GET,
          header: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.responseCode === 200) {
        const result = JSON.parse(response.result as string);
        if (result.success) {
          await this.saveUserInfo(result.data);
          return result.data;
        }
      }
      return null;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      return null;
    }
  }

  /**
   * 更新用户信息
   */
  async updateUser(userData: any): Promise<any> {
    try {
      const token = await this.getAuthToken();
      
      const response = await this.httpRequest.request(
        `${this.baseUrl}/auth/me`,
        {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          extraData: userData
        }
      );

      if (response.responseCode === 200) {
        const result = JSON.parse(response.result as string);
        if (result.success) {
          await this.saveUserInfo(result.data);
        }
        return result;
      } else {
        throw new Error(`更新用户信息失败: ${response.responseCode}`);
      }
    } catch (error) {
      console.error('更新用户信息失败:', error);
      throw error;
    }
  }

  /**
   * 用户登出
   */
  async logout(): Promise<void> {
    try {
      const token = await this.getAuthToken();
      
      if (token) {
        await this.httpRequest.request(
          `${this.baseUrl}/auth/logout`,
          {
            method: http.RequestMethod.POST,
            header: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
      }
    } catch (error) {
      console.error('用户登出失败:', error);
    } finally {
      // 清除本地存储的用户信息
      await this.clearUserData();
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
  private async saveAuthToken(token: string): Promise<void> {
    try {
      const dataPreferences = await preferences.getPreferences(getContext(), 'auth');
      await dataPreferences.put('token', token);
      await dataPreferences.flush();
    } catch (error) {
      console.error('保存认证令牌失败:', error);
    }
  }

  /**
   * 保存用户信息
   */
  private async saveUserInfo(userInfo: any): Promise<void> {
    try {
      const dataPreferences = await preferences.getPreferences(getContext(), 'user');
      await dataPreferences.put('userInfo', JSON.stringify(userInfo));
      await dataPreferences.flush();
    } catch (error) {
      console.error('保存用户信息失败:', error);
    }
  }

  /**
   * 获取本地用户信息
   */
  async getLocalUserInfo(): Promise<any> {
    try {
      const dataPreferences = await preferences.getPreferences(getContext(), 'user');
      const userInfoStr = await dataPreferences.get('userInfo', '');
      if (userInfoStr) {
        return JSON.parse(userInfoStr as string);
      }
      return null;
    } catch (error) {
      console.error('获取本地用户信息失败:', error);
      return null;
    }
  }

  /**
   * 清除用户数据
   */
  private async clearUserData(): Promise<void> {
    try {
      const authPreferences = await preferences.getPreferences(getContext(), 'auth');
      const userPreferences = await preferences.getPreferences(getContext(), 'user');
      
      await authPreferences.clear();
      await userPreferences.clear();
    } catch (error) {
      console.error('清除用户数据失败:', error);
    }
  }

  /**
   * 检查登录状态
   */
  async isLoggedIn(): Promise<boolean> {
    try {
      const token = await this.getAuthToken();
      return !!token;
    } catch (error) {
      console.error('检查登录状态失败:', error);
      return false;
    }
  }
}
