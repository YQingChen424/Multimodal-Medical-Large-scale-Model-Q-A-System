import React from 'react';
import { Card, Form, Switch, Select, Input, Button, message, Divider } from 'antd';
import { SaveOutlined, BellOutlined, SecurityScanOutlined, SettingOutlined } from '@ant-design/icons';
import styled from 'styled-components';

const { Option } = Select;

const SettingsContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  
  .settings-section {
    margin-bottom: 24px;
  }
`;

const SettingsPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSave = async (values: any) => {
    setLoading(true);
    try {
      // 这里应该调用保存设置的API
      message.success('设置保存成功');
    } catch (error) {
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SettingsContainer>
      <h1 style={{ color: '#1890ff', marginBottom: 24 }}>系统设置</h1>

      <Card title="通知设置" icon={<BellOutlined />} className="settings-section">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
        >
          <Form.Item label="邮件通知" name="emailNotifications">
            <Switch defaultChecked />
          </Form.Item>
          <Form.Item label="推送通知" name="pushNotifications">
            <Switch defaultChecked />
          </Form.Item>
          <Form.Item label="短信通知" name="smsNotifications">
            <Switch />
          </Form.Item>
          <Form.Item label="AI分析通知" name="aiAnalysisNotifications">
            <Switch defaultChecked />
          </Form.Item>
        </Form>
      </Card>

      <Card title="安全设置" icon={<SecurityScanOutlined />} className="settings-section">
        <Form layout="vertical">
          <Form.Item label="两步验证" name="twoFactorAuth">
            <Switch />
          </Form.Item>
          <Form.Item label="会话超时时间" name="sessionTimeout">
            <Select defaultValue="30">
              <Option value="15">15分钟</Option>
              <Option value="30">30分钟</Option>
              <Option value="60">1小时</Option>
              <Option value="120">2小时</Option>
            </Select>
          </Form.Item>
          <Form.Item label="密码复杂度" name="passwordComplexity">
            <Select defaultValue="medium">
              <Option value="low">低</Option>
              <Option value="medium">中</Option>
              <Option value="high">高</Option>
            </Select>
          </Form.Item>
        </Form>
      </Card>

      <Card title="AI设置" icon={<SettingOutlined />} className="settings-section">
        <Form layout="vertical">
          <Form.Item label="默认AI模型" name="defaultModel">
            <Select defaultValue="gpt-4">
              <Option value="gpt-4">GPT-4</Option>
              <Option value="gpt-4-vision">GPT-4 Vision</Option>
              <Option value="claude-3-opus">Claude-3 Opus</Option>
              <Option value="claude-3-sonnet">Claude-3 Sonnet</Option>
            </Select>
          </Form.Item>
          <Form.Item label="置信度阈值" name="confidenceThreshold">
            <Select defaultValue="0.7">
              <Option value="0.5">50%</Option>
              <Option value="0.6">60%</Option>
              <Option value="0.7">70%</Option>
              <Option value="0.8">80%</Option>
              <Option value="0.9">90%</Option>
            </Select>
          </Form.Item>
          <Form.Item label="自动分析" name="autoAnalysis">
            <Switch defaultChecked />
          </Form.Item>
          <Form.Item label="分析深度" name="analysisDepth">
            <Select defaultValue="medium">
              <Option value="basic">基础</Option>
              <Option value="medium">中等</Option>
              <Option value="deep">深度</Option>
            </Select>
          </Form.Item>
        </Form>
      </Card>

      <Card title="界面设置" className="settings-section">
        <Form layout="vertical">
          <Form.Item label="主题" name="theme">
            <Select defaultValue="light">
              <Option value="light">浅色</Option>
              <Option value="dark">深色</Option>
              <Option value="auto">自动</Option>
            </Select>
          </Form.Item>
          <Form.Item label="语言" name="language">
            <Select defaultValue="zh-CN">
              <Option value="zh-CN">中文</Option>
              <Option value="en-US">English</Option>
            </Select>
          </Form.Item>
          <Form.Item label="时区" name="timezone">
            <Select defaultValue="Asia/Shanghai">
              <Option value="Asia/Shanghai">北京时间</Option>
              <Option value="America/New_York">纽约时间</Option>
              <Option value="Europe/London">伦敦时间</Option>
            </Select>
          </Form.Item>
          <Form.Item label="日期格式" name="dateFormat">
            <Select defaultValue="YYYY-MM-DD">
              <Option value="YYYY-MM-DD">2024-01-15</Option>
              <Option value="MM/DD/YYYY">01/15/2024</Option>
              <Option value="DD/MM/YYYY">15/01/2024</Option>
            </Select>
          </Form.Item>
        </Form>
      </Card>

      <Divider />

      <div style={{ textAlign: 'center' }}>
        <Button
          type="primary"
          size="large"
          icon={<SaveOutlined />}
          loading={loading}
          onClick={() => form.submit()}
        >
          保存所有设置
        </Button>
      </div>
    </SettingsContainer>
  );
};

export default SettingsPage;
