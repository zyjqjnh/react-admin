import { PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal, Select, Space, Table, Tag, message } from 'antd';
import { useEffect, useState } from 'react';
import { menusApi, permissionsApi, rolesApi } from '../api/resources';
import type { Menu, Permission, Role } from '../api/types';
import { PageHeader } from '../shared/PageHeader';

export function RolesPage() {
  const [rows, setRows] = useState<Role[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [editing, setEditing] = useState<Role | null>(null);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    const [roleRows, menuRows, permissionRows] = await Promise.all([rolesApi.list(), menusApi.list(), permissionsApi.list()]);
    setRows(roleRows);
    setMenus(menuRows);
    setPermissions(permissionRows);
  };

  useEffect(() => {
    void load();
  }, []);

  const startEdit = (record?: Role) => {
    setEditing(record ?? null);
    form.setFieldsValue(record ?? { status: 'active', menuIds: [], permissionIds: [] });
    setOpen(true);
  };

  const save = async () => {
    const values = await form.validateFields();
    if (editing) await rolesApi.update(editing.id, values);
    else await rolesApi.create(values);
    message.success('保存成功');
    setOpen(false);
    form.resetFields();
    await load();
  };

  return (
    <>
      <PageHeader title="角色管理" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => startEdit()}>新增角色</Button>} />
      <Table
        rowKey="id"
        dataSource={rows}
        columns={[
          { title: '角色名称', dataIndex: 'name' },
          { title: '编码', dataIndex: 'code' },
          { title: '描述', dataIndex: 'description' },
          {
            title: '状态',
            dataIndex: 'status',
            render: (value) => <Tag color={value === 'active' ? 'green' : 'default'}>{value === 'active' ? '启用' : '禁用'}</Tag>,
          },
          {
            title: '操作',
            render: (_, record) => (
              <Space>
                <Button type="link" onClick={() => startEdit(record)}>编辑</Button>
                <Button danger type="link" onClick={async () => { await rolesApi.remove(record.id); await load(); }}>删除</Button>
              </Space>
            ),
          },
        ]}
      />
      <Modal title={editing ? '编辑角色' : '新增角色'} open={open} onOk={save} onCancel={() => setOpen(false)} destroyOnHidden width={720}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="角色名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="角色编码" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="menuIds" label="菜单">
            <Select mode="multiple" options={menus.map((menu) => ({ label: menu.title, value: menu.id }))} />
          </Form.Item>
          <Form.Item name="permissionIds" label="权限">
            <Select mode="multiple" options={permissions.map((item) => ({ label: `${item.name} (${item.code})`, value: item.id }))} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select options={[{ label: '启用', value: 'active' }, { label: '禁用', value: 'disabled' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
