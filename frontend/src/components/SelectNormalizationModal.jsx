// frontend/src/components/SelectNormalizationModal.jsx
import { useState, useEffect } from 'react';
import client from '../api/client';
import { useNavigate } from 'react-router-dom';
import Modal from './Modal';
import '../styles/global.css';

export default function SelectNormalizationModal({ 
  open, 
  onClose, 
  connectionId
}) {
  const [schemas, setSchemas] = useState([]);
  const [selectedSchema, setSelectedSchema] = useState('');
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [connection, setConnection] = useState(null);
  const navigate = useNavigate();

  // При открытии модалки загружаем подключение и схемы
  useEffect(() => {
    if (open && connectionId) {
      loadConnectionAndSchemas();
    }
  }, [open, connectionId]);

  const loadConnectionAndSchemas = async () => {
    setLoading(true);
    setError('');
    setSelectedSchema('');
    setSelectedTable('');
    setTables([]);

    try {
      // 1. Загружаем данные подключения
      const connRes = await client.get(`/connections/${connectionId}`);
      setConnection(connRes.data);

      // 2. Загружаем схемы
      const schemaRes = await client.get(`/connections/${connectionId}/schemas`);
      const schemaList = schemaRes.data?.schemas || [];

      setSchemas(schemaList);

      // Если есть хотя бы одна схема — выбираем первую и подгружаем её таблицы
      if (schemaList.length > 0) {
        const firstSchema = schemaList[0];
        setSelectedSchema(firstSchema);
        await loadTables(firstSchema);
      } else {
        setError('В подключении не найдено ни одной схемы');
      }
    } catch (err) {
      setError(
        'Ошибка загрузки схем: ' +
          (err.response?.data?.detail || err.message)
      );
      console.error('Error loadConnectionAndSchemas:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadTables = async (schemaName) => {
    setLoading(true);
    setError('');
    setSelectedTable('');
    setTables([]);

    try {
      const res = await client.get(
        `/connections/${connectionId}/schemas/${schemaName}/tables`
      );

      // Ожидаем что backend вернёт {"tables": ["Table1", "Table2", ...]}
      const tableList = res.data?.tables || [];
      setTables(tableList);

      if (tableList.length === 0) {
        setError('В выбранной схеме нет таблиц');
      }
    } catch (err) {
      setError(
        'Ошибка загрузки таблиц: ' +
          (err.response?.data?.detail || err.message)
      );
      console.error('Error loadTables:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSchemaChange = async (e) => {
    const schemaName = e.target.value;
    setSelectedSchema(schemaName);
    setSelectedTable('');
    await loadTables(schemaName);
  };

  const handleSaveSelection = async () => {
    if (!selectedSchema) {
      setError('Выберите схему');
      return;
    }
    if (!selectedTable) {
      setError('Выберите таблицу');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Получаем связанные таблицы
      const res = await client.post('/connections/related-tables', {
        connection_id: connectionId,
        start_table: selectedTable,
        schema: selectedSchema,
      });

      console.log('✅ Связанные таблицы:', res.data.data);

      // Переходим на страницу визуализации с данными
      navigate('/schema-visualization', {
        state: {
          relatedTables: res.data.data,
          startTable: selectedTable,
          schema: selectedSchema,
          connectionName: connection?.name,
          connectionId,
        },
      });

      onClose();
    } catch (err) {
      setError(
        'Ошибка при загрузке связанных таблиц: ' +
          (err.response?.data?.detail || err.message)
      );
      console.error('Error handleSaveSelection:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <div className="normalization-modal">
        <h2 className="modal-title">Выбор объекта нормализации</h2>

        {error && <div className="error-message">{error}</div>}

        <div className="schema-selector">
          <div className="schema-header">
            <span className="schema-icon">✓</span>
            <div className="schema-info">
              <div className="schema-name">
                Подключение:{' '}
                <strong>{connection?.name || 'загрузка...'}</strong>
              </div>
              <div className="schema-db">
                База: <strong>{connection?.database}</strong>
              </div>
            </div>
          </div>

          {/* Выбор схемы */}
          <div className="schema-select-row" style={{ marginTop: 20 }}>
            <label className="form-label">Схема:</label>
            <select
              className="form-select"
              value={selectedSchema || ''}
              onChange={handleSchemaChange}
              disabled={schemas.length === 0 || loading}
            >
              <option value="">-- Выберите схему --</option>
              {schemas.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Выбор таблицы */}
          <div className="table-name-selector" style={{ marginTop: 24 }}>
            <span className="table-icon">›</span>
            <span className="table-label">TableName</span>

            {loading ? (
              <div className="tables-list loading">
                <div className="loader">⏳ Загрузка таблиц...</div>
              </div>
            ) : tables.length > 0 ? (
              <div className="tables-list">
                {tables.map((table) => (
                  <div
                    key={table}
                    className={`table-item ${
                      selectedTable === table ? 'selected' : ''
                    }`}
                    onClick={() => setSelectedTable(table)}
                  >
                    📋 {table}
                  </div>
                ))}
              </div>
            ) : (
              <div className="tables-list empty">
                <div className="placeholder">❌ Нет доступных таблиц</div>
              </div>
            )}
          </div>

          {selectedTable && (
            <div className="tooltip">
              <span className="tooltip-text">
                ✅ Выбрана таблица <strong>{selectedTable}</strong> в схеме{' '}
                <strong>{selectedSchema}</strong>.
              </span>
            </div>
          )}
        </div>

        <div className="modal-buttons">
          <button
            className="btn-purple"
            onClick={onClose}
            disabled={loading}
          >
            Отмена
          </button>
          <button
            className="btn-purple"
            onClick={handleSaveSelection}
            disabled={!selectedTable || loading}
          >
            {loading ? '⏳ Загрузка...' : '✨ Сохранить'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
