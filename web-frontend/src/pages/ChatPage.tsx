import React, { useState, useEffect, useRef } from 'react';
import { Card, Input, Button, Avatar, Typography, Space, Tag, Upload, message, Spin } from 'antd';
import {
  SendOutlined,
  UserOutlined,
  RobotOutlined,
  PaperClipOutlined,
  ImageOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { aiService } from '@/services/aiService';
import styled from 'styled-components';
import ReactMarkdown from 'react-markdown';

const { TextArea } = Input;
const { Text } = Typography;

const ChatContainer = styled.div`
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
`;

const ChatHeader = styled.div`
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
  
  .chat-title {
    margin: 0;
    color: #1890ff;
  }
  
  .chat-subtitle {
    margin: 4px 0 0 0;
    color: #666;
    font-size: 12px;
  }
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const MessageBubble = styled.div<{ isUser: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  ${props => props.isUser ? 'flex-direction: row-reverse;' : ''}
  
  .message-content {
    max-width: 70%;
    padding: 12px 16px;
    border-radius: 18px;
    word-wrap: break-word;
    ${props => props.isUser ? `
      background: #1890ff;
      color: white;
      border-bottom-right-radius: 4px;
    ` : `
      background: #f5f5f5;
      color: #333;
      border-bottom-left-radius: 4px;
    `}
  }
  
  .message-time {
    font-size: 12px;
    color: #999;
    margin-top: 4px;
    ${props => props.isUser ? 'text-align: right;' : 'text-align: left;'}
  }
`;

const InputContainer = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
  
  .input-area {
    display: flex;
    gap: 8px;
    align-items: flex-end;
  }
  
  .input-actions {
    display: flex;
    gap: 8px;
    margin-top: 8px;
  }
`;

const AttachmentPreview = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  
  .attachment-item {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    background: #f0f0f0;
    border-radius: 4px;
    font-size: 12px;
  }
`;

const ChatPage: React.FC = () => {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [message, setMessage] = useState('');
  const [attachments, setAttachments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 获取对话详情
  const { data: conversation, isLoading: conversationLoading } = useQuery(
    ['conversation', conversationId],
    () => aiService.getConversation(conversationId!),
    {
      enabled: !!conversationId,
      onError: (error: any) => {
        message.error(error.message || '获取对话失败');
      }
    }
  );

  // 发送消息
  const sendMessageMutation = useMutation(
    (data: { content: string; attachments?: any[] }) => 
      aiService.sendMessage(conversationId!, data),
    {
      onSuccess: () => {
        setMessage('');
        setAttachments([]);
        queryClient.invalidateQueries(['conversation', conversationId]);
      },
      onError: (error: any) => {
        message.error(error.message || '发送消息失败');
      }
    }
  );

  // 滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.data?.messages]);

  const handleSendMessage = async () => {
    if (!message.trim() && attachments.length === 0) return;
    
    setIsLoading(true);
    try {
      await sendMessageMutation.mutateAsync({
        content: message,
        attachments: attachments.length > 0 ? attachments : undefined
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileUpload = (file: any) => {
    const newAttachment = {
      type: file.type.startsWith('image/') ? 'image' : 'document',
      filename: file.name,
      url: URL.createObjectURL(file),
      mimeType: file.type,
      size: file.size,
      description: file.name
    };
    
    setAttachments(prev => [...prev, newAttachment]);
    return false; // 阻止默认上传
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  if (conversationLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader>
        <h3 className="chat-title">
          {conversation?.data?.title || 'AI医学问答'}
        </h3>
        <p className="chat-subtitle">
          {conversation?.data?.context?.sessionType === 'diagnosis' ? '诊断会话' : 
           conversation?.data?.context?.sessionType === 'consultation' ? '咨询会话' : 
           '一般会话'}
        </p>
      </ChatHeader>

      <MessagesContainer>
        {conversation?.data?.messages?.map((msg: any, index: number) => (
          <MessageBubble key={index} isUser={msg.role === 'user'}>
            <Avatar
              icon={msg.role === 'user' ? <UserOutlined /> : <RobotOutlined />}
              style={{ 
                backgroundColor: msg.role === 'user' ? '#1890ff' : '#52c41a',
                flexShrink: 0
              }}
            />
            <div style={{ flex: 1 }}>
              <div className="message-content">
                {msg.role === 'assistant' ? (
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                ) : (
                  <Text style={{ color: msg.role === 'user' ? 'white' : 'inherit' }}>
                    {msg.content}
                  </Text>
                )}
                
                {msg.attachments && msg.attachments.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    {msg.attachments.map((attachment: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: 4 }}>
                        {attachment.type === 'image' ? (
                          <img 
                            src={attachment.url} 
                            alt={attachment.description}
                            style={{ maxWidth: 200, maxHeight: 200, borderRadius: 4 }}
                          />
                        ) : (
                          <Tag icon={<FileTextOutlined />}>
                            {attachment.filename}
                          </Tag>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                
                {msg.metadata && (
                  <div style={{ marginTop: 8, fontSize: '12px', opacity: 0.7 }}>
                    <Space size="small">
                      {msg.metadata.model && <Tag size="small">{msg.metadata.model}</Tag>}
                      {msg.metadata.confidence && (
                        <Tag size="small" color="blue">
                          置信度: {Math.round(msg.metadata.confidence * 100)}%
                        </Tag>
                      )}
                      {msg.metadata.processingTime && (
                        <Tag size="small" color="green">
                          {msg.metadata.processingTime}ms
                        </Tag>
                      )}
                    </Space>
                  </div>
                )}
              </div>
              <div className="message-time">
                {new Date(msg.timestamp).toLocaleString()}
              </div>
            </div>
          </MessageBubble>
        ))}
        
        {isLoading && (
          <MessageBubble isUser={false}>
            <Avatar icon={<RobotOutlined />} style={{ backgroundColor: '#52c41a' }} />
            <div style={{ flex: 1 }}>
              <div className="message-content">
                <Spin size="small" /> AI正在思考中...
              </div>
            </div>
          </MessageBubble>
        )}
        
        <div ref={messagesEndRef} />
      </MessagesContainer>

      <InputContainer>
        {attachments.length > 0 && (
          <AttachmentPreview>
            {attachments.map((attachment, index) => (
              <div key={index} className="attachment-item">
                {attachment.type === 'image' ? <ImageOutlined /> : <FileTextOutlined />}
                <span>{attachment.filename}</span>
                <Button
                  type="text"
                  size="small"
                  onClick={() => removeAttachment(index)}
                  style={{ padding: 0, minWidth: 'auto' }}
                >
                  ×
                </Button>
              </div>
            ))}
          </AttachmentPreview>
        )}
        
        <div className="input-area">
          <TextArea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="输入您的问题..."
            autoSize={{ minRows: 1, maxRows: 4 }}
            style={{ flex: 1 }}
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleSendMessage}
            loading={isLoading}
            disabled={!message.trim() && attachments.length === 0}
          >
            发送
          </Button>
        </div>
        
        <div className="input-actions">
          <Upload
            beforeUpload={handleFileUpload}
            showUploadList={false}
            accept="image/*,.pdf,.doc,.docx,.txt"
          >
            <Button type="text" icon={<PaperClipOutlined />} size="small">
              附件
            </Button>
          </Upload>
        </div>
      </InputContainer>
    </ChatContainer>
  );
};

export default ChatPage;
