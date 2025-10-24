import express from 'express';
import { authController } from '../controllers/authController';
import { validateRequest } from '../middleware/validation';
import { Joi } from 'joi';

const router = express.Router();

// 用户注册
router.post('/register',
  validateRequest({
    body: Joi.object({
      username: Joi.string().required().min(3).max(30),
      email: Joi.string().email().required(),
      password: Joi.string().required().min(6),
      role: Joi.string().valid('doctor', 'nurse', 'patient', 'admin').required(),
      profile: Joi.object({
        firstName: Joi.string().required(),
        lastName: Joi.string().required(),
        phone: Joi.string().optional(),
        specialization: Joi.string().optional(),
        licenseNumber: Joi.string().optional(),
        dateOfBirth: Joi.date().optional(),
        gender: Joi.string().valid('male', 'female', 'other').optional(),
        address: Joi.object({
          street: Joi.string().optional(),
          city: Joi.string().optional(),
          state: Joi.string().optional(),
          zipCode: Joi.string().optional(),
          country: Joi.string().optional()
        }).optional()
      }).required()
    })
  }),
  authController.register
);

// 用户登录
router.post('/login',
  validateRequest({
    body: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required()
    })
  }),
  authController.login
);

// 刷新令牌
router.post('/refresh',
  validateRequest({
    body: Joi.object({
      refreshToken: Joi.string().required()
    })
  }),
  authController.refreshToken
);

// 用户登出
router.post('/logout',
  authController.logout
);

// 获取当前用户信息
router.get('/me',
  authController.getCurrentUser
);

// 更新用户信息
router.put('/me',
  validateRequest({
    body: Joi.object({
      profile: Joi.object({
        firstName: Joi.string().optional(),
        lastName: Joi.string().optional(),
        phone: Joi.string().optional(),
        avatar: Joi.string().optional(),
        specialization: Joi.string().optional(),
        licenseNumber: Joi.string().optional(),
        dateOfBirth: Joi.date().optional(),
        gender: Joi.string().valid('male', 'female', 'other').optional(),
        address: Joi.object({
          street: Joi.string().optional(),
          city: Joi.string().optional(),
          state: Joi.string().optional(),
          zipCode: Joi.string().optional(),
          country: Joi.string().optional()
        }).optional()
      }).optional()
    })
  }),
  authController.updateProfile
);

// 修改密码
router.put('/password',
  validateRequest({
    body: Joi.object({
      currentPassword: Joi.string().required(),
      newPassword: Joi.string().required().min(6)
    })
  }),
  authController.changePassword
);

// 忘记密码
router.post('/forgot-password',
  validateRequest({
    body: Joi.object({
      email: Joi.string().email().required()
    })
  }),
  authController.forgotPassword
);

// 重置密码
router.post('/reset-password',
  validateRequest({
    body: Joi.object({
      token: Joi.string().required(),
      newPassword: Joi.string().required().min(6)
    })
  }),
  authController.resetPassword
);

export default router;
