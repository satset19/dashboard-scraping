import {
  BugOutlined,
  ControlOutlined,
  DashboardOutlined,
  LogoutOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Avatar, Dropdown, Layout, Menu, Space } from "antd";
import React, { useEffect, useState } from "react";
import { history, useOutlet } from "umi";

const { Header, Sider, Content } = Layout;

const BasicLayoutWrapper: React.FC = () => {
  const outlet = useOutlet();
  const [initialState, setInitialState] = useState({
    name: "",
    avatar: "",
    role: "",
    userid: "",
  });

  useEffect(() => {
    // Initialize user state from localStorage if token exists
    const token = localStorage.getItem("token");
    if (token) {
      // setInitialState({
      //   name: "User",
      //   avatar: "",
      //   role: "user",
      //   userid: "1",
      // });

      console.log("Token found, user is logged in", token);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setInitialState({
      name: "",
      avatar: "",
      role: "",
      userid: "",
    });
    history.push("/login");
  };

  const menuItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profile",
      onClick: () => history.push("/settings"),
    },
    {
      type: "divider" as const,
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: handleLogout,
    },
  ];

  const menuData = [
    {
      key: "/dashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "/jobs",
      icon: <BugOutlined />,
      label: "Scraping Jobs",
      children: [
        {
          key: "/jobs",
          label: "Job List",
        },
        {
          key: "/jobs/create",
          label: "Create Job",
        },
      ],
    },
    {
      key: "/settings",
      icon: <SettingOutlined />,
      label: "Settings",
    },
    ...(initialState?.role === "admin"
      ? [
          {
            key: "/admin",
            icon: <ControlOutlined />,
            label: "System Admin",
          },
        ]
      : []),
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider>
        <div
          style={{
            height: 64,
            margin: 16,
            color: "white",
            textAlign: "center",
            fontSize: 16,
            fontWeight: "bold",
          }}
        >
          Web Scraping Platform
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuData}
          onClick={({ key }) => history.push(key)}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: "#fff",
            padding: "0 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div />
          <Dropdown menu={{ items: menuItems }} placement="bottomRight">
            <Space style={{ cursor: "pointer" }}>
              <Avatar
                size="small"
                icon={<UserOutlined />}
                src={initialState?.avatar}
              />
              <span>{initialState?.name || "User"}</span>
            </Space>
          </Dropdown>
        </Header>
        <Content
          style={{ margin: "24px 16px", padding: 24, background: "#fff" }}
        >
          {outlet}
        </Content>
      </Layout>
    </Layout>
  );
};

export default BasicLayoutWrapper;
