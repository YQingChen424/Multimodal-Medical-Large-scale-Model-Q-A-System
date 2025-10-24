# 多模态医学大模型问答系统 - API 文档

## 概述

本系统提供 RESTful API 接口，支持医学问答、影像分析、病历管理等功能。

**基础URL**: `http://localhost:3000/api`

## 认证

所有API请求都需要在请求头中包含认证令牌：

```
Authorization: Bearer <your_jwt_token>
```

## 通用响应格式

### 成功响应
```json
{
  "success": true,
  "data": {
    // 响应数据
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 错误响应
```json
{
  "success": false,
  "error": {
    "message": "错误描述",
    "code": "ERROR_CODE"
  },
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/api/endpoint"
}
```

## 用户认证 API

### 用户注册
```http
POST /auth/register
```

**请求体**:
```json
{
  "username": "doctor_zhang",
  "email": "zhang@hospital.com",
  "password": "secure_password",
  "role": "doctor",
  "profile": {
    "firstName": "张",
    "lastName": "医生",
    "phone": "13800138000",
    "specialization": "心内科",
    "licenseNumber": "MD123456"
  }
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "username": "doctor_zhang",
      "email": "zhang@hospital.com",
      "role": "doctor",
      "profile": {
        "firstName": "张",
        "lastName": "医生"
      }
    },
    "token": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

### 用户登录
```http
POST /auth/login
```

**请求体**:
```json
{
  "email": "zhang@hospital.com",
  "password": "secure_password"
}
```

### 获取当前用户信息
```http
GET /auth/me
```

### 更新用户信息
```http
PUT /auth/me
```

### 修改密码
```http
PUT /auth/password
```

## AI 问答 API

### 医学问答
```http
POST /ai/chat
```

**请求体**:
```json
{
  "query": "患者出现胸痛症状，请分析可能的原因",
  "context": {
    "medicalHistory": "患者有高血压病史",
    "currentSymptoms": ["胸痛", "呼吸困难"],
    "patientInfo": {
      "age": 65,
      "gender": "male",
      "medicalHistory": ["高血压", "糖尿病"]
    },
    "attachments": [
      {
        "type": "image",
        "url": "https://example.com/chest-xray.jpg",
        "description": "胸部X光片"
      }
    ]
  }
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "query": "患者出现胸痛症状，请分析可能的原因",
    "response": "根据您提供的症状和病史，胸痛可能的原因包括...",
    "confidence": 0.85,
    "model": "gpt-4",
    "processingTime": 1200,
    "suggestions": [
      "建议立即就医",
      "建议进行心电图检查",
      "建议进行血液检查"
    ]
  }
}
```

### 医学影像分析
```http
POST /ai/analyze-image
```

**请求体**:
```json
{
  "imageUrl": "https://example.com/medical-image.jpg",
  "imageType": "xray",
  "clinicalContext": "患者主诉胸痛，怀疑肺炎"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "imageUrl": "https://example.com/medical-image.jpg",
    "imageType": "xray",
    "analysis": "影像显示右下肺叶有阴影，符合肺炎表现...",
    "confidence": 0.78,
    "model": "gpt-4-vision-preview",
    "processingTime": 2500,
    "suggestions": [
      "建议进一步CT检查",
      "建议血液检查确认感染指标"
    ]
  }
}
```

### 辅助诊断
```http
POST /ai/diagnosis
```

**请求体**:
```json
{
  "symptoms": ["胸痛", "呼吸困难", "发热"],
  "medicalHistory": ["高血压", "糖尿病"],
  "vitalSigns": {
    "bloodPressure": {"systolic": 140, "diastolic": 90},
    "heartRate": 95,
    "temperature": 38.5
  },
  "labResults": {
    "whiteBloodCell": 12000,
    "cReactiveProtein": 15.2
  }
}
```

## 对话管理 API

### 获取对话列表
```http
GET /ai/conversations?page=1&limit=20&status=active
```

**查询参数**:
- `page`: 页码 (默认: 1)
- `limit`: 每页数量 (默认: 20)
- `status`: 对话状态 (active/archived/deleted)

### 获取对话详情
```http
GET /ai/conversations/{conversationId}
```

### 创建新对话
```http
POST /ai/conversations
```

**请求体**:
```json
{
  "title": "胸痛诊断咨询",
  "context": {
    "patientId": "patient_123",
    "medicalRecordId": "record_456",
    "sessionType": "diagnosis",
    "priority": "high",
    "tags": ["胸痛", "急诊"]
  }
}
```

### 发送消息
```http
POST /ai/conversations/{conversationId}/messages
```

**请求体**:
```json
{
  "content": "患者症状加重，请重新评估",
  "attachments": [
    {
      "type": "image",
      "filename": "symptom_photo.jpg",
      "url": "https://example.com/symptom.jpg",
      "mimeType": "image/jpeg",
      "size": 1024000,
      "description": "症状照片"
    }
  ]
}
```

### 更新对话
```http
PATCH /ai/conversations/{conversationId}
```

### 删除对话
```http
DELETE /ai/conversations/{conversationId}
```

## 病历管理 API

### 创建病历记录
```http
POST /medical/records
```

