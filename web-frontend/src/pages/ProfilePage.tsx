import React, { useState } from 'react';
import { Card, Form, Input, Button, Avatar, Upload, message, Tabs, Switch, Select } from 'antd';
import {
  UserOutlined,
  CameraOutlined,
  SaveOutlined,
  BellOutlined,
  SecurityScanOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { useAuthStore } from '@/store/authStore';
import styled from 'styled-components';

const { TabPane } = Tabs;
const { TextArea } = Input;

const ProfileContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  
  .profile-header {
    text-align: center;
    margin-bottom: 32px;
    
    .avatar-section {
      margin-bottom: 16px;
    }
    
    .user-info {
      h2 {
        margin: 0;
        color: #1890ff;
      }
      
      p {
        margin: 8px 0 0 0;
        color: #666;
      }
    }
  }
  
  .form-section {
    margin-bottom: 24px;
  }
`;

const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSave = async (values: any) => {
    setLoading(true);
    try {
      // 这里应该调用更新用户信息的API
      updateUser({ ...user, profile: { ...user?.profile, ...values } });
      message.success('保存成功');
    } catch (error) {
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (info: any) => {
    if (info.file.status === 'done') {
      message.success('头像上传成功');
      // 这里应该更新用户头像
    }
  };

  return (
    <ProfileContainer>
      <div className="profile-header">
        <div className="avatar-section">
          <Avatar
            size={120}
            src={user?.profile.avatar}
            icon={<UserOutlined />}
            style={{ marginBottom: 16 }}
          />
          <div>
            <Upload
              name="avatar"
              listType="picture-card"
              showUploadList={false}
              onChange={handleAvatarChange}
              beforeUpload={() => false}
            >
              <Button icon={<CameraOutlined />} size="small">
                更换头像
              </Button>
            </Upload>
          </div>
        </div>
        <div className="user-info">
          <h2>{user?.profile.firstName} {user?.profile.lastName}</h2>
          <p>{user?.role === 'doctor' ? '医生' : user?.role === 'nurse' ? '护士' : '患者'}</p>
        </div>
      </div>

      <Tabs defaultActiveKey="profile">
        <TabPane tab="个人资料" key="profile" icon={<UserOutlined />}>
          <Card title="基本信息">
            <Form
              form={form}
              layout="vertical"
              initialValues={user?.profile}
              onFinish={handleSave}
            >
              <div className="form-section">
                <Form.Item
                  name="firstName"
                  label="名字"
                  rules={[{ required: true, message: '请输入名字' }]}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="lastName"
                  label="姓氏"
                  rules={[{ required: true, message: '请输入姓氏' }]}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="phone"
                  label="电话"
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="specialization"
                  label="专业领域"
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="licenseNumber"
                  label="执照号"
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="dateOfBirth"
                  label="出生日期"
                >
                  <Input type="date" />
                </Form.Item>

                <Form.Item
                  name="gender"
                  label="性别"
                >
                  <Select>
                    <Select.Option value="male">男</Select.Option>
                    <Select.Option value="female">女</Select.Option>
                    <Select.Option value="other">其他</Select.Option>
                  </Select>
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    icon={<SaveOutlined />}
                  >
                    保存
                  </Button>
                </Form.Item>
              </div>
            </Form>
          </Card>
        </TabPane>

        <TabPane tab="通知设置" key="notifications" icon={<BellOutlined />}>
          <Card title="通知偏好">
            <Form layout="vertical">
              <Form.Item label="邮件通知">
                <Switch defaultChecked />
              </Form.Item>
              <Form.Item label="推送通知">
                <Switch defaultChecked />
              </Form.Item>
              <Form.Item label="短信通知">
                <Switch />
              </Form.Item>
            </Form>
          </Card>
        </TabPane>

        <TabPane tab="安全设置" key="security" icon={<SecurityScanOutlined />}>
          <Card title="账户安全">
            <Form layout="vertical">
              <Form.Item label="当前密码">
                <Input.Password placeholder="请输入当前密码" />
              </Form.Item>
              <Form.Item label="新密码">
                <Input.Password placeholder="请输入新密码" />
              </Form.Item>
              <Form.Item label="确认新密码">
                <Input.Password placeholder="请再次输入新密码" />
              </Form.Item>
              <Form.Item>
                <Button type="primary">修改密码</Button>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>

        <TabPane tab="系统设置" key="settings" icon={<SettingOutlined />}>
          <Card title="系统偏好">
            <Form layout="vertical">
              <Form.Item label="主题">
                <Select defaultValue="light">
                  <Select.Option value="light">浅色</Select.Option>
                  <Select.Option value="dark">深色</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label="语言">
                <Select defaultValue="zh-CN">
                  <Select.Option value="zh-CN">中文</Select.Option>
                  <Select.Option value="en-US">English</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label="AI模型偏好">
                <Select defaultValue="gpt-4">
                  <Select.Option value="gpt-4">GPT-4</Select.Option>
                  <Select.Option value="claude-3">Claude-3</Select.Option>
                </Select>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
      </Tabs>
    </ProfileContainer>
  );
};

export default ProfilePage;
