import React from 'react';
import { Card, Row, Col, Statistic, Table, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import {
  UserOutlined,
  BugOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

interface SystemStats {
  totalUsers: number;
  totalJobs: number;
  runningJobs: number;
  completedJobs: number;
  failedJobs: number;
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  jobCount: number;
  jobQuota: number;
  lastLoginAt?: string;
  createdAt: string;
}

const AdminPage: React.FC = () => {
  const { data: stats } = useQuery<SystemStats>({
    queryKey: ['adminStats'],
    queryFn: async () => {
      // 模拟数据，实际应该调用管理员API
      return {
        totalUsers: 100,
        totalJobs: 500,
        runningJobs: 5,
        completedJobs: 450,
        failedJobs: 45,
      };
    },
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      // 模拟数据，实际应该调用管理员API
      return [
        {
          _id: '1',
          name: '张三',
          email: 'zhangsan@example.com',
          role: 'user',
          isActive: true,
          jobCount: 10,
          jobQuota: 50,
          lastLoginAt: dayjs().subtract(1, 'hour').toISOString(),
          createdAt: dayjs().subtract(30, 'day').toISOString(),
        },
        {
          _id: '2',
          name: '李四',
          email: 'lisi@example.com',
          role: 'admin',
          isActive: true,
          jobCount: 25,
          jobQuota: 100,
          lastLoginAt: dayjs().subtract(2, 'hour').toISOString(),
          createdAt: dayjs().subtract(60, 'day').toISOString(),
        },
      ];
    },
  });

  const getRoleColor = (role: string) => {
    const colors = {
      admin: 'red',
      user: 'blue',
      viewer: 'green',
    };
    return colors[role as keyof typeof colors] || 'default';
  };

  const getRoleText = (role: string) => {
    const texts = {
      admin: 'Administrator',
      user: 'User',
      viewer: 'Viewer',
    };
    return texts[role as keyof typeof texts] || role;
  };

  const userColumns = [
    {
      title: 'Username',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={getRoleColor(role)}>
          {getRoleText(role)}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Active' : 'Disabled'}
        </Tag>
      ),
    },
    {
      title: 'Job Count',
      dataIndex: 'jobCount',
      key: 'jobCount',
    },
    {
      title: 'Job Quota',
      dataIndex: 'jobQuota',
      key: 'jobQuota',
    },
    {
      title: 'Last Login',
      dataIndex: 'lastLoginAt',
      key: 'lastLoginAt',
      render: (time?: string) =>
        time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Users"
              value={stats?.totalUsers || 0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Jobs"
              value={stats?.totalJobs || 0}
              prefix={<BugOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Running"
              value={stats?.runningJobs || 0}
              prefix={<BugOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Completed"
              value={stats?.completedJobs || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="User Management">
        <Table
          columns={userColumns}
          dataSource={users || []}
          rowKey="_id"
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `Items ${range[0]}-${range[1]} of ${total}`,
          }}
        />
      </Card>
    </div>
  );
};

export default AdminPage;