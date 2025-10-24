import express from 'express';
import multer from 'multer';
import path from 'path';
import { uploadController } from '../controllers/uploadController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { Joi } from 'joi';

const router = express.Router();

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE?.replace('MB', '') || '50') * 1024 * 1024 // 默认50MB
  },
  fileFilter: (req, file, cb) => {
    // 允许的文件类型
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'));
    }
  }
});

// 上传单个文件
router.post('/single',
  authMiddleware,
  upload.single('file'),
  validateRequest({
    body: Joi.object({
      type: Joi.string().valid('image', 'document', 'lab_result', 'scan').required(),
      description: Joi.string().optional()
    })
  }),
  uploadController.uploadSingleFile
);

// 上传多个文件
router.post('/multiple',
  authMiddleware,
  upload.array('files', 10), // 最多10个文件
  validateRequest({
    body: Joi.object({
      type: Joi.string().valid('image', 'document', 'lab_result', 'scan').required(),
      description: Joi.string().optional()
    })
  }),
  uploadController.uploadMultipleFiles
);

// 获取文件信息
router.get('/:fileId',
  authMiddleware,
  uploadController.getFileInfo
);

// 删除文件
router.delete('/:fileId',
  authMiddleware,
  uploadController.deleteFile
);

// 获取用户文件列表
router.get('/',
  authMiddleware,
  validateRequest({
    query: Joi.object({
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(20),
      type: Joi.string().valid('image', 'document', 'lab_result', 'scan').optional(),
      search: Joi.string().optional()
    })
  }),
  uploadController.getUserFiles
);

export default router;
