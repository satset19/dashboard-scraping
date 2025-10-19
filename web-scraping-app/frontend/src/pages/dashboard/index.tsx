import { jobsAPI } from "@/services/api";
import {
  BugOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Button, Card, Col, Row, Space, Statistic, Table, Tag } from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { history } from "umi";

interface Job {
  _id: string;
  name: string;
  url: string;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  createdAt: string;
  resultCount: number;
  scheduledAt?: string;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [jobsData, setJobsData] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(false);

  const loadStats = async () => {
    setStatsLoading(true);
    try {
      const data = await jobsAPI.getJobsStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to load stats:", error);
    } finally {
      setStatsLoading(false);
    }
  };

  const loadJobs = async () => {
    setJobsLoading(true);
    try {
      const data = await jobsAPI.getJobs({ page: 1, limit: 5 });
      setJobsData(data);
    } catch (error) {
      console.error("Failed to load jobs:", error);
    } finally {
      setJobsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
    loadJobs();
  }, []);

  const getStatusColor = (status: string) => {
    const colors = {
      pending: "default",
      running: "processing",
      completed: "success",
      failed: "error",
      cancelled: "warning",
    };
    return colors[status as keyof typeof colors] || "default";
  };

  const getStatusText = (status: string) => {
    const texts = {
      pending: "Pending",
      running: "Running",
      completed: "Completed",
      failed: "Failed",
      cancelled: "Cancelled",
    };
    return texts[status as keyof typeof texts] || status;
  };

  const columns = [
    {
      title: "Job Name",
      dataIndex: "name",
      key: "name",
      ellipsis: true,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
    },
    {
      title: "Results Count",
      dataIndex: "resultCount",
      key: "resultCount",
      render: (count: number) => count || 0,
    },
    {
      title: "Created Time",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (time: string) => dayjs(time).format("YYYY-MM-DD HH:mm"),
    },
    {
      title: "Actions",
      key: "action",
      render: (_, record: Job) => (
        <Button
          type="link"
          size="small"
          onClick={() => history.push(`/jobs/${record._id}`)}
        >
          View Details
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: "24px" }}>
      <Row gutter={[16, 16]} style={{ marginBottom: "24px" }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Jobs"
              value={stats?.total || 0}
              prefix={<BugOutlined />}
              loading={statsLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Running"
              value={stats?.running || 0}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: "#1890ff" }}
              loading={statsLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Completed"
              value={stats?.completed || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#52c41a" }}
              loading={statsLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Failed"
              value={stats?.failed || 0}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: "#f5222d" }}
              loading={statsLoading}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="Recent Jobs"
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                loadStats();
                loadJobs();
              }}
            >
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => history.push("/jobs/create")}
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
          loading={jobsLoading}
          pagination={false}
        />
      </Card>
    </div>
  );
};

export default Dashboard;
