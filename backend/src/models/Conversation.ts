import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  _id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  attachments?: Array<{
    type: 'image' | 'document' | 'audio' | 'video';
    filename: string;
    url: string;
    mimeType: string;
    size: number;
    description?: string;
  }>;
  metadata?: {
    model?: string;
    confidence?: number;
    processingTime?: number;
    tokens?: number;
  };
  timestamp: Date;
}

export interface IConversation extends Document {
  _id: string;
  userId: string;
  doctorId?: string;
  title: string;
  messages: IMessage[];
  context: {
    patientId?: string;
    medicalRecordId?: string;
    sessionType: 'general' | 'diagnosis' | 'consultation' | 'followup';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    tags: string[];
  };
  status: 'active' | 'archived' | 'deleted';
  aiAnalysis?: {
    summary: string;
    keyTopics: string[];
    sentiment: 'positive' | 'neutral' | 'negative';
    urgency: 'low' | 'medium' | 'high';
    recommendations: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'document', 'audio', 'video'],
      required: true
    },
    filename: {
      type: String,
      required: true
    },
    url: {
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
    description: {
      type: String,
      trim: true
    }
  }],
  metadata: {
    model: String,
    confidence: {
      type: Number,
      min: 0,
      max: 1
    },
    processingTime: Number,
    tokens: Number
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const ConversationSchema = new Schema<IConversation>({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  doctorId: {
    type: String,
    ref: 'User'
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  messages: [MessageSchema],
  context: {
    patientId: {
      type: String,
      ref: 'User'
    },
    medicalRecordId: {
      type: String,
      ref: 'MedicalRecord'
    },
    sessionType: {
      type: String,
      enum: ['general', 'diagnosis', 'consultation', 'followup'],
      default: 'general'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    tags: [{
      type: String,
      trim: true
    }]
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'deleted'],
    default: 'active'
  },
  aiAnalysis: {
    summary: {
      type: String,
      trim: true
    },
    keyTopics: [{
      type: String,
      trim: true
    }],
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative']
    },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high']
    },
    recommendations: [{
      type: String,
      trim: true
    }]
  }
}, {
  timestamps: true
});

// 索引
ConversationSchema.index({ userId: 1, createdAt: -1 });
ConversationSchema.index({ doctorId: 1, createdAt: -1 });
ConversationSchema.index({ 'context.patientId': 1 });
ConversationSchema.index({ 'context.medicalRecordId': 1 });
ConversationSchema.index({ status: 1 });
ConversationSchema.index({ 'context.sessionType': 1 });
ConversationSchema.index({ 'context.priority': 1 });

export const Conversation = mongoose.model<IConversation>('Conversation', ConversationSchema);
