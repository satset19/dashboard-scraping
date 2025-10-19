import React from 'react';
import { ConfigProvider } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';

dayjs.locale('zh-cn');

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function rootContainer(container: React.ReactElement) {
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    React.createElement(
      ConfigProvider,
      {
        theme: {
          token: {
            colorPrimary: '#1890ff',
          },
        }
      },
      container
    )
  );
}