import React, { useState } from 'react';
import { Card, Table, Button, Space, Tag, Input, Avatar, Modal, Form, message } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  MessageOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const { Search } = Input;

const PageContainer = styled.div`
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    
    h1 {
      margin: 0;
      color: #1890ff;
    }
  }
  
  .filters {
    display: flex;
    gap: 16px;
    margin-bottom: 24px;
    flex-wrap: wrap;
  }
`;

const PatientsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  // 模拟数据
  const mockData = [
    {
      key: '1',
      id: 'P001',
      name: '张三',
      age: 45,
      gender: '男',
      phone: '13800138001',
      lastVisit: '2024-01-15',
      status: 'active',
      records: 5,
      conversations: 3
    },
    {
      key: '2',
      id: 'P002',
      name: '李四',
      age: 32,
      gender: '女',
      phone: '13800138002',
      lastVisit: '2024-01-14',
      status: 'active',
      records: 3,
      conversations: 2
    },
    {
      key: '3',
      id: 'P003',
      name: '王五',
      age: 58,
      gender: '男',
      phone: '13800138003',
      lastVisit: '2024-01-10',
      status: 'inactive',
      records: 8,
      conversations: 5
    }
  ];

  const columns = [
    {
      title: '患者信息',
      key: 'patient',
      render: (_, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar size={40} icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 'bold' }}>{record.name}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              {record.gender} | {record.age}岁
            </div>
          </div>
        </div>
      ),
    },
    {
      title: '联系方式',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '最后就诊',
      dataIndex: 'lastVisit',
      key: 'lastVisit',
    },
    {
      title: '病历数',
      dataIndex: 'records',
      key: 'records',
      render: (count: number) => <Tag color="blue">{count}</Tag>
    },
    {
      title: '对话数',
      dataIndex: 'conversations',
      key: 'conversations',
      render: (count: number) => <Tag color="green">{count}</Tag>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors = {
          'active': 'green',
          'inactive': 'gray'
        };
        return <Tag color={colors[status as keyof typeof colors]}>{status}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record: any) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewPatient(record)}
            size="small"
          >
            查看
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditPatient(record)}
            size="small"
          >
            编辑
          </Button>
          <Button
            type="link"
            icon={<MessageOutlined />}
            onClick={() => handleStartChat(record)}
            size="small"
          >
            对话
          </Button>
        </Space>
      ),
    },
  ];

  const handleViewPatient = (patient: any) => {
    setSelectedPatient(patient);
    setDetailModalVisible(true);
  };

  const handleEditPatient = (patient: any) => {
    // 跳转到编辑页面
    navigate(`/patients/edit/${patient.id}`);
  };

  const handleStartChat = (patient: any) => {
    // 跳转到聊天页面
    navigate(`/chat?patientId=${patient.id}`);
  };

  const handleCreatePatient = () => {
    navigate('/patients/create');
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    // 这里应该调用搜索API
  };

  return (
    <PageContainer>
      <div className="page-header">
        <h1>患者管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreatePatient}
        >
          添加患者
        </Button>
      </div>

      <div className="filters">
        <Search
          placeholder="搜索患者..."
          allowClear
          style={{ width: 300 }}
          onSearch={handleSearch}
        />
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={mockData}
          pagination={{
            total: mockData.length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条/共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title="患者详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={600}
      >
        {selectedPatient && (
          <div>
            <p><strong>患者ID:</strong> {selectedPatient.id}</p>
            <p><strong>姓名:</strong> {selectedPatient.name}</p>
            <p><strong>年龄:</strong> {selectedPatient.age}岁</p>
            <p><strong>性别:</strong> {selectedPatient.gender}</p>
            <p><strong>电话:</strong> {selectedPatient.phone}</p>
            <p><strong>最后就诊:</strong> {selectedPatient.lastVisit}</p>
            <p><strong>病历数:</strong> {selectedPatient.records}</p>
            <p><strong>对话数:</strong> {selectedPatient.conversations}</p>
            <p><strong>状态:</strong> {selectedPatient.status}</p>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default PatientsPage;
