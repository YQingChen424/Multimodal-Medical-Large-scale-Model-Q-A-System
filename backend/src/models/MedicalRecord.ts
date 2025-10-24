import mongoose, { Document, Schema } from 'mongoose';

export interface IMedicalRecord extends Document {
  _id: string;
  patientId: string;
  doctorId: string;
  recordType: 'consultation' | 'diagnosis' | 'treatment' | 'followup';
  title: string;
  description: string;
  symptoms: string[];
  diagnosis: {
    primary: string;
    secondary?: string[];
    icd10?: string; // 国际疾病分类代码
    confidence: number; // 诊断置信度 0-1
  };
  treatment: {
    medications: Array<{
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions?: string;
    }>;
    procedures: Array<{
      name: string;
      date: Date;
      description: string;
      results?: string;
    }>;
    recommendations: string[];
  };
  vitalSigns: {
    bloodPressure?: {
      systolic: number;
      diastolic: number;
    };
    heartRate?: number;
    temperature?: number;
    respiratoryRate?: number;
    oxygenSaturation?: number;
    weight?: number;
    height?: number;
    bmi?: number;
  };
  attachments: Array<{
    type: 'image' | 'document' | 'lab_result' | 'scan';
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
    description?: string;
  }>;
  aiAnalysis?: {
    summary: string;
    keyFindings: string[];
    recommendations: string[];
    confidence: number;
    modelUsed: string;
    analysisDate: Date;
  };
  status: 'active' | 'archived' | 'deleted';
  createdAt: Date;
  updatedAt: Date;
}

const MedicalRecordSchema = new Schema<IMedicalRecord>({
  patientId: {
    type: String,
    required: true,
    ref: 'User'
  },
  doctorId: {
    type: String,
    required: true,
    ref: 'User'
  },
  recordType: {
    type: String,
    enum: ['consultation', 'diagnosis', 'treatment', 'followup'],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  symptoms: [{
    type: String,
    trim: true
  }],
  diagnosis: {
    primary: {
      type: String,
      required: true,
      trim: true
    },
    secondary: [{
      type: String,
      trim: true
    }],
    icd10: {
      type: String,
      trim: true
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    }
  },
  treatment: {
    medications: [{
      name: {
        type: String,
        required: true,
        trim: true
      },
      dosage: {
        type: String,
        required: true,
        trim: true
      },
      frequency: {
        type: String,
        required: true,
        trim: true
      },
      duration: {
        type: String,
        required: true,
        trim: true
      },
      instructions: {
        type: String,
        trim: true
      }
    }],
    procedures: [{
      name: {
        type: String,
        required: true,
        trim: true
      },
      date: {
        type: Date,
        required: true
      },
      description: {
        type: String,
        required: true
      },
      results: {
        type: String,
        trim: true
      }
    }],
    recommendations: [{
      type: String,
      trim: true
    }]
  },
  vitalSigns: {
    bloodPressure: {
      systolic: Number,
      diastolic: Number
    },
    heartRate: Number,
    temperature: Number,
    respiratoryRate: Number,
    oxygenSaturation: Number,
    weight: Number,
    height: Number,
    bmi: Number
  },
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'document', 'lab_result', 'scan'],
      required: true
    },
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    description: {
      type: String,
      trim: true
    }
  }],
  aiAnalysis: {
    summary: {
      type: String,
      trim: true
    },
    keyFindings: [{
      type: String,
      trim: true
    }],
    recommendations: [{
      type: String,
      trim: true
    }],
    confidence: {
      type: Number,
      min: 0,
      max: 1
    },
    modelUsed: {
      type: String,
      trim: true
    },
    analysisDate: {
      type: Date
    }
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'deleted'],
    default: 'active'
  }
}, {
  timestamps: true
});

// 索引
MedicalRecordSchema.index({ patientId: 1, createdAt: -1 });
MedicalRecordSchema.index({ doctorId: 1, createdAt: -1 });
MedicalRecordSchema.index({ recordType: 1 });
MedicalRecordSchema.index({ 'diagnosis.primary': 1 });
MedicalRecordSchema.index({ status: 1 });

export const MedicalRecord = mongoose.model<IMedicalRecord>('MedicalRecord', MedicalRecordSchema);
