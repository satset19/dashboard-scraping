import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Space, Tag, Input, Modal, message } from 'antd';
import {
  PlusOutlined,
  ReloadOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
} from '@ant-design/icons';
import { history } from 'umi';
import { jobsAPI } from '@/services/api';
import dayjs from 'dayjs';

interface Job {
  _id: string;
  name: string;
  url: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  createdAt: string;
  resultCount: number;
  scheduledAt?: string;
}

const JobsPage: React.FC = () => {
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [searchText, setSearchText] = useState('');
  const [jobsData, setJobsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [rerunLoading, setRerunLoading] = useState(false);

  const loadJobs = async () => {
    setIsLoading(true);
    try {
      const data = await jobsAPI.getJobs({
        page: pagination.current,
        limit: pagination.pageSize,
      });
      setJobsData(data);
    } catch (error) {
      console.error('Failed to load jobs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [pagination.current, pagination.pageSize]);

  const handleDelete = async (job: Job) => {
    setDeleteLoading(true);
    try {
      await jobsAPI.deleteJob(job._id);
      message.success('Delete successful');
      loadJobs();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCancel = async (job: Job) => {
    setCancelLoading(true);
    try {
      await jobsAPI.cancelJob(job._id);
      message.success('Cancel successful');
      loadJobs();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Cancel failed');
    } finally {
      setCancelLoading(false);
    }
  };

  const handleRerun = async (job: Job) => {
    setRerunLoading(true);
    try {
      await jobsAPI.rerunJob(job._id);
      message.success('Rerun successful');
      loadJobs();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Rerun failed');
    } finally {
      setRerunLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'default',
      running: 'processing',
      completed: 'success',
      failed: 'error',
      cancelled: 'warning',
    };
    return colors[status as keyof typeof colors] || 'default';
  };

  const getStatusText = (status: string) => {
    const texts = {
      pending: 'Pending',
      running: 'Running',
      completed: 'Completed',
      failed: 'Failed',
      cancelled: 'Cancelled',
    };
    return texts[status as keyof typeof texts] || status;
  };

  const confirmDelete = (job: Job) => {
    Modal.confirm({
      title: 'Confirm Delete',
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete job "${job.name}"? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => handleDelete(job),
    });
  };

  const columns = [
    {
      title: 'Job Name',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      filteredValue: searchText ? [searchText] : null,
      onFilter: (value: string, record: Job) =>
        record.name.toLowerCase().includes(value.toLowerCase()),
    },
    {
      title: 'Target Website',
      dataIndex: 'url',
      key: 'url',
      ellipsis: true,
      render: (url: string) => (
        <a href={url} target="_blank" rel="noopener noreferrer">
          {url}
        </a>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: 'Results Count',
      dataIndex: 'resultCount',
      key: 'resultCount',
      render: (count: number) => count || 0,
    },
    {
      title: 'Created Time',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: 'Actions',
      key: 'action',
      render: (_, record: Job) => {
        const actions = [
          <Button
            key="view"
            type="link"
            size="small"
            onClick={() => history.push(`/jobs/${record._id}`)}
          >
            View Details
          </Button>,
        ];

        if (record.status === 'running') {
          actions.push(
            <Button
              key="cancel"
              type="link"
              size="small"
              icon={<PauseCircleOutlined />}
              onClick={() => handleCancel(record)}
              loading={cancelLoading}
            >
              Cancel
            </Button>
          );
        } else if (record.status === 'failed' || record.status === 'cancelled') {
          actions.push(
            <Button
              key="rerun"
              type="link"
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={() => handleRerun(record)}
              loading={rerunLoading}
            >
              Rerun
            </Button>
          );
        }

        if (record.status !== 'running') {
          actions.push(
            <Button
              key="delete"
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => confirmDelete(record)}
              loading={deleteLoading}
            >
              Delete
            </Button>
          );
        }

        return <Space size="small">{actions}</Space>;
      },
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title="Scraping Jobs Management"
        extra={
          <Space>
            <Input.Search
              placeholder="Search job name"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 250 }}
              allowClear
            />
            <Button
              icon={<ReloadOutlined />}
              onClick={() => loadJobs()}
            >
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => history.push('/jobs/create')}
            >
              Create Job
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={jobsData?.jobs || []}
          rowKey="_id"
          loading={isLoading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: jobsData?.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `Items ${range[0]}-${range[1]} of ${total}`,
            onChange: (page, pageSize) => {
              setPagination({ current: page, pageSize });
            },
          }}
        />
      </Card>
    </div>
  );
};

export default JobsPage;