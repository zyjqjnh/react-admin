import {
  DashboardOutlined,
  KeyOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ProfileOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Avatar, Button, Layout, Menu, Space, Spin, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../api/resources';
import type { Menu as AppMenu, User } from '../api/types';
import { AccessDeniedPage } from '../pages/AccessDeniedPage';

const { Header, Sider, Content } = Layout;

type Profile = Pick<User, 'username' | 'nickname' | 'avatar'>;

const iconMap = {
  DashboardOutlined: <DashboardOutlined />,
  TeamOutlined: <TeamOutlined />,
  SafetyCertificateOutlined: <SafetyCertificateOutlined />,
  ProfileOutlined: <ProfileOutlined />,
  KeyOutlined: <KeyOutlined />,
};

const fallbackMenus: AppMenu[] = [
  { id: 1, title: '工作台', path: '/dashboard', icon: 'DashboardOutlined', parentId: null, order: 1, status: 'active' },
];

const fallbackProfile: Profile = { nickname: '管理员', username: 'admin', avatar: null };

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [menus, setMenus] = useState<AppMenu[]>(() => readJson('menus', fallbackMenus));
  const [profile, setProfile] = useState<Profile>(() => readJson('profile', fallbackProfile));
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [accessReady, setAccessReady] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setAccessReady(false);
    void authApi.profile().then(({ user, menus: profileMenus }) => {
      const nextMenus = profileMenus.length ? profileMenus : fallbackMenus;
      setProfile(user);
      setAvatarBroken(false);
      setMenus(nextMenus);
      setAccessReady(true);
      localStorage.setItem('profile', JSON.stringify(user));
      localStorage.setItem('menus', JSON.stringify(nextMenus));
    });
  }, []);

  const allowedPaths = useMemo(() => new Set(menus.map((item) => item.path)), [menus]);
  const fallbackPath = menus[0]?.path ?? '/dashboard';
  const isAccessDenied = accessReady && location.pathname !== '/' && !allowedPaths.has(location.pathname);

  const items: MenuProps['items'] = useMemo(
    () =>
      menus.map((item) => ({
        key: item.path,
        icon: iconMap[item.icon as keyof typeof iconMap] ?? <ProfileOutlined />,
        label: item.title,
      })),
    [menus],
  );

  const avatarText = profile.nickname?.[0] ?? profile.username?.[0] ?? '管';
  const avatarSrc = !avatarBroken && profile.avatar ? profile.avatar : undefined;

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('profile');
    localStorage.removeItem('menus');
    navigate('/login');
  };

  return (
    <Layout className="app-shell">
      <Sider collapsible collapsed={collapsed} trigger={null} width={220}>
        <div className="brand">{collapsed ? 'RA' : 'React Admin'}</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={allowedPaths.has(location.pathname) ? [location.pathname] : []}
          items={items}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header className="topbar">
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed((value) => !value)}
          />
          <Space>
            <Avatar
              src={avatarSrc}
              onError={() => {
                setAvatarBroken(true);
                return false;
              }}
            >
              {avatarText}
            </Avatar>
            <Typography.Text>{profile.nickname || profile.username}</Typography.Text>
            <Button icon={<LogoutOutlined />} onClick={logout}>
              退出
            </Button>
          </Space>
        </Header>
        <Content className="content">
          {!accessReady ? (
            <div className="page-loading">
              <Spin />
            </div>
          ) : isAccessDenied ? (
            <AccessDeniedPage fallbackPath={fallbackPath} />
          ) : (
            <Outlet />
          )}
        </Content>
      </Layout>
    </Layout>
  );
}
