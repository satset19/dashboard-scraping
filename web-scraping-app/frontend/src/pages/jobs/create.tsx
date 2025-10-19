import React, { useState } from 'react';
import { Card, Form, Input, Button, Select, InputNumber, Switch, message, Space, Divider } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { history } from 'umi';
import { jobsAPI } from '@/services/api';

const { TextArea } = Input;
const { Option } = Select;

interface SelectorField {
  name: string;
  selector: string;
  attribute?: string;
  type: 'text' | 'href' | 'src' | 'data';
}

const CreateJobPage: React.FC = () => {
  const [form] = Form.useForm();
  const [selectors, setSelectors] = useState<SelectorField[]>([
    { name: 'title', selector: 'h1', type: 'text' },
    { name: 'content', selector: 'p', type: 'text' },
  ]);
  const [handlePagination, setHandlePagination] = useState(false);
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const jobData = {
        ...values,
        selectors,
        handlePagination,
      };
      await jobsAPI.createJob(jobData);
      message.success('Job created successfully!');
      history.push('/jobs');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  const addSelector = () => {
    setSelectors([
      ...selectors,
      { name: '', selector: '', type: 'text' },
    ]);
  };

  const removeSelector = (index: number) => {
    const newSelectors = selectors.filter((_, i) => i !== index);
    setSelectors(newSelectors);
  };

  const updateSelector = (index: number, field: keyof SelectorField, value: any) => {
    const newSelectors = [...selectors];
    newSelectors[index] = { ...newSelectors[index], [field]: value };
    setSelectors(newSelectors);
  };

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
            Create Scraping Job
          </Space>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            schedule: 'once',
            maxRetries: 1,
            maxPages: 100,
            pageLoadTimeout: 5000,
            jobTimeout: 30000,
          }}
        >
          <Form.Item
            name="name"
            label="Job Name"
            rules={[{ required: true, message: 'Please enter job name' }]}
          >
            <Input placeholder="Enter job name" />
          </Form.Item>

          <Form.Item
            name="url"
            label="Target URL"
            rules={[
              { required: true, message: 'Please enter target URL' },
              { type: 'url', message: 'Please enter a valid URL' },
            ]}
          >
            <Input placeholder="https://example.com" />
          </Form.Item>

          <Divider>Selector Configuration</Divider>

          <div style={{ marginBottom: 16 }}>
            <Button
              type="dashed"
              onClick={addSelector}
              icon={<PlusOutlined />}
              block
            >
              Add Selector
            </Button>
          </div>

          {selectors.map((selector, index) => (
            <Card
              key={index}
              size="small"
              style={{ marginBottom: 16 }}
              title={`Selector ${index + 1}`}
              extra={
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => removeSelector(index)}
                />
              }
            >
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                <Input
                  placeholder="Field name"
                  value={selector.name}
                  onChange={(e) => updateSelector(index, 'name', e.target.value)}
                />
                <Input
                  placeholder="CSS selector (e.g: .title, #content, h1)"
                  value={selector.selector}
                  onChange={(e) => updateSelector(index, 'selector', e.target.value)}
                />
                <Select
                  placeholder="Extraction type"
                  value={selector.type}
                  onChange={(value) => updateSelector(index, 'type', value)}
                >
                  <Option value="text">Text Content</Option>
                  <Option value="href">Link URL</Option>
                  <Option value="src">Image URL</Option>
                  <Option value="data">Attribute Value</Option>
                </Select>
                {selector.type === 'data' && (
                  <Input
                    placeholder="Attribute name (e.g: href, src, data-id)"
                    value={selector.attribute}
                    onChange={(e) => updateSelector(index, 'attribute', e.target.value)}
                  />
                )}
              </Space>
            </Card>
          ))}

          <Divider>Advanced Settings</Divider>

          <Form.Item name="schedule" label="Execution Schedule">
            <Select>
              <Option value="once">Run Immediately</Option>
              <Option value="hourly">Hourly</Option>
              <Option value="daily">Daily</Option>
              <Option value="weekly">Weekly</Option>
              <Option value="monthly">Monthly</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Pagination Settings">
            <Switch
              checked={handlePagination}
              onChange={setHandlePagination}
            />
            {handlePagination && (
              <Input
                style={{ marginTop: 8 }}
                placeholder="Pagination button selector (e.g: .next, .pagination a:last-child)"
                onChange={(e) => {
                  form.setFieldsValue({ paginationSelector: e.target.value });
                }}
              />
            )}
          </Form.Item>

          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <Form.Item name="maxRetries" label="Max Retries">
              <InputNumber min={0} max={10} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="maxPages" label="Max Pages">
              <InputNumber min={1} max={1000} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="pageLoadTimeout" label="Page Load Timeout (ms)">
              <InputNumber min={1000} max={60000} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="jobTimeout" label="Job Timeout (ms)">
              <InputNumber min={5000} max={300000} style={{ width: '100%' }} />
            </Form.Item>
          </Space>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Create Job
              </Button>
              <Button onClick={() => history.push('/jobs')}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default CreateJobPage;