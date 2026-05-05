import { PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, InputNumber, Modal, Select, Space, Table, Tag, message } from 'antd';
import { useEffect, useState } from 'react';
import { menusApi } from '../api/resources';
import type { Menu } from '../api/types';
import { PageHeader } from '../shared/PageHeader';

export function MenusPage() {
  const [rows, setRows] = useState<Menu[]>([]);
  const [editing, setEditing] = useState<Menu | null>(null);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const load = async () => setRows(await menusApi.list());

  useEffect(() => {
    void load();
  }, []);

  const startEdit = (record?: Menu) => {
    setEditing(record ?? null);
    form.setFieldsValue(record ?? { status: 'active', order: rows.length + 1, parentId: null });
    setOpen(true);
  };

  const save = async () => {
    const values = await form.validateFields();
    if (editing) await menusApi.update(editing.id, values);
    else await menusApi.create(values);
    message.success('保存成功');
    setOpen(false);
    form.resetFields();
    await load();
  };

  return (
    <>
      <PageHeader title="菜单管理" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => startEdit()}>新增菜单</Button>} />
      <Table
        rowKey="id"
        dataSource={rows}
        columns={[
          { title: '菜单名称', dataIndex: 'title' },
          { title: '路由', dataIndex: 'path' },
          { title: '图标', dataIndex: 'icon' },
          { title: '排序', dataIndex: 'order' },
          {
            title: '状态',
            dataIndex: 'status',
            render: (value) => <Tag color={value === 'active' ? 'green' : 'default'}>{value === 'active' ? '显示' : '隐藏'}</Tag>,
          },
          {
            title: '操作',
            render: (_, record) => (
              <Space>
                <Button type="link" onClick={() => startEdit(record)}>编辑</Button>
                <Button danger type="link" onClick={async () => { await menusApi.remove(record.id); await load(); }}>删除</Button>
              </Space>
            ),
          },
        ]}
      />
      <Modal title={editing ? '编辑菜单' : '新增菜单'} open={open} onOk={save} onCancel={() => setOpen(false)} destroyOnHidden>
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="菜单名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="path" label="路由路径" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="icon" label="图标">
            <Input placeholder="TeamOutlined" />
          </Form.Item>
          <Form.Item name="parentId" label="父级菜单">
            <Select allowClear options={rows.filter((item) => item.id !== editing?.id).map((item) => ({ label: item.title, value: item.id }))} />
          </Form.Item>
          <Form.Item name="order" label="排序">
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select options={[{ label: '显示', value: 'active' }, { label: '隐藏', value: 'disabled' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
