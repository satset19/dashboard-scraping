import React, { useState, useEffect } from 'react';
import { useParams, history } from 'umi';
import { Card, Table, Button, Tag, Space, Descriptions, Progress, Tabs, message } from 'antd';
import { ArrowLeftOutlined, DownloadOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsAPI } from '@/services/api';
import dayjs from 'dayjs';

const { TabPane } = Tabs;

interface JobDetail {
  _id: string;
  name: string;
  url: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  selectors: Array<{
    name: string;
    selector: string;
    type: string;
  }>;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  resultCount: number;
  errorMessage?: string;
  retryCount: number;
  maxRetries: number;
}

interface ScrapingResult {
  _id: string;
  data: Record<string, any>;
  url: string;
  pageTitle?: string;
  scrapedAt: string;
}

const JobDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });
  const queryClient = useQueryClient();

  const {
    data: job,
    isLoading: jobLoading,
    refetch: refetchJob,
  } = useQuery({
    queryKey: ['job', id],
    queryFn: () => jobsAPI.getJob(id!),
    enabled: !!id,
  });

  const {
    data: resultsData,
    isLoading: resultsLoading,
    refetch: refetchResults,
  } = useQuery({
    queryKey: ['jobResults', id, pagination.current, pagination.pageSize],
    queryFn: () => jobsAPI.getJobResults(id!, {
      page: pagination.current,
      limit: pagination.pageSize,
    }),
    enabled: !!id,
  });

  const cancelMutation = useMutation({
    mutationFn: jobsAPI.cancelJob,
    onSuccess: () => {
      message.success('Job cancelled successfully');
      refetchJob();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to cancel job');
    },
  });

  const rerunMutation = useMutation({
    mutationFn: jobsAPI.rerunJob,
    onSuccess: () => {
      message.success('Job rerun successfully');
      refetchJob();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to rerun job');
    },
  });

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

  const getProgress = (job: JobDetail) => {
    if (job.status === 'completed') return 100;
    if (job.status === 'pending') return 0;
    if (job.status === 'running') {
      return 50;
    }
    return 0;
  };

  const handleExport = (format: 'csv' | 'json') => {
    if (!resultsData?.results.length) {
      message.warning('No data available to export');
      return;
    }

    const data = resultsData.results.map(result => ({
      ...result.data,
      url: result.url,
      pageTitle: result.pageTitle,
      scrapedAt: result.scrapedAt,
    }));

    let content = '';
    let filename = '';
    let mimeType = '';

    if (format === 'csv') {
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map(row =>
          headers.map(header => {
            const value = row[header];
            return typeof value === 'string' && value.includes(',')
              ? `"${value}"`
              : value;
          }).join(',')
        )
      ].join('\n');

      content = csvContent;
      filename = `${job?.name}_${dayjs().format('YYYY-MM-DD')}.csv`;
      mimeType = 'text/csv';
    } else {
      content = JSON.stringify(data, null, 2);
      filename = `${job?.name}_${dayjs().format('YYYY-MM-DD')}.json`;
      mimeType = 'application/json';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    message.success(`${format.toUpperCase()} file exported successfully`);
  };

  const columns = Object.keys(resultsData?.results[0]?.data || {}).map(key => ({
    title: key,
    dataIndex: ['data', key],
    key,
    ellipsis: true,
  }));

  if (jobLoading) {
    return <div style={{ padding: '24px' }}>Loading...</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title={
          <Space>
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={() => history.push('/jobs')}
            >
              Back
            </Button>
            Job Details: {job?.job?.name}
          </Space>
        }
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                refetchJob();
                refetchResults();
              }}
            >
              Refresh
            </Button>
            {job?.job?.status === 'running' && (
              <Button
                danger
                onClick={() => cancelMutation.mutate(job!.job._id)}
                loading={cancelMutation.isLoading}
              >
                Cancel Job
              </Button>
            )}
            {(job?.job?.status === 'failed' || job?.job?.status === 'cancelled') && (
              <Button
                type="primary"
                onClick={() => rerunMutation.mutate(job!.job._id)}
                loading={rerunMutation.isLoading}
              >
                Rerun Job
              </Button>
            )}
          </Space>
        }
      >
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Job Name">{job?.job?.name}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={getStatusColor(job?.job?.status)}>
              {getStatusText(job?.job?.status)}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Target URL" span={2}>
            <a href={job?.job?.url} target="_blank" rel="noopener noreferrer">
              {job?.job?.url}
            </a>
          </Descriptions.Item>
          <Descriptions.Item label="Created At">
            {dayjs(job?.job?.createdAt).format('YYYY-MM-DD HH:mm:ss')}
          </Descriptions.Item>
          <Descriptions.Item label="Started At">
            {job?.job?.startedAt
              ? dayjs(job?.job.startedAt).format('YYYY-MM-DD HH:mm:ss')
              : '-'
            }
          </Descriptions.Item>
          <Descriptions.Item label="Completed At">
            {job?.job?.completedAt
              ? dayjs(job?.job.completedAt).format('YYYY-MM-DD HH:mm:ss')
              : '-'
            }
          </Descriptions.Item>
          <Descriptions.Item label="Result Count">{job?.job?.resultCount || 0}</Descriptions.Item>
          <Descriptions.Item label="Retry Count">
            {job?.job?.retryCount} / {job?.job?.maxRetries}
          </Descriptions.Item>
          {job?.job?.errorMessage && (
            <Descriptions.Item label="Error Message" span={2}>
              <span style={{ color: 'red' }}>{job?.job?.errorMessage}</span>
            </Descriptions.Item>
          )}
        </Descriptions>

        {job?.job?.status === 'running' && (
          <div style={{ marginTop: 16 }}>
            <Progress percent={getProgress(job?.job)} status="active" />
          </div>
        )}

        <Tabs defaultActiveKey="selectors" style={{ marginTop: 24 }}>
          <TabPane tab="Selector Configuration" key="selectors">
            <Table
              columns={[
                {
                  title: 'Field Name',
                  dataIndex: 'name',
                  key: 'name',
                },
                {
                  title: 'CSS Selector',
                  dataIndex: 'selector',
                  key: 'selector',
                },
                {
                  title: 'Extraction Type',
                  dataIndex: 'type',
                  key: 'type',
                  render: (type: string) => {
                    const types = {
                      text: 'Text Content',
                      href: 'Link URL',
                      src: 'Image URL',
                      data: 'Attribute Value',
                    };
                    return types[type as keyof typeof types] || type;
                  },
                },
              ]}
              dataSource={job?.job?.selectors || []}
              rowKey="name"
              pagination={false}
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                Scraping Results
                {resultsData?.results && (
                  <Tag style={{ marginLeft: 8 }}>
                    {resultsData.results.length} items
                  </Tag>
                )}
              </span>
            }
            key="results"
          >
            <Space style={{ marginBottom: 16 }}>
              <Button
                icon={<DownloadOutlined />}
                onClick={() => handleExport('csv')}
                disabled={!resultsData?.results.length}
              >
                Export CSV
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={() => handleExport('json')}
                disabled={!resultsData?.results.length}
              >
                Export JSON
              </Button>
            </Space>

            <Table
              columns={columns}
              dataSource={resultsData?.results || []}
              rowKey="_id"
              loading={resultsLoading}
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: resultsData?.total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `Items ${range[0]}-${range[1]} of ${total}`,
                onChange: (page, pageSize) => {
                  setPagination({ current: page, pageSize });
                },
              }}
            />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default JobDetailPage;