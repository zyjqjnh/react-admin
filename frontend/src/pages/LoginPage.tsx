import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Form, Input, Typography, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/resources';

export function LoginPage() {
  const navigate = useNavigate();

  const submit = async (values: { username: string; password: string }) => {
    const result = await authApi.login(values);
    localStorage.setItem('token', result.accessToken);
    localStorage.setItem('profile', JSON.stringify(result.user));
    localStorage.setItem('menus', JSON.stringify(result.menus));
    message.success('登录成功');
    navigate('/dashboard');
  };

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <div className="auth-title">
          <Typography.Title level={2}>React Admin</Typography.Title>
          <Typography.Text type="secondary">登录后台管理系统</Typography.Text>
        </div>
        <Form layout="vertical" onFinish={submit} initialValues={{ username: 'admin', password: 'admin123' }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input prefix={<UserOutlined />} placeholder="admin" />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="admin123" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            登录
          </Button>
          <Button type="link" block>
            <Link to="/register">创建新账号</Link>
          </Button>
        </Form>
      </div>
    </div>
  );
}
