import { KeyOutlined, ProfileOutlined, SafetyCertificateOutlined, TeamOutlined } from '@ant-design/icons';
import { Card, Skeleton, Statistic } from 'antd';
import { useEffect, useState } from 'react';
import { dashboardApi } from '../api/resources';
import { PageHeader } from '../shared/PageHeader';

interface DashboardStats {
  users: number;
  roles: number;
  menus: number;
  permissions: number;
}

export function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({ users: 0, roles: 0, menus: 0, permissions: 0 });

  useEffect(() => {
    void dashboardApi
      .stats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const items = [
    { title: '用户', value: stats.users, icon: <TeamOutlined /> },
    { title: '角色', value: stats.roles, icon: <SafetyCertificateOutlined /> },
    { title: '菜单', value: stats.menus, icon: <ProfileOutlined /> },
    { title: '权限', value: stats.permissions, icon: <KeyOutlined /> },
  ];

  return (
    <>
      <PageHeader title="工作台" />
      <div className="dashboard-grid">
        {items.map((item) => (
          <Card key={item.title}>
            {loading ? <Skeleton active paragraph={false} /> : <Statistic title={item.title} value={item.value} prefix={item.icon} />}
          </Card>
        ))}
      </div>
    </>
  );
}
