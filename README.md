# 多模态医学大模型问答系统

## 项目概述

这是一个基于大语言模型的多模态医学问答与辅助诊断系统，支持医学影像、电子健康记录（EHR）和文本资料的综合分析。

## 系统架构

### 核心组件
- **后端API服务**：处理多模态数据，集成LLM
- **医护端Web应用**：专业医疗界面
- **患者端移动应用**：HarmonyOS应用

### 技术栈
- **后端**：Node.js + Express + TypeScript
- **数据库**：MongoDB + Redis
- **AI模型**：集成多种LLM API
- **前端**：React + TypeScript
- **移动端**：HarmonyOS ArkTS

## 功能特性

### 多模态数据处理
- 医学影像分析（X光、CT、MRI等）
- 结构化EHR数据解析
- 文本资料处理

### 智能问答系统
- 自然语言医学问答
- 辅助诊断建议
- 医学知识检索

### 双端应用
- **医护端**：专业医疗工作台
- **患者端**：患者友好的移动界面

## 项目结构

```
medical-ai-system/
├── backend/                 # 后端API服务
├── web-frontend/           # 医护端Web应用
├── mobile-app/            # 患者端HarmonyOS应用
├── shared/                # 共享类型定义
└── docs/                  # 项目文档
```

## 快速开始

### 环境要求
- Node.js 18+
- MongoDB 6+
- Redis 6+
- HarmonyOS SDK

### 安装依赖
```bash
# 后端
cd backend && npm install

# Web前端
cd web-frontend && npm install

# 移动端
cd mobile-app && npm install
```

### 启动服务
```bash
# 启动后端服务
cd backend && npm run dev

# 启动Web应用
cd web-frontend && npm start

# 构建移动应用
cd mobile-app && npm run build
```

## 开发计划

- [x] 项目架构设计
- [ ] 后端API开发
- [ ] 多模态数据处理
- [ ] LLM集成
- [ ] Web前端开发
- [ ] 移动端开发
- [ ] 系统测试
- [ ] 部署上线

## 贡献指南

欢迎提交Issue和Pull Request来改进这个项目。

## 许可证

MIT License
