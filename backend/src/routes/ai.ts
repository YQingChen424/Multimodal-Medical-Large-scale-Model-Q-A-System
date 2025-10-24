import express from 'express';
import { aiController } from '../controllers/aiController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { Joi } from 'joi';

const router = express.Router();

// 医学问答
router.post('/chat', 
  authMiddleware,
  validateRequest({
    body: Joi.object({
      query: Joi.string().required().min(1).max(1000),
      context: Joi.object({
        medicalHistory: Joi.string().optional(),
        currentSymptoms: Joi.array().items(Joi.string()).optional(),
        patientInfo: Joi.object({
          age: Joi.number().min(0).max(150).optional(),
          gender: Joi.string().valid('male', 'female', 'other').optional(),
          medicalHistory: Joi.array().items(Joi.string()).optional()
        }).optional(),
        attachments: Joi.array().items(Joi.object({
          type: Joi.string().valid('image', 'document').required(),
          url: Joi.string().uri().required(),
          description: Joi.string().optional()
        })).optional()
      }).optional()
    })
  }),
  aiController.processMedicalQuery
);

// 医学影像分析
router.post('/analyze-image',
  authMiddleware,
  validateRequest({
    body: Joi.object({
      imageUrl: Joi.string().uri().required(),
      imageType: Joi.string().valid('xray', 'ct', 'mri', 'ultrasound', 'other').required(),
      clinicalContext: Joi.string().optional()
    })
  }),
  aiController.analyzeMedicalImage
);

// 辅助诊断
router.post('/diagnosis',
  authMiddleware,
  validateRequest({
    body: Joi.object({
      symptoms: Joi.array().items(Joi.string()).min(1).required(),
      medicalHistory: Joi.array().items(Joi.string()).optional(),
      vitalSigns: Joi.object().optional(),
      labResults: Joi.object().optional()
    })
  }),
  aiController.generateDiagnosisSuggestions
);

// 获取对话历史
router.get('/conversations/:conversationId',
  authMiddleware,
  aiController.getConversation
);

// 获取用户对话列表
router.get('/conversations',
  authMiddleware,
  validateRequest({
    query: Joi.object({
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(20),
      status: Joi.string().valid('active', 'archived', 'deleted').optional()
    })
  }),
  aiController.getConversations
);

// 创建新对话
router.post('/conversations',
  authMiddleware,
  validateRequest({
    body: Joi.object({
      title: Joi.string().required().min(1).max(100),
      context: Joi.object({
        patientId: Joi.string().optional(),
        medicalRecordId: Joi.string().optional(),
        sessionType: Joi.string().valid('general', 'diagnosis', 'consultation', 'followup').default('general'),
        priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
        tags: Joi.array().items(Joi.string()).optional()
      }).optional()
    })
  }),
  aiController.createConversation
);

// 发送消息到对话
router.post('/conversations/:conversationId/messages',
  authMiddleware,
  validateRequest({
    body: Joi.object({
      content: Joi.string().required().min(1).max(2000),
      attachments: Joi.array().items(Joi.object({
        type: Joi.string().valid('image', 'document', 'audio', 'video').required(),
        filename: Joi.string().required(),
        url: Joi.string().uri().required(),
        mimeType: Joi.string().required(),
        size: Joi.number().min(0).required(),
        description: Joi.string().optional()
      })).optional()
    })
  }),
  aiController.sendMessage
);

// 更新对话状态
router.patch('/conversations/:conversationId',
  authMiddleware,
  validateRequest({
    body: Joi.object({
      status: Joi.string().valid('active', 'archived', 'deleted').optional(),
      title: Joi.string().min(1).max(100).optional(),
      context: Joi.object({
        sessionType: Joi.string().valid('general', 'diagnosis', 'consultation', 'followup').optional(),
        priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
        tags: Joi.array().items(Joi.string()).optional()
      }).optional()
    })
  }),
  aiController.updateConversation
);

// 删除对话
router.delete('/conversations/:conversationId',
  authMiddleware,
  aiController.deleteConversation
);

export default router;
