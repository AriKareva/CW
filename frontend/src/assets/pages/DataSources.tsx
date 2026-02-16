import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { addDataSource, updateDataSource, removeDataSource, testDataSource } from '../store/dataSourcesSlice';
import { DataSource, DataSourceFormData } from '../types/dataSource';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import ConfirmDialog from '../components/common/ConfirmDialog';

const schema = yup.object({
  name: yup.string().required('Название обязательно'),
  type: yup.string().oneOf(['Relational', 'Non-Relational']).required('Тип обязателен'),
  database: yup.string().required('База данных обязательна'),
  host: yup.string().required('Хост обязателен'),
  port: yup.number().positive().integer().required('Порт обязателен'),
  username: yup.string().required('Имя пользователя обязательно'),
  password: yup.string(),
});

type FormData = yup.InferType<typeof schema>;

const DataSources: React.FC = () => {
  const dispatch = useDispatch();
  const dataSources = useSelector((state: RootState) => state.dataSources.list);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: { type: 'Relational', port: 3306 },
  });

  const openAddModal = () => {
    setEditingId(null);
    reset({ name: '', type: 'Relational', database: '', host: '', port: 3306, username: '', password: '' });
    setModalOpen(true);
  };

  const openEditModal = (ds: DataSource) => {
    setEditingId(ds.id);
    reset({ ...ds, password: '' });
    setModalOpen(true);
  };

  const onSubmit = (data: FormData) => {
    if (editingId) {
      const updated: DataSource = { ...data, id: editingId };
      dispatch(updateDataSource(updated));
      toast.success('Подключение обновлено');
    } else {
      const newDs: DataSource = { ...data, id: Date.now().toString() };
      dispatch(addDataSource(newDs));
      toast.success('Подключение добавлено');
    }
    setModalOpen(false);
  };

  const handleTest = (id: string) => {
    // Имитация тестирования
    dispatch(testDataSource(id));
    // случайный успех/ошибка
    setTimeout(() => {
      if (Math.random() > 0.3) {
        toast.success('Тест подключения успешен');
      } else {
        toast.error('Ошибка подключения');
      }
    }, 500);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
      dispatch(removeDataSource(deleteId));
      toast.success('Подключение удалено');
      setDeleteId(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1>Источники данных</h1>
        <Button onClick={openAddModal}>Добавить подключение</Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        {dataSources.map(ds => (
          <Card key={ds.id}>
            <h3>{ds.name}</h3>
            <p><strong>Тип:</strong> {ds.type}</p>
            <p><strong>БД:</strong> {ds.database}</p>
            <p><strong>Хост:</strong> {ds.host}:{ds.port}</p>
            <p><strong>Пользователь:</strong> {ds.username}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 15 }}>
              <Button variant="outline" onClick={() => handleTest(ds.id)}>Тест</Button>
              <Button variant="outline" onClick={() => openEditModal(ds)}>Редактировать</Button>
              <Button variant="danger" onClick={() => handleDelete(ds.id)}>Удалить</Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Редактировать подключение' : 'Создание подключения'}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Input label="Наименование подключения" {...register('name')} error={errors.name?.message} />
          
          <div className="form-group">
            <label>Тип подключения</label>
            <select className="form-control" {...register('type')}>
              <option value="Relational">Relational</option>
              <option value="Non-Relational">Non-Relational</option>
            </select>
            {errors.type && <small style={{ color: 'var(--danger-color)' }}>{errors.type.message}</small>}
          </div>

          <Input label="База данных" {...register('database')} error={errors.database?.message} />
          <Input label="Хост" {...register('host')} error={errors.host?.message} />
          <Input label="Порт" type="number" {...register('port')} error={errors.port?.message} />
          <Input label="Имя пользователя базы данных" {...register('username')} error={errors.username?.message} />
          <Input label="Пароль" type="password" {...register('password')} error={errors.password?.message} />

          <div className="modal-footer">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>Отмена</Button>
            <Button type="submit">Сохранить</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        message="Вы уверены, что хотите удалить это подключение?"
      />
    </div>
  );
};

export default DataSources;