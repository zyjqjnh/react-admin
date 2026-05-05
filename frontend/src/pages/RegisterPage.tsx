import { Button, Form, Input, Typography, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/resources';

export function RegisterPage() {
  const navigate = useNavigate();

  const submit = async (values: { username: string; password: string; email: string; nickname: string }) => {
    const result = await authApi.register(values);
    localStorage.setItem('token', result.accessToken);
    localStorage.setItem('profile', JSON.stringify(result.user));
    localStorage.setItem('menus', JSON.stringify(result.menus));
    message.success('注册成功');
    navigate('/dashboard');
  };

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <div className="auth-title">
          <Typography.Title level={2}>注册账号</Typography.Title>
          <Typography.Text type="secondary">创建后台管理账号</Typography.Text>
        </div>
        <Form layout="vertical" onFinish={submit}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nickname" label="昵称" rules={[{ required: true, message: '请输入昵称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email', message: '请输入有效邮箱' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, min: 6, message: '密码至少 6 位' }]}>
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            注册
          </Button>
          <Button type="link" block>
            <Link to="/login">返回登录</Link>
          </Button>
        </Form>
      </div>
    </div>
  );
}
