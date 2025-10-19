import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Tag } from 'antd';

const SettingsPage: React.FC = () => {
  const [initialState, setInitialState] = useState({
    name: '',
    role: '',
    jobQuota: 10,
    jobCount: 0,
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setInitialState({
        name: 'User',
        role: 'user',
        jobQuota: 10,
        jobCount: 0,
      });
    }
  }, []);

  const getRoleText = (role?: string) => {
    const roles = {
      admin: 'Administrator',
      user: 'User',
      viewer: 'Viewer',
    };
    return roles[role as keyof typeof roles] || 'Unknown';
  };

  const getRoleColor = (role?: string) => {
    const colors = {
      admin: 'red',
      user: 'blue',
      viewer: 'green',
    };
    return colors[role as keyof typeof colors] || 'default';
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card title="Personal Information">
        <Descriptions bordered column={1}>
          <Descriptions.Item label="Username">
            {initialState?.name || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="User Role">
            <Tag color={getRoleColor(initialState?.role)}>
              {getRoleText(initialState?.role)}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Job Quota">
            {initialState?.jobQuota || 0}
          </Descriptions.Item>
          <Descriptions.Item label="Created Jobs">
            {initialState?.jobCount || 0}
          </Descriptions.Item>
          <Descriptions.Item label="Remaining Quota">
            {((initialState?.jobQuota || 0) - (initialState?.jobCount || 0))}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="System Settings" style={{ marginTop: '24px' }}>
        <p>Settings features are under development...</p>
      </Card>
    </div>
  );
};

export default SettingsPage;