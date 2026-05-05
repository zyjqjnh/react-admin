import { PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal, Select, Space, Table, Tag, message } from 'antd';
import { useEffect, useState } from 'react';
import { permissionsApi } from '../api/resources';
import type { Permission } from '../api/types';
import { PageHeader } from '../shared/PageHeader';

const actions = ['create', 'read', 'update', 'delete', 'export'];

export function PermissionsPage() {
  const [rows, setRows] = useState<Permission[]>([]);
  const [editing, setEditing] = useState<Permission | null>(null);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const load = async () => setRows(await permissionsApi.list());

  useEffect(() => {
    void load();
  }, []);

  const startEdit = (record?: Permission) => {
    setEditing(record ?? null);
    form.setFieldsValue(record ?? { action: 'read' });
    setOpen(true);
  };

  const save = async () => {
    const values = await form.validateFields();
    if (editing) await permissionsApi.update(editing.id, values);
    else await permissionsApi.create(values);
    message.success('保存成功');
    setOpen(false);
    form.resetFields();
    await load();
  };

  return (
    <>
      <PageHeader title="权限管理" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => startEdit()}>新增权限</Button>} />
      <Table
        rowKey="id"
        dataSource={rows}
        columns={[
          { title: '权限名称', dataIndex: 'name' },
          { title: '编码', dataIndex: 'code' },
          { title: '资源', dataIndex: 'resource' },
          { title: '动作', dataIndex: 'action', render: (value) => <Tag>{value}</Tag> },
          {
            title: '操作',
            render: (_, record) => (
              <Space>
                <Button type="link" onClick={() => startEdit(record)}>编辑</Button>
                <Button danger type="link" onClick={async () => { await permissionsApi.remove(record.id); await load(); }}>删除</Button>
              </Space>
            ),
          },
        ]}
      />
      <Modal title={editing ? '编辑权限' : '新增权限'} open={open} onOk={save} onCancel={() => setOpen(false)} destroyOnHidden>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="权限名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="权限编码" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="resource" label="资源" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="action" label="动作" rules={[{ required: true }]}>
            <Select options={actions.map((value) => ({ label: value, value }))} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
