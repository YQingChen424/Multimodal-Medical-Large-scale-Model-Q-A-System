import React, { useState } from 'react';
import { Card, Table, Button, Space, Tag, Input, Select, DatePicker, Modal, Form, message } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  FilterOutlined
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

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

const MedicalRecordsPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState('');
  const [filters, setFilters] = useState({
    recordType: undefined,
    status: undefined,
    dateRange: undefined
  });
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  // 模拟数据
  const mockData = [
    {
      key: '1',
      id: 'MR001',
      patient: '张三',
      doctor: '李医生',
      recordType: '诊断',
      title: '胸痛诊断',
      date: '2024-01-15',
      status: 'active',
      diagnosis: '急性心肌梗死',
      confidence: 0.85
    },
    {
      key: '2',
      id: 'MR002',
      patient: '李四',
      doctor: '王医生',
      recordType: '治疗',
      title: '糖尿病管理',
      date: '2024-01-14',
      status: 'active',
      diagnosis: '2型糖尿病',
      confidence: 0.92
    },
    {
      key: '3',
      id: 'MR003',
      patient: '王五',
      doctor: '赵医生',
      recordType: '随访',
      title: '术后复查',
      date: '2024-01-13',
      status: 'archived',
      diagnosis: '胆囊切除术后',
      confidence: 0.78
    }
  ];

  const columns = [
    {
      title: '病历ID',
      dataIndex: 'id',
      key: 'id',
      width: 100,
    },
    {
      title: '患者',
      dataIndex: 'patient',
      key: 'patient',
      width: 100,
    },
    {
      title: '医生',
      dataIndex: 'doctor',
      key: 'doctor',
      width: 100,
    },
    {
      title: '类型',
      dataIndex: 'recordType',
      key: 'recordType',
      width: 80,
      render: (type: string) => {
        const colors = {
          '诊断': 'blue',
          '治疗': 'green',
          '随访': 'orange',
          '咨询': 'purple'
        };
        return <Tag color={colors[type as keyof typeof colors]}>{type}</Tag>;
      }
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: '诊断',
      dataIndex: 'diagnosis',
      key: 'diagnosis',
      ellipsis: true,
    },
    {
      title: '置信度',
      dataIndex: 'confidence',
      key: 'confidence',
      width: 100,
      render: (confidence: number) => (
        <Tag color={confidence > 0.8 ? 'green' : confidence > 0.6 ? 'orange' : 'red'}>
          {Math.round(confidence * 100)}%
        </Tag>
      )
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: string) => {
        const colors = {
          'active': 'green',
          'archived': 'gray',
          'deleted': 'red'
        };
        return <Tag color={colors[status as keyof typeof colors]}>{status}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record: any) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewRecord(record)}
            size="small"
          >
            查看
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditRecord(record)}
            size="small"
          >
            编辑
          </Button>
          <Button
            type="link"
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteRecord(record)}
            size="small"
            danger
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const handleViewRecord = (record: any) => {
    setSelectedRecord(record);
    setDetailModalVisible(true);
  };

  const handleEditRecord = (record: any) => {
    // 跳转到编辑页面
    navigate(`/medical-records/edit/${record.id}`);
  };

  const handleDeleteRecord = (record: any) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这条病历记录吗？',
      onOk: () => {
        message.success('删除成功');
        // 这里应该调用删除API
      },
    });
  };

  const handleCreateRecord = () => {
    navigate('/medical-records/create');
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    // 这里应该调用搜索API
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    // 这里应该调用过滤API
  };

  return (
    <PageContainer>
      <div className="page-header">
        <h1>病历管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreateRecord}
        >
          新建病历
        </Button>
      </div>

      <div className="filters">
        <Search
          placeholder="搜索病历..."
          allowClear
          style={{ width: 300 }}
          onSearch={handleSearch}
        />
        <Select
          placeholder="病历类型"
          style={{ width: 120 }}
          allowClear
          value={filters.recordType}
          onChange={(value) => handleFilterChange('recordType', value)}
        >
          <Option value="诊断">诊断</Option>
          <Option value="治疗">治疗</Option>
          <Option value="随访">随访</Option>
          <Option value="咨询">咨询</Option>
        </Select>
        <Select
          placeholder="状态"
          style={{ width: 120 }}
          allowClear
          value={filters.status}
          onChange={(value) => handleFilterChange('status', value)}
        >
          <Option value="active">活跃</Option>
          <Option value="archived">已归档</Option>
          <Option value="deleted">已删除</Option>
        </Select>
        <RangePicker
          placeholder={['开始日期', '结束日期']}
          onChange={(dates) => handleFilterChange('dateRange', dates)}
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
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title="病历详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedRecord && (
          <div>
            <p><strong>病历ID:</strong> {selectedRecord.id}</p>
            <p><strong>患者:</strong> {selectedRecord.patient}</p>
            <p><strong>医生:</strong> {selectedRecord.doctor}</p>
            <p><strong>类型:</strong> {selectedRecord.recordType}</p>
            <p><strong>标题:</strong> {selectedRecord.title}</p>
            <p><strong>诊断:</strong> {selectedRecord.diagnosis}</p>
            <p><strong>置信度:</strong> {Math.round(selectedRecord.confidence * 100)}%</p>
            <p><strong>日期:</strong> {selectedRecord.date}</p>
            <p><strong>状态:</strong> {selectedRecord.status}</p>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default MedicalRecordsPage;
