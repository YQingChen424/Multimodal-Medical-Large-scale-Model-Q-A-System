import React from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Button, Space } from 'antd';
import {
  UserOutlined,
  FileTextOutlined,
  MessageOutlined,
  TeamOutlined,
  EyeOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const DashboardContainer = styled.div`
  .dashboard-header {
    margin-bottom: 24px;
    
    h1 {
      margin: 0;
      color: #1890ff;
    }
    
    p {
      margin: 8px 0 0 0;
      color: #666;
    }
  }
  
  .stat-card {
    .ant-card-body {
      padding: 24px;
    }
  }
  
  .chart-card {
    .ant-card-body {
      padding: 24px;
    }
  }
`;

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  // 模拟数据
  const stats = [
    {
      title: '总患者数',
      value: 1234,
      icon: <UserOutlined style={{ color: '#1890ff' }} />,
      color: '#1890ff'
    },
    {
      title: '病历记录',
      value: 5678,
      icon: <FileTextOutlined style={{ color: '#52c41a' }} />,
      color: '#52c41a'
    },
    {
      title: 'AI对话',
      value: 2345,
      icon: <MessageOutlined style={{ color: '#fa8c16' }} />,
      color: '#fa8c16'
    },
    {
      title: '活跃医生',
      value: 89,
      icon: <TeamOutlined style={{ color: '#eb2f96' }} />,
      color: '#eb2f96'
    }
  ];

  const monthlyData = [
    { month: '1月', records: 120, conversations: 80 },
    { month: '2月', records: 150, conversations: 100 },
    { month: '3月', records: 180, conversations: 120 },
    { month: '4月', records: 200, conversations: 140 },
    { month: '5月', records: 220, conversations: 160 },
    { month: '6月', records: 250, conversations: 180 }
  ];

  const recentRecords = [
    {
      key: '1',
      patient: '张三',
      doctor: '李医生',
      type: '诊断',
      date: '2024-01-15',
      status: 'active'
    },
    {
      key: '2',
      patient: '李四',
      doctor: '王医生',
      type: '治疗',
      date: '2024-01-14',
      status: 'active'
    },
    {
      key: '3',
      patient: '王五',
      doctor: '赵医生',
      type: '随访',
      date: '2024-01-13',
      status: 'archived'
    }
  ];

  const recentConversations = [
    {
      key: '1',
      patient: '张三',
      doctor: '李医生',
      topic: '胸痛诊断',
      date: '2024-01-15',
      status: 'active'
    },
    {
      key: '2',
      patient: '李四',
      doctor: '王医生',
      topic: '药物治疗',
      date: '2024-01-14',
      status: 'active'
    },
    {
      key: '3',
      patient: '王五',
      doctor: '赵医生',
      topic: '康复指导',
      date: '2024-01-13',
      status: 'archived'
    }
  ];

  const recordColumns = [
    {
      title: '患者',
      dataIndex: 'patient',
      key: 'patient',
    },
    {
      title: '医生',
      dataIndex: 'doctor',
      key: 'doctor',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const colors = {
          '诊断': 'blue',
          '治疗': 'green',
          '随访': 'orange'
        };
        return <Tag color={colors[type as keyof typeof colors]}>{type}</Tag>;
      }
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors = {
          'active': 'green',
          'archived': 'gray'
        };
        return <Tag color={colors[status as keyof typeof colors]}>{status}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} size="small">
            查看
          </Button>
        </Space>
      ),
    },
  ];

  const conversationColumns = [
    {
      title: '患者',
      dataIndex: 'patient',
      key: 'patient',
    },
    {
      title: '医生',
      dataIndex: 'doctor',
      key: 'doctor',
    },
    {
      title: '话题',
      dataIndex: 'topic',
      key: 'topic',
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors = {
          'active': 'green',
          'archived': 'gray'
        };
        return <Tag color={colors[status as keyof typeof colors]}>{status}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} size="small">
            查看
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <DashboardContainer>
      <div className="dashboard-header">
        <h1>仪表盘</h1>
        <p>欢迎使用医学AI问答系统，这里是您的医疗工作台</p>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {stats.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card className="stat-card">
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={stat.icon}
                valueStyle={{ color: stat.color }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        {/* 月度趋势图 */}
        <Col xs={24} lg={16}>
          <Card title="月度趋势" className="chart-card">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="records" stroke="#1890ff" strokeWidth={2} name="病历记录" />
                <Line type="monotone" dataKey="conversations" stroke="#52c41a" strokeWidth={2} name="AI对话" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* 快速操作 */}
        <Col xs={24} lg={8}>
          <Card title="快速操作" className="chart-card">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button
                type="primary"
                icon={<MessageOutlined />}
                block
                onClick={() => navigate('/chat')}
              >
                开始AI问答
              </Button>
              <Button
                icon={<FileTextOutlined />}
                block
                onClick={() => navigate('/medical-records')}
              >
                查看病历记录
              </Button>
              <Button
                icon={<TeamOutlined />}
                block
                onClick={() => navigate('/patients')}
              >
                患者管理
              </Button>
              <Button
                icon={<PlusOutlined />}
                block
                onClick={() => navigate('/medical-records?action=create')}
              >
                新建病历
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* 最近病历 */}
        <Col xs={24} lg={12}>
          <Card
            title="最近病历记录"
            extra={<Button type="link" onClick={() => navigate('/medical-records')}>查看全部</Button>}
          >
            <Table
              columns={recordColumns}
              dataSource={recentRecords}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>

        {/* 最近对话 */}
        <Col xs={24} lg={12}>
          <Card
            title="最近AI对话"
            extra={<Button type="link" onClick={() => navigate('/chat')}>查看全部</Button>}
          >
            <Table
              columns={conversationColumns}
              dataSource={recentConversations}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </DashboardContainer>
  );
};

export default DashboardPage;