**请求体**:
```json
{
  "patientId": "patient_123",
  "recordType": "diagnosis",
  "title": "急性心肌梗死诊断",
  "description": "患者主诉胸痛，心电图显示ST段抬高...",
  "symptoms": ["胸痛", "呼吸困难"],
  "diagnosis": {
    "primary": "急性心肌梗死",
    "secondary": ["高血压", "糖尿病"],
    "icd10": "I21.9",
    "confidence": 0.92
  },
  "treatment": {
    "medications": [
      {
        "name": "阿司匹林",
        "dosage": "100mg",
        "frequency": "每日一次",
        "duration": "长期",
        "instructions": "饭后服用"
      }
    ],
    "procedures": [
      {
        "name": "心电图检查",
        "date": "2024-01-15",
        "description": "12导联心电图",
        "results": "ST段抬高，符合心肌梗死"
      }
    ],
    "recommendations": [
      "建议立即住院治疗",
      "建议心脏介入治疗",
      "建议定期复查"
    ]
  },
  "vitalSigns": {
    "bloodPressure": {"systolic": 140, "diastolic": 90},
    "heartRate": 95,
    "temperature": 36.5,
    "weight": 70,
    "height": 170
  }
}
```

### 获取病历列表
```http
GET /medical/records?page=1&limit=20&patientId=patient_123
```

**查询参数**:
- `page`: 页码
- `limit`: 每页数量
- `patientId`: 患者ID
- `doctorId`: 医生ID
- `recordType`: 记录类型
- `status`: 状态
- `startDate`: 开始日期
- `endDate`: 结束日期

### 获取病历详情
```http
GET /medical/records/{recordId}
```

### 更新病历记录
```http
PUT /medical/records/{recordId}
```

### 删除病历记录
```http
DELETE /medical/records/{recordId}
```

### 搜索病历记录
```http
GET /medical/records/search?q=胸痛&page=1&limit=20
```

## 用户管理 API

### 获取用户列表
```http
GET /users?page=1&limit=20&role=doctor
```

### 获取用户详情
```http
GET /users/{userId}
```

### 获取医生列表
```http
GET /users/doctors?specialization=心内科
```

### 获取患者列表
```http
GET /users/patients?search=张三
```

## 文件上传 API

### 上传单个文件
```http
POST /upload/single
```

**请求体** (multipart/form-data):
- `file`: 文件
- `type`: 文件类型 (image/document/lab_result/scan)
- `description`: 文件描述

### 上传多个文件
```http
POST /upload/multiple
```

### 获取文件信息
```http
GET /upload/{fileId}
```

### 删除文件
```http
DELETE /upload/{fileId}
```

### 获取用户文件列表
```http
GET /upload?page=1&limit=20&type=image
```

## 错误代码

| 代码 | 描述 |
|------|------|
| `UNAUTHORIZED` | 未认证 |
| `FORBIDDEN` | 权限不足 |
| `NOT_FOUND` | 资源不存在 |
| `VALIDATION_ERROR` | 请求参数错误 |
| `RATE_LIMIT_EXCEEDED` | 请求频率超限 |
| `AI_SERVICE_ERROR` | AI服务错误 |
| `FILE_UPLOAD_ERROR` | 文件上传错误 |
| `DATABASE_ERROR` | 数据库错误 |

## 限流规则

- **认证接口**: 每分钟最多10次请求
- **AI接口**: 每分钟最多30次请求
- **文件上传**: 每分钟最多20次请求
- **其他接口**: 每分钟最多100次请求

## 数据模型

### 用户模型
```typescript
interface User {
  _id: string;
  username: string;
  email: string;
  role: 'doctor' | 'nurse' | 'patient' | 'admin';
  profile: {
    firstName: string;
    lastName: string;
    phone?: string;
    avatar?: string;
    specialization?: string;
    licenseNumber?: string;
    dateOfBirth?: Date;
    gender?: 'male' | 'female' | 'other';
    address?: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
  };
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### 病历记录模型
```typescript
interface MedicalRecord {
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
    icd10?: string;
    confidence: number;
  };
  treatment?: {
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
  vitalSigns?: {
    bloodPressure?: { systolic: number; diastolic: number };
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
```

### 对话模型
```typescript
interface Conversation {
  _id: string;
  userId: string;
  doctorId?: string;
  title: string;
  messages: Array<{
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
  }>;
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
```

## 示例代码

### JavaScript/TypeScript
```javascript
// 发送医学问答请求
const response = await fetch('/api/ai/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    query: '患者出现胸痛症状',
    context: {
      medicalHistory: '高血压病史',
      currentSymptoms: ['胸痛', '呼吸困难']
    }
  })
});

const data = await response.json();
console.log(data.data.response);
```

### Python
```python
import requests

# 发送医学问答请求
response = requests.post(
    'http://localhost:3000/api/ai/chat',
    headers={
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {token}'
    },
    json={
        'query': '患者出现胸痛症状',
        'context': {
            'medicalHistory': '高血压病史',
            'currentSymptoms': ['胸痛', '呼吸困难']
        }
    }
)

data = response.json()
print(data['data']['response'])
```

### cURL
```bash
# 发送医学问答请求
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_jwt_token" \
  -d '{
    "query": "患者出现胸痛症状",
    "context": {
      "medicalHistory": "高血压病史",
      "currentSymptoms": ["胸痛", "呼吸困难"]
    }
  }'
```
