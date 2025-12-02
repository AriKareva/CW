// frontend/src/components/Dashboard/Dashboard.jsx
import { useState, useEffect } from 'react';
import client from '../../api/client';
import Modal from '../Modal';
import SelectNormalizationModal from '../SelectNormalizationModal';
import '../../styles/global.css';

export default function Dashboard() {
  const [connections, setConnections] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [normalizationModalOpen, setNormalizationModalOpen] = useState(false);
  const [selectedConnectionId, setSelectedConnectionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchConnections();
  }, []);

  const fetchConnections = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await client.get('/connections');
      setConnections(response.data);
    } catch (err) {
      setError('Ошибка загрузки подключений: ' + (err.response?.data?.detail || err.message));
      console.error('Error fetching connections:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateConnection = async (e) => {
    e.preventDefault();
    const form = e.target;
    
    const newConn = {
      name: form.name.value,
      database: form.database.value,
      host: form.host.value,
      port: Number(form.port.value),
      username: form.username.value,
      password: form.password.value,
    };

    try {
      setError('');
      await client.post('/connections', newConn);
      fetchConnections();
      setModalOpen(false);
      form.reset();
    } catch (err) {
      setError('Ошибка создания подключения: ' + (err.response?.data?.detail || err.message));
      console.error('Error creating connection:', err);
    }
  };

  const handleSelectNormalizationObject = (connectionId) => {
    setSelectedConnectionId(connectionId);
    setNormalizationModalOpen(true);
  };

  const handleDeleteConnection = async (connectionId) => {
    if (!window.confirm('Вы уверены, что хотите удалить это подключение?')) {
      return;
    }

    try {
      setError('');
      await client.delete(`/connections/${connectionId}`);
      fetchConnections();
    } catch (err) {
      setError('Ошибка удаления подключения: ' + (err.response?.data?.detail || err.message));
      console.error('Error deleting connection:', err);
    }
  };

  return (
    <div className="dashboard-container">
      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button onClick={() => setError('')}>✕</button>
        </div>
      )}

      {/* Кнопка добавления нового подключения */}
      <div className="plus-container">
        <button
          className="plus-btn"
          onClick={() => setModalOpen(true)}
          title="Добавить новое подключение"
        >
          +
        </button>
      </div>

      {/* Список подключений */}
      <div className="connection-list">
        {loading ? (
          <div className="loading-message">Загрузка подключений...</div>
        ) : connections.length > 0 ? (
          connections.map((conn) => (
            <div key={conn.id} className="connection-card">
              <div className="connection-card-content">
                <div className="connection-card-header">
                  <div className="connection-card-title">{conn.name}</div>
                </div>

                <div className="connection-card-actions">
                  <button
                    className="action-btn action-btn--primary"
                    onClick={() => handleSelectNormalizationObject(conn.id)}
                  >
                    Выбрать объект нормализации
                  </button>
                  <button
                    className="action-btn action-btn--secondary"
                    onClick={() => {
                      alert('Редактирование — скоро будет добавлено');
                    }}
                  >
                    Редактировать
                  </button>
                  <button
                    className="action-btn action-btn--danger"
                    onClick={() => handleDeleteConnection(conn.id)}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-state-title">Нет подключений</div>
            <div className="empty-state-description">
              Добавьте первое подключение к БД, нажав кнопку "+"
            </div>
          </div>
        )}
      </div>

      {/* Модаль создания подключения */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="connection-form" onSubmit={handleCreateConnection}>
          <h2 className="modal-title">Создание подключения</h2>

          <div className="form-group">
            <label className="form-label">Наименование подключения</label>
            <input
              name="name"
              type="text"
              className="form-control"
              placeholder="Например: Production DB"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">База данных</label>
            <input
              name="database"
              type="text"
              className="form-control"
              placeholder="my_database"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Хост</label>
              <input
                name="host"
                type="text"
                className="form-control"
                placeholder="localhost"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Порт</label>
              <input
                name="port"
                type="number"
                className="form-control"
                placeholder="5432"
                defaultValue="5432"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Имя пользователя</label>
            <input
              name="username"
              type="text"
              className="form-control"
              placeholder="postgres"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Пароль</label>
            <input
              name="password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-btn-group">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Отмена
            </button>
            <button type="submit" className="btn-primary">
              Сохранить подключение
            </button>
          </div>
        </form>
      </Modal>

      {/* Модаль выбора объекта нормализации */}
      <SelectNormalizationModal
        open={normalizationModalOpen}
        onClose={() => setNormalizationModalOpen(false)}
        connectionId={selectedConnectionId}
      />
    </div>
  );
}
