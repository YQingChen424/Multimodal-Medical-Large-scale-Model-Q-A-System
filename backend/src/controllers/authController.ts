import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { logger } from '../utils/logger';
import { CustomError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export class AuthController {
  /**
   * 用户注册
   */
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, email, password, role, profile } = req.body;

      // 检查用户是否已存在
      const existingUser = await User.findOne({
        $or: [{ email }, { username }]
      });

      if (existingUser) {
        throw new CustomError('用户名或邮箱已存在', 400);
      }

      // 加密密码
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // 创建用户
      const user = new User({
        username,
        email,
        password: hashedPassword,
        role,
        profile,
        isActive: true
      });

      await user.save();

      // 生成JWT令牌
      const token = this.generateToken(user._id.toString());
      const refreshToken = this.generateRefreshToken(user._id.toString());

      res.status(201).json({
        success: true,
        data: {
          user: user.toJSON(),
          token,
          refreshToken
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 用户登录
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      // 查找用户
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        throw new CustomError('用户不存在', 401);
      }

      // 检查用户状态
      if (!user.isActive) {
        throw new CustomError('账户已被禁用', 401);
      }

      // 验证密码
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new CustomError('密码错误', 401);
      }

      // 更新最后登录时间
      user.lastLogin = new Date();
      await user.save();

      // 生成JWT令牌
      const token = this.generateToken(user._id.toString());
      const refreshToken = this.generateRefreshToken(user._id.toString());

      res.json({
        success: true,
        data: {
          user: user.toJSON(),
          token,
          refreshToken
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 刷新令牌
   */
  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;

      // 验证刷新令牌
      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET!) as any;
      const user = await User.findById(decoded.id);

      if (!user || !user.isActive) {
        throw new CustomError('无效的刷新令牌', 401);
      }

      // 生成新的访问令牌
      const newToken = this.generateToken(user._id.toString());
      const newRefreshToken = this.generateRefreshToken(user._id.toString());

      res.json({
        success: true,
        data: {
          token: newToken,
          refreshToken: newRefreshToken
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 用户登出
   */
  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // 这里可以实现令牌黑名单机制
      res.json({
        success: true,
        message: '登出成功'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取当前用户信息
   */
  async getCurrentUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new CustomError('用户不存在', 404);
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新用户信息
   */
  async updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const { profile } = req.body;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const user = await User.findByIdAndUpdate(
        userId,
        { $set: { profile } },
        { new: true }
      );

      if (!user) {
        throw new CustomError('用户不存在', 404);
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 修改密码
   */
  async changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const { currentPassword, newPassword } = req.body;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const user = await User.findById(userId).select('+password');
      if (!user) {
        throw new CustomError('用户不存在', 404);
      }

      // 验证当前密码
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        throw new CustomError('当前密码错误', 400);
      }

      // 加密新密码
      const saltRounds = 12;
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // 更新密码
      user.password = hashedNewPassword;
      await user.save();

      res.json({
        success: true,
        message: '密码修改成功'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 忘记密码
   */
  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        // 为了安全，不透露用户是否存在
        res.json({
          success: true,
          message: '如果邮箱存在，重置链接已发送'
        });
        return;
      }

      // 生成重置令牌
      const resetToken = jwt.sign(
        { id: user._id, type: 'password_reset' },
        process.env.JWT_SECRET!,
        { expiresIn: '1h' }
      );

      // 这里应该发送邮件，暂时只记录日志
      logger.info(`密码重置令牌: ${resetToken}`);

      res.json({
        success: true,
        message: '如果邮箱存在，重置链接已发送'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 重置密码
   */
  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, newPassword } = req.body;

      // 验证重置令牌
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      if (decoded.type !== 'password_reset') {
        throw new CustomError('无效的重置令牌', 400);
      }

      const user = await User.findById(decoded.id);
      if (!user) {
        throw new CustomError('用户不存在', 404);
      }

      // 加密新密码
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

      // 更新密码
      user.password = hashedPassword;
      await user.save();

      res.json({
        success: true,
        message: '密码重置成功'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 生成访问令牌
   */
  private generateToken(userId: string): string {
    return jwt.sign(
      { id: userId },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  }

  /**
   * 生成刷新令牌
   */
  private generateRefreshToken(userId: string): string {
    return jwt.sign(
      { id: userId, type: 'refresh' },
      process.env.JWT_SECRET!,
      { expiresIn: '30d' }
    );
  }
}

export const authController = new AuthController();
