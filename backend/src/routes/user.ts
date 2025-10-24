import express from 'express';
import { userController } from '../controllers/userController';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { Joi } from 'joi';

const router = express.Router();

// 获取用户列表（管理员和医生）
router.get('/',
  authMiddleware,
  requireRole(['admin', 'doctor']),
  validateRequest({
    query: Joi.object({
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(20),
      role: Joi.string().valid('doctor', 'nurse', 'patient', 'admin').optional(),
      search: Joi.string().optional(),
      isActive: Joi.boolean().optional()
    })
  }),
  userController.getUsers
);

// 获取用户详情
router.get('/:userId',
  authMiddleware,
  userController.getUserById
);

// 更新用户状态
router.patch('/:userId/status',
  authMiddleware,
  requireRole(['admin']),
  validateRequest({
    body: Joi.object({
      isActive: Joi.boolean().required()
    })
  }),
  userController.updateUserStatus
);

// 获取医生列表
router.get('/doctors',
  authMiddleware,
  validateRequest({
    query: Joi.object({
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(20),
      specialization: Joi.string().optional(),
      search: Joi.string().optional()
    })
  }),
  userController.getDoctors
);

// 获取患者列表（医生和护士）
router.get('/patients',
  authMiddleware,
  requireRole(['doctor', 'nurse', 'admin']),
  validateRequest({
    query: Joi.object({
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(20),
      search: Joi.string().optional()
    })
  }),
  userController.getPatients
);

// 获取用户统计信息
router.get('/stats/overview',
  authMiddleware,
  requireRole(['admin', 'doctor']),
  userController.getUserStats
);

export default router;
