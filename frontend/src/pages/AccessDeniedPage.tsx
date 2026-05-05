import { HomeOutlined, LeftOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Space, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';

export function AccessDeniedPage({ fallbackPath = '/dashboard' }: { fallbackPath?: string }) {
  const navigate = useNavigate();

  return (
    <div className="access-denied">
      <div className="access-denied-icon">
        <StopOutlined />
      </div>
      <Typography.Title level={2}>没有访问权限</Typography.Title>
      <Typography.Paragraph type="secondary">
        当前账号没有访问该页面的权限，请联系管理员调整角色或菜单授权。
      </Typography.Paragraph>
      <Space>
        <Button icon={<LeftOutlined />} onClick={() => navigate(-1)}>
          返回上一页
        </Button>
        <Button type="primary" icon={<HomeOutlined />} onClick={() => navigate(fallbackPath, { replace: true })}>
          返回工作台
        </Button>
      </Space>
    </div>
  );
}
