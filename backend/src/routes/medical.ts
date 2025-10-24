import express from 'express';
import { medicalController } from '../controllers/medicalController';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { Joi } from 'joi';

const router = express.Router();

// 创建病历记录
router.post('/records',
  authMiddleware,
  requireRole(['doctor', 'nurse']),
  validateRequest({
    body: Joi.object({
      patientId: Joi.string().required(),
      recordType: Joi.string().valid('consultation', 'diagnosis', 'treatment', 'followup').required(),
      title: Joi.string().required().min(1).max(100),
      description: Joi.string().required(),
      symptoms: Joi.array().items(Joi.string()).optional(),
      diagnosis: Joi.object({
        primary: Joi.string().required(),
        secondary: Joi.array().items(Joi.string()).optional(),
        icd10: Joi.string().optional(),
        confidence: Joi.number().min(0).max(1).optional()
      }).required(),
      treatment: Joi.object({
        medications: Joi.array().items(Joi.object({
          name: Joi.string().required(),
          dosage: Joi.string().required(),
          frequency: Joi.string().required(),
          duration: Joi.string().required(),
          instructions: Joi.string().optional()
        })).optional(),
        procedures: Joi.array().items(Joi.object({
          name: Joi.string().required(),
          date: Joi.date().required(),
          description: Joi.string().required(),
          results: Joi.string().optional()
        })).optional(),
        recommendations: Joi.array().items(Joi.string()).optional()
      }).optional(),
      vitalSigns: Joi.object({
        bloodPressure: Joi.object({
          systolic: Joi.number().required(),
          diastolic: Joi.number().required()
        }).optional(),
        heartRate: Joi.number().optional(),
        temperature: Joi.number().optional(),
        respiratoryRate: Joi.number().optional(),
        oxygenSaturation: Joi.number().optional(),
        weight: Joi.number().optional(),
        height: Joi.number().optional(),
        bmi: Joi.number().optional()
      }).optional()
    })
  }),
  medicalController.createMedicalRecord
);

// 获取病历记录列表
router.get('/records',
  authMiddleware,
  validateRequest({
    query: Joi.object({
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(20),
      patientId: Joi.string().optional(),
      doctorId: Joi.string().optional(),
      recordType: Joi.string().valid('consultation', 'diagnosis', 'treatment', 'followup').optional(),
      status: Joi.string().valid('active', 'archived', 'deleted').optional(),
      startDate: Joi.date().optional(),
      endDate: Joi.date().optional()
    })
  }),
  medicalController.getMedicalRecords
);

// 获取病历记录详情
router.get('/records/:recordId',
  authMiddleware,
  medicalController.getMedicalRecordById
);

// 更新病历记录
router.put('/records/:recordId',
  authMiddleware,
  requireRole(['doctor', 'nurse']),
  validateRequest({
    body: Joi.object({
      title: Joi.string().min(1).max(100).optional(),
      description: Joi.string().optional(),
      symptoms: Joi.array().items(Joi.string()).optional(),
      diagnosis: Joi.object({
        primary: Joi.string().optional(),
        secondary: Joi.array().items(Joi.string()).optional(),
        icd10: Joi.string().optional(),
        confidence: Joi.number().min(0).max(1).optional()
      }).optional(),
      treatment: Joi.object({
        medications: Joi.array().items(Joi.object({
          name: Joi.string().required(),
          dosage: Joi.string().required(),
          frequency: Joi.string().required(),
          duration: Joi.string().required(),
          instructions: Joi.string().optional()
        })).optional(),
        procedures: Joi.array().items(Joi.object({
          name: Joi.string().required(),
          date: Joi.date().required(),
          description: Joi.string().required(),
          results: Joi.string().optional()
        })).optional(),
        recommendations: Joi.array().items(Joi.string()).optional()
      }).optional(),
      vitalSigns: Joi.object({
        bloodPressure: Joi.object({
          systolic: Joi.number().required(),
          diastolic: Joi.number().required()
        }).optional(),
        heartRate: Joi.number().optional(),
        temperature: Joi.number().optional(),
        respiratoryRate: Joi.number().optional(),
        oxygenSaturation: Joi.number().optional(),
        weight: Joi.number().optional(),
        height: Joi.number().optional(),
        bmi: Joi.number().optional()
      }).optional(),
      status: Joi.string().valid('active', 'archived', 'deleted').optional()
    })
  }),
  medicalController.updateMedicalRecord
);

// 删除病历记录
router.delete('/records/:recordId',
  authMiddleware,
  requireRole(['doctor', 'nurse', 'admin']),
  medicalController.deleteMedicalRecord
);

// 获取患者病历统计
router.get('/records/stats/:patientId',
  authMiddleware,
  requireRole(['doctor', 'nurse', 'admin']),
  medicalController.getPatientMedicalStats
);

// 搜索病历记录
router.get('/records/search',
  authMiddleware,
  validateRequest({
    query: Joi.object({
      q: Joi.string().required().min(1),
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(20),
      filters: Joi.object({
        recordType: Joi.string().valid('consultation', 'diagnosis', 'treatment', 'followup').optional(),
        dateRange: Joi.object({
          start: Joi.date().optional(),
          end: Joi.date().optional()
        }).optional(),
        doctorId: Joi.string().optional(),
        patientId: Joi.string().optional()
      }).optional()
    })
  }),
  medicalController.searchMedicalRecords
);

export default router;
