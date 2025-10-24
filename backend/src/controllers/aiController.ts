import { Request, Response, NextFunction } from 'express';
import { aiService } from '../services/aiService';
import { Conversation, IConversation } from '../models/Conversation';
import { logger } from '../utils/logger';
import { CustomError } from '../middleware/errorHandler';

export class AIController {
  /**
   * 处理医学问答
   */
  async processMedicalQuery(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { query, context } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const response = await aiService.processMedicalQuery(query, context || {});

      // 记录对话
      await this.recordConversation(userId, query, response.content, 'medical');

      res.json({
        success: true,
        data: {
          query,
          response: response.content,
          confidence: response.confidence,
          model: response.model,
          processingTime: response.processingTime,
          suggestions: response.suggestions
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 分析医学影像
   */
  async analyzeMedicalImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { imageUrl, imageType, clinicalContext } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const response = await aiService.analyzeMedicalImage(imageUrl, imageType, clinicalContext);

      res.json({
        success: true,
        data: {
          imageUrl,
          imageType,
          analysis: response.content,
          confidence: response.confidence,
          model: response.model,
          processingTime: response.processingTime,
          suggestions: response.suggestions
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 生成诊断建议
   */
  async generateDiagnosisSuggestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { symptoms, medicalHistory, vitalSigns, labResults } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const response = await aiService.generateDiagnosisSuggestions(
        symptoms,
        medicalHistory || [],
        vitalSigns,
        labResults
      );

      res.json({
        success: true,
        data: {
          symptoms,
          diagnosis: response.content,
          confidence: response.confidence,
          model: response.model,
          processingTime: response.processingTime,
          suggestions: response.suggestions
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取对话
   */
  async getConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { conversationId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const conversation = await Conversation.findOne({
        _id: conversationId,
        userId,
        status: { $ne: 'deleted' }
      });

      if (!conversation) {
        throw new CustomError('对话不存在', 404);
      }

      res.json({
        success: true,
        data: conversation
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取用户对话列表
   */
  async getConversations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const userId = req.user?.id;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const query: any = { userId };
      if (status) {
        query.status = status;
      } else {
        query.status = { $ne: 'deleted' };
      }

      const conversations = await Conversation.find(query)
        .sort({ updatedAt: -1 })
        .limit(Number(limit))
        .skip((Number(page) - 1) * Number(limit))
        .select('-messages'); // 不返回消息内容，减少数据传输

      const total = await Conversation.countDocuments(query);

      res.json({
        success: true,
        data: {
          conversations,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 创建新对话
   */
  async createConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { title, context } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const conversation = new Conversation({
        userId,
        title,
        messages: [],
        context: context || {},
        status: 'active'
      });

      await conversation.save();

      res.status(201).json({
        success: true,
        data: conversation
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 发送消息到对话
   */
  async sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { conversationId } = req.params;
      const { content, attachments } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const conversation = await Conversation.findOne({
        _id: conversationId,
        userId,
        status: { $ne: 'deleted' }
      });

      if (!conversation) {
        throw new CustomError('对话不存在', 404);
      }

      // 添加用户消息
      conversation.messages.push({
        role: 'user',
        content,
        attachments,
        timestamp: new Date()
      });

      // 调用AI服务生成回复
      const aiResponse = await aiService.processMedicalQuery(content, {
        medicalHistory: conversation.context.medicalRecordId ? '有相关病历' : undefined,
        patientInfo: conversation.context.patientId ? {
          age: 0, // 需要从用户信息获取
          gender: 'unknown',
          medicalHistory: []
        } : undefined
      });

      // 添加AI回复
      conversation.messages.push({
        role: 'assistant',
        content: aiResponse.content,
        metadata: {
          model: aiResponse.model,
          confidence: aiResponse.confidence,
          processingTime: aiResponse.processingTime,
          tokens: aiResponse.tokens
        },
        timestamp: new Date()
      });

      await conversation.save();

      res.json({
        success: true,
        data: {
          userMessage: {
            role: 'user',
            content,
            attachments,
            timestamp: conversation.messages[conversation.messages.length - 2].timestamp
          },
          aiResponse: {
            role: 'assistant',
            content: aiResponse.content,
            confidence: aiResponse.confidence,
            model: aiResponse.model,
            processingTime: aiResponse.processingTime,
            suggestions: aiResponse.suggestions,
            timestamp: conversation.messages[conversation.messages.length - 1].timestamp
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新对话
   */
  async updateConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { conversationId } = req.params;
      const updateData = req.body;
      const userId = req.user?.id;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const conversation = await Conversation.findOneAndUpdate(
        {
          _id: conversationId,
          userId,
          status: { $ne: 'deleted' }
        },
        { $set: updateData },
        { new: true }
      );

      if (!conversation) {
        throw new CustomError('对话不存在', 404);
      }

      res.json({
        success: true,
        data: conversation
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除对话
   */
  async deleteConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { conversationId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        throw new CustomError('用户未认证', 401);
      }

      const conversation = await Conversation.findOneAndUpdate(
        {
          _id: conversationId,
          userId,
          status: { $ne: 'deleted' }
        },
        { $set: { status: 'deleted' } },
        { new: true }
      );

      if (!conversation) {
        throw new CustomError('对话不存在', 404);
      }

      res.json({
        success: true,
        message: '对话已删除'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 记录对话
   */
  private async recordConversation(
    userId: string,
    query: string,
    response: string,
    sessionType: string
  ): Promise<void> {
    try {
      // 查找或创建对话
      let conversation = await Conversation.findOne({
        userId,
        'context.sessionType': sessionType,
        status: 'active'
      }).sort({ updatedAt: -1 });

      if (!conversation) {
        conversation = new Conversation({
          userId,
          title: `医学问答 - ${new Date().toLocaleDateString()}`,
          messages: [],
          context: {
            sessionType,
            priority: 'medium',
            tags: ['ai-query']
          },
          status: 'active'
        });
      }

      // 添加消息
      conversation.messages.push({
        role: 'user',
        content: query,
        timestamp: new Date()
      });

      conversation.messages.push({
        role: 'assistant',
        content: response,
        timestamp: new Date()
      });

      await conversation.save();
    } catch (error) {
      logger.error('记录对话失败:', error);
    }
  }
}

export const aiController = new AIController();
