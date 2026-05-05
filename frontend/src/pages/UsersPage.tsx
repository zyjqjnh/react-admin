import { PlusOutlined, ReloadOutlined, SearchOutlined, UploadOutlined } from '@ant-design/icons';
import { Avatar, Button, Form, Input, Modal, Select, Space, Table, Tag, Upload, message } from 'antd';
import { useEffect, useState } from 'react';
import { rolesApi, uploadApi, usersApi } from '../api/resources';
import type { Role, Status, User } from '../api/types';
import { PageHeader } from '../shared/PageHeader';

interface UserSearchValues {
  username?: string;
  email?: string;
  status?: Status;
}

export function UsersPage() {
  const [rows, setRows] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [editing, setEditing] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm<UserSearchValues>();

  const load = async (filters: UserSearchValues = searchForm.getFieldsValue()) => {
    const [users, roleRows] = await Promise.all([usersApi.list(filters), rolesApi.list()]);
    setRows(users);
    setRoles(roleRows);
  };

  useEffect(() => {
    void load({});
  }, []);

  const save = async () => {
    const values = await form.validateFields();
    const savedUser = editing ? await usersApi.update(editing.id, values) : await usersApi.create(values);
    const currentProfile = localStorage.getItem('profile');
    if (currentProfile) {
      const profile = JSON.parse(currentProfile) as User;
      if (profile.id === savedUser.id) {
        localStorage.setItem('profile', JSON.stringify(savedUser));
      }
    }
    message.success('保存成功');
    setOpen(false);
    setEditing(null);
    setAvatarUrl(null);
    form.resetFields();
    await load();
  };

  const startEdit = (record?: User) => {
    setEditing(record ?? null);
    setAvatarUrl(record?.avatar ?? null);
    form.setFieldsValue(record ?? { status: 'active', roleIds: [], avatar: null });
    setOpen(true);
  };

  const submitSearch = async (values: UserSearchValues) => {
    await load(values);
  };

  const resetSearch = async () => {
    searchForm.resetFields();
    await load({});
  };

  const uploadAvatar = async (options: { file: unknown; onSuccess?: (response: unknown) => void; onError?: (error: Error) => void }) => {
    try {
      setUploading(true);
      const result = await uploadApi.avatar(options.file as File);
      setAvatarUrl(result.url);
      form.setFieldValue('avatar', result.url);
      options.onSuccess?.(result);
      message.success('头像上传成功');
    } catch (error) {
      options.onError?.(error as Error);
      message.error('头像上传失败');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <PageHeader title="用户管理" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => startEdit()}>新增用户</Button>} />
      <Form form={searchForm} className="table-search" layout="inline" onFinish={submitSearch}>
        <div className="table-search-fields">
          <Form.Item name="username" label="用户名">
            <Input allowClear placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input allowClear placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select
              allowClear
              placeholder="请选择状态"
              style={{ width: 140 }}
              options={[
                { label: '启用', value: 'active' },
                { label: '禁用', value: 'disabled' },
              ]}
            />
          </Form.Item>
        </div>
        <Form.Item className="table-search-actions">
          <Space>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>搜索</Button>
            <Button icon={<ReloadOutlined />} onClick={resetSearch}>重置</Button>
          </Space>
        </Form.Item>
      </Form>
      <Table
        rowKey="id"
        dataSource={rows}
        columns={[
          {
            title: '头像',
            dataIndex: 'avatar',
            width: 88,
            render: (value: string | null, record) => <Avatar src={value || undefined}>{record.nickname?.[0] ?? record.username[0]}</Avatar>,
          },
          { title: '用户名', dataIndex: 'username' },
          { title: '昵称', dataIndex: 'nickname' },
          { title: '邮箱', dataIndex: 'email' },
          {
            title: '状态',
            dataIndex: 'status',
            render: (value) => <Tag color={value === 'active' ? 'green' : 'default'}>{value === 'active' ? '启用' : '禁用'}</Tag>,
          },
          {
            title: '角色',
            dataIndex: 'roleIds',
            render: (ids: number[]) => ids.map((id) => roles.find((role) => role.id === id)?.name).filter(Boolean).join('、'),
          },
          {
            title: '操作',
            render: (_, record) => (
              <Space>
                <Button type="link" onClick={() => startEdit(record)}>编辑</Button>
                <Button danger type="link" onClick={async () => { await usersApi.remove(record.id); await load(); }}>删除</Button>
              </Space>
            ),
          },
        ]}
      />
      <Modal title={editing ? '编辑用户' : '新增用户'} open={open} onOk={save} onCancel={() => setOpen(false)} destroyOnHidden>
        <Form form={form} layout="vertical">
          <Form.Item name="avatar" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="username" label="用户名" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          {!editing && (
            <Form.Item name="password" label="密码" rules={[{ required: true, min: 6 }]}>
              <Input.Password />
            </Form.Item>
          )}
          <Form.Item name="nickname" label="昵称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="roleIds" label="角色">
            <Select mode="multiple" options={roles.map((role) => ({ label: role.name, value: role.id }))} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select options={[{ label: '启用', value: 'active' }, { label: '禁用', value: 'disabled' }]} />
          </Form.Item>
          <Form.Item label="头像">
            <Space>
              <Avatar size={56} src={avatarUrl || undefined}>{form.getFieldValue('nickname')?.[0] ?? form.getFieldValue('username')?.[0]}</Avatar>
              <Upload accept="image/*" showUploadList={false} customRequest={uploadAvatar}>
                <Button icon={<UploadOutlined />} loading={uploading}>上传头像</Button>
              </Upload>
              {avatarUrl && <Button onClick={() => { setAvatarUrl(null); form.setFieldValue('avatar', null); }}>移除</Button>}
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
