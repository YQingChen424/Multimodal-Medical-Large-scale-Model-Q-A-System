import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger';

export interface AIModel {
  name: string;
  provider: 'openai' | 'anthropic' | 'local';
  maxTokens: number;
  costPerToken: number;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  attachments?: Array<{
    type: 'image' | 'document';
    url: string;
    description?: string;
  }>;
}

export interface AIResponse {
  content: string;
  confidence: number;
  model: string;
  tokens: number;
  processingTime: number;
  suggestions?: string[];
}

export class AIService {
  private openai: OpenAI;
  private anthropic: Anthropic;
  private models: AIModel[];

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY
    });

    this.models = [
      {
        name: 'gpt-4-vision-preview',
        provider: 'openai',
        maxTokens: 4096,
        costPerToken: 0.01
      },
      {
        name: 'gpt-4',
        provider: 'openai',
        maxTokens: 8192,
        costPerToken: 0.03
      },
      {
        name: 'claude-3-opus',
        provider: 'anthropic',
        maxTokens: 200000,
        costPerToken: 0.015
      },
      {
        name: 'claude-3-sonnet',
        provider: 'anthropic',
        maxTokens: 200000,
        costPerToken: 0.003
      }
    ];
  }

  /**
   * 医学问答处理
   */
  async processMedicalQuery(
    query: string,
    context: {
      medicalHistory?: string;
      currentSymptoms?: string[];
      attachments?: Array<{
        type: 'image' | 'document';
        url: string;
        description?: string;
      }>;
      patientInfo?: {
        age: number;
        gender: string;
        medicalHistory: string[];
      };
    }
  ): Promise<AIResponse> {
    const startTime = Date.now();
    
    try {
      const systemPrompt = this.buildMedicalSystemPrompt();
      const userPrompt = this.buildMedicalUserPrompt(query, context);
      
      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt, attachments: context.attachments }
      ];

      const response = await this.callAI(messages, 'medical');
      const processingTime = Date.now() - startTime;

      return {
        content: response.content,
        confidence: response.confidence || 0.8,
        model: response.model,
        tokens: response.tokens || 0,
        processingTime,
        suggestions: this.generateSuggestions(response.content)
      };
    } catch (error) {
      logger.error('AI医学问答处理失败:', error);
      throw new Error('AI服务暂时不可用，请稍后重试');
    }
  }

  /**
   * 医学影像分析
   */
  async analyzeMedicalImage(
    imageUrl: string,
    imageType: 'xray' | 'ct' | 'mri' | 'ultrasound' | 'other',
    clinicalContext?: string
  ): Promise<AIResponse> {
    const startTime = Date.now();
    
    try {
      const systemPrompt = this.buildImageAnalysisPrompt(imageType);
      const userPrompt = `请分析这张${imageType}影像。${clinicalContext ? `临床背景：${clinicalContext}` : ''}`;
      
      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: userPrompt,
          attachments: [{
            type: 'image',
            url: imageUrl,
            description: `${imageType}影像`
          }]
        }
      ];

      const response = await this.callAI(messages, 'vision');
      const processingTime = Date.now() - startTime;

      return {
        content: response.content,
        confidence: response.confidence || 0.7,
        model: response.model,
        tokens: response.tokens || 0,
        processingTime,
        suggestions: this.generateImageAnalysisSuggestions(response.content)
      };
    } catch (error) {
      logger.error('医学影像分析失败:', error);
      throw new Error('影像分析服务暂时不可用，请稍后重试');
    }
  }

  /**
   * 辅助诊断建议
   */
  async generateDiagnosisSuggestions(
    symptoms: string[],
    medicalHistory: string[],
    vitalSigns?: Record<string, any>,
    labResults?: Record<string, any>
  ): Promise<AIResponse> {
    const startTime = Date.now();
    
    try {
      const systemPrompt = this.buildDiagnosisPrompt();
      const userPrompt = this.buildDiagnosisUserPrompt(symptoms, medicalHistory, vitalSigns, labResults);
      
      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ];

      const response = await this.callAI(messages, 'diagnosis');
      const processingTime = Date.now() - startTime;

      return {
        content: response.content,
        confidence: response.confidence || 0.75,
        model: response.model,
        tokens: response.tokens || 0,
        processingTime,
        suggestions: this.generateDiagnosisSuggestions(response.content)
      };
    } catch (error) {
      logger.error('辅助诊断生成失败:', error);
      throw new Error('诊断服务暂时不可用，请稍后重试');
    }
  }

  /**
   * 调用AI模型
   */
  private async callAI(messages: ChatMessage[], taskType: string): Promise<any> {
    // 根据任务类型选择合适的模型
    const model = this.selectModel(taskType);
    
    try {
      if (model.provider === 'openai') {
        return await this.callOpenAI(messages, model.name);
      } else if (model.provider === 'anthropic') {
        return await this.callAnthropic(messages, model.name);
      } else {
        throw new Error('不支持的AI提供商');
      }
    } catch (error) {
      logger.error(`AI调用失败 (${model.name}):`, error);
      // 尝试备用模型
      return await this.callFallbackModel(messages, taskType);
    }
  }

  /**
   * 调用OpenAI API
   */
  private async callOpenAI(messages: ChatMessage[], modelName: string): Promise<any> {
    const response = await this.openai.chat.completions.create({
      model: modelName,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      max_tokens: 2000,
      temperature: 0.3
    });

    return {
      content: response.choices[0].message.content,
      model: modelName,
      tokens: response.usage?.total_tokens || 0,
      confidence: 0.8
    };
  }

  /**
   * 调用Anthropic API
   */
  private async callAnthropic(messages: ChatMessage[], modelName: string): Promise<any> {
    const response = await this.anthropic.messages.create({
      model: modelName,
      max_tokens: 2000,
      temperature: 0.3,
      messages: messages.filter(msg => msg.role !== 'system').map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      }))
    });

    return {
      content: response.content[0].text,
      model: modelName,
      tokens: response.usage?.input_tokens + response.usage?.output_tokens || 0,
      confidence: 0.8
    };
  }

  /**
   * 选择AI模型
   */
  private selectModel(taskType: string): AIModel {
    switch (taskType) {
      case 'vision':
        return this.models.find(m => m.name === 'gpt-4-vision-preview') || this.models[0];
      case 'medical':
        return this.models.find(m => m.name === 'claude-3-opus') || this.models[2];
      case 'diagnosis':
        return this.models.find(m => m.name === 'gpt-4') || this.models[1];
      default:
        return this.models[1];
    }
  }

  /**
   * 备用模型调用
   */
  private async callFallbackModel(messages: ChatMessage[], taskType: string): Promise<any> {
    const fallbackModel = this.models.find(m => m.provider === 'anthropic') || this.models[0];
    logger.warn(`使用备用模型: ${fallbackModel.name}`);
    
    if (fallbackModel.provider === 'anthropic') {
      return await this.callAnthropic(messages, fallbackModel.name);
    } else {
      return await this.callOpenAI(messages, fallbackModel.name);
    }
  }

  /**
   * 构建医学系统提示词
   */
  private buildMedicalSystemPrompt(): string {
    return `你是一位专业的医学AI助手，具有以下特点：

1. 专业能力：
   - 具备丰富的医学知识和临床经验
   - 能够分析症状、体征和检查结果
   - 提供基于证据的医学建议
   - 识别紧急情况并建议及时就医

2. 回答原则：
   - 始终以患者安全为首要考虑
   - 提供准确、客观的医学信息
   - 明确区分诊断建议和最终诊断
   - 建议在必要时咨询专业医生

3. 回答格式：
   - 分析症状和可能原因
   - 提供初步诊断建议
   - 建议进一步检查或治疗
   - 明确紧急情况识别

4. 免责声明：
   - 所有建议仅供参考，不能替代专业医疗诊断
   - 紧急情况请立即就医
   - 最终诊断需要专业医生确认`;
  }

  /**
   * 构建医学用户提示词
   */
  private buildMedicalUserPrompt(query: string, context: any): string {
    let prompt = `患者问题：${query}\n\n`;
    
    if (context.patientInfo) {
      prompt += `患者信息：\n`;
      prompt += `- 年龄：${context.patientInfo.age}岁\n`;
      prompt += `- 性别：${context.patientInfo.gender}\n`;
      if (context.patientInfo.medicalHistory.length > 0) {
        prompt += `- 既往病史：${context.patientInfo.medicalHistory.join(', ')}\n`;
      }
    }
    
    if (context.currentSymptoms && context.currentSymptoms.length > 0) {
      prompt += `\n当前症状：${context.currentSymptoms.join(', ')}\n`;
    }
    
    if (context.medicalHistory) {
      prompt += `\n病史信息：${context.medicalHistory}\n`;
    }
    
    return prompt;
  }

  /**
   * 构建影像分析提示词
   */
  private buildImageAnalysisPrompt(imageType: string): string {
    return `你是一位专业的医学影像AI分析师，专门分析${imageType}影像。

请按照以下格式提供分析结果：

1. 影像质量评估
2. 主要发现
3. 异常发现（如有）
4. 建议进一步检查
5. 诊断建议

注意：
- 提供客观、专业的分析
- 明确指出异常发现
- 建议必要时进行进一步检查
- 所有分析仅供参考，需要专业医生确认`;
  }

  /**
   * 构建诊断提示词
   */
  private buildDiagnosisPrompt(): string {
    return `你是一位专业的医学AI诊断助手，请根据提供的症状、病史和检查结果，提供诊断建议。

请按照以下格式回答：

1. 症状分析
2. 可能诊断（按可能性排序）
3. 建议检查
4. 治疗建议
5. 注意事项

注意：
- 提供多个可能的诊断
- 建议必要的检查以确认诊断
- 明确紧急情况识别
- 所有建议仅供参考，需要专业医生确认`;
  }

  /**
   * 构建诊断用户提示词
   */
  private buildDiagnosisUserPrompt(
    symptoms: string[],
    medicalHistory: string[],
    vitalSigns?: Record<string, any>,
    labResults?: Record<string, any>
  ): string {
    let prompt = `请根据以下信息提供诊断建议：\n\n`;
    
    prompt += `症状：${symptoms.join(', ')}\n`;
    
    if (medicalHistory.length > 0) {
      prompt += `既往病史：${medicalHistory.join(', ')}\n`;
    }
    
    if (vitalSigns) {
      prompt += `\n生命体征：\n`;
      Object.entries(vitalSigns).forEach(([key, value]) => {
        prompt += `- ${key}: ${value}\n`;
      });
    }
    
    if (labResults) {
      prompt += `\n实验室检查结果：\n`;
      Object.entries(labResults).forEach(([key, value]) => {
        prompt += `- ${key}: ${value}\n`;
      });
    }
    
    return prompt;
  }

  /**
   * 生成建议
   */
  private generateSuggestions(content: string): string[] {
    const suggestions = [];
    
    if (content.includes('紧急') || content.includes('立即就医')) {
      suggestions.push('建议立即就医');
    }
    
    if (content.includes('检查') || content.includes('化验')) {
      suggestions.push('建议进行相关检查');
    }
    
    if (content.includes('复查') || content.includes('随访')) {
      suggestions.push('建议定期复查');
    }
    
    return suggestions;
  }

  /**
   * 生成影像分析建议
   */
  private generateImageAnalysisSuggestions(content: string): string[] {
    const suggestions = [];
    
    if (content.includes('异常') || content.includes('病变')) {
      suggestions.push('发现异常，建议进一步检查');
    }
    
    if (content.includes('正常') || content.includes('未见异常')) {
      suggestions.push('影像表现正常');
    }
    
    return suggestions;
  }

  /**
   * 生成诊断建议
   */
  private generateDiagnosisSuggestions(content: string): string[] {
    const suggestions = [];
    
    if (content.includes('紧急') || content.includes('急性')) {
      suggestions.push('建议紧急处理');
    }
    
    if (content.includes('慢性') || content.includes('长期')) {
      suggestions.push('建议长期管理');
    }
    
    return suggestions;
  }
}

export const aiService = new AIService();
