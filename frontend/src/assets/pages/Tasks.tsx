import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { addTask, updateTask, removeTask, changeTaskStatus } from '../store/tasksSlice';
import { Task, TaskType, TaskStatus } from '../types/task';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const schema = yup.object({
  name: yup.string().required('Название задачи обязательно'),
  type: yup.string().oneOf(['normalization', 'optimization', 'attribute_normalization']).required(),
  dataSourceId: yup.string().required('Выберите подключение'),
  tables: yup.array().of(yup.string()).min(1, 'Выберите хотя бы одну таблицу'),
  document: yup.mixed().nullable(),
});

type TaskForm = yup.InferType<typeof schema>;

const Tasks: React.FC = () => {
  const dispatch = useDispatch();
  const tasks = useSelector((state: RootState) => state.tasks.list);
  const dataSources = useSelector((state: RootState) => state.dataSources.list);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showDocumentField, setShowDocumentField] = useState(false);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<TaskForm>({
    resolver: yupResolver(schema),
    defaultValues: {
      tables: [],
      type: 'normalization',
    },
  });

  const watchType = watch('type');

  React.useEffect(() => {
    setShowDocumentField(watchType === 'normalization');
  }, [watchType]);

  const openAddModal = () => {
    setEditingId(null);
    reset({ name: '', type: 'normalization', dataSourceId: '', tables: [], document: null });
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingId(task.id);
    reset({ ...task, document: null });
    setModalOpen(true);
  };

  const onSubmit = (data: TaskForm) => {
    const newTask: Task = {
      id: editingId || Date.now().toString(),
      name: data.name,
      type: data.type as TaskType,
      dataSourceId: data.dataSourceId,
      tables: data.tables || [],
      status: 'in-work',
      createdAt: new Date().toISOString(),
      documentName: data.document ? (data.document as File).name : undefined,
    };
    if (editingId) {
      dispatch(updateTask(newTask));
      toast.success('Задача обновлена');
    } else {
      dispatch(addTask(newTask));
      toast.success('Задача создана');
    }
    setModalOpen(false);
  };

  const handlePause = (id: string) => {
    dispatch(changeTaskStatus({ id, status: 'paused' }));
    toast.info('Задача поставлена на паузу');
  };

  const handleResume = (id: string) => {
    dispatch(changeTaskStatus({ id, status: 'in-work' }));
    toast.info('Задача возобновлена');
  };

  const handleDeleteClick = (task: Task) => {
    if (task.status !== 'completed') {
      // Сначала ставим на паузу
      dispatch(changeTaskStatus({ id: task.id, status: 'paused' }));
      toast.warning('Задача приостановлена. Подтвердите удаление.');
    }
    setDeleteId(task.id);
  };

  const confirmDelete = () => {
    if (deleteId) {
      dispatch(removeTask(deleteId));
      toast.success('Задача удалена');
      setDeleteId(null);
    }
  };

  const columns = useMemo(() => [
    { key: 'name', header: 'Название' },
    { key: 'type', header: 'Тип' },
    { key: 'tables', header: 'Таблицы', render: (row: Task) => row.tables.join(', ') },
    { key: 'status', header: 'Статус', render: (row: Task) => {
        let statusClass = '';
        switch (row.status) {
          case 'in-work': statusClass = 'status-in-work'; break;
          case 'paused': statusClass = 'status-paused'; break;
          case 'completed': statusClass = 'status-completed'; break;
        }
        return <span className={`status-badge ${statusClass}`}>{row.status}</span>;
      }
    },
    { key: 'createdAt', header: 'Дата', render: (row: Task) => format(new Date(row.createdAt), 'dd.MM.yyyy') },
    { key: 'actions', header: 'Действия', render: (row: Task) => (
        <div style={{ display: 'flex', gap: 5 }}>
          {row.status === 'in-work' && (
            <Button variant="warning" size="small" onClick={() => handlePause(row.id)}>Пауза</Button>
          )}
          {row.status === 'paused' && (
            <Button variant="success" size="small" onClick={() => handleResume(row.id)}>Продолжить</Button>
          )}
          <Button variant="danger" size="small" onClick={() => handleDeleteClick(row)}>Удалить</Button>
        </div>
      )
    },
  ], []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1>Текущие задачи</h1>
        <Button onClick={openAddModal}>Создать задачу</Button>
      </div>

      <Table columns={columns} data={tasks} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Редактировать задачу' : 'Создание задачи'}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Input label="Название задачи" {...register('name')} error={errors.name?.message} />

          <div className="form-group">
            <label>Тип задачи</label>
            <select className="form-control" {...register('type')}>
              <option value="normalization">Нормализация</option>
              <option value="optimization">Оптимизация хранения</option>
              <option value="attribute_normalization">Нормализация атрибутов</option>
            </select>
          </div>

          <div className="form-group">
            <label>Подключение</label>
            <select className="form-control" {...register('dataSourceId')}>
              <option value="">Выберите подключение</option>
              {dataSources.map(ds => (
                <option key={ds.id} value={ds.id}>{ds.name}</option>
              ))}
            </select>
            {errors.dataSourceId && <small style={{ color: 'var(--danger-color)' }}>{errors.dataSourceId.message}</small>}
          </div>

          <div className="form-group">
            <label>Таблицы (через запятую)</label>
            <Input placeholder="table1, table2" {...register('tables')} onChange={(e) => {
              const arr = e.target.value.split(',').map(s => s.trim());
              setValue('tables', arr);
            }} />
          </div>

          {showDocumentField && (
            <div className="form-group">
              <label>Документ с описанием (word/txt)</label>
              <input type="file" accept=".txt,.doc,.docx" onChange={(e) => {
                const file = e.target.files?.[0];
                setValue('document', file);
              }} />
            </div>
          )}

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
        message="Вы уверены, что хотите удалить эту задачу?"
      />
    </div>
  );
};

export default Tasks;