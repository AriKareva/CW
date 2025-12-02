import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DomainDescriptionModal from '../components/DomainDescriptionModal';
import '../styles/global.css';


export default function SchemaVisualizationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { relatedTables, startTable, schema, connectionName, connectionId } = location.state || {};


  const [selectedTable, setSelectedTable] = useState(null);
  const [domainModalOpen, setDomainModalOpen] = useState(false);


  useEffect(() => {
    if (!relatedTables) {
      console.warn('⚠️ Нет данных для визуализации, редирект на главную');
      navigate('/dashboard');
    }
  }, [relatedTables, navigate]);


  const handleNormalize = () => {
    console.log('📄 Открываю модаль для загрузки описания');
    setDomainModalOpen(true);
  };


  const handleDomainDescriptionSuccess = (result) => {
    console.log('✅ Результаты анализа:', result);
    alert('✅ Документ обработан успешно!');
    // Позже: переход на страницу с результатами нормализации
  };


  if (!relatedTables) {
    return (
      <div className="schema-container">
        <div style={{ padding: '40px', textAlign: 'center', color: '#fff' }}>
            Нет данных для визуализации
        </div>
      </div>
    );
  }


  return (
    <div className="schema-container">
      {/* <div className="schema-view"> */}
        {/* Левая панель: Список таблиц */}
        {/* <div className="tables-sidebar">
          <h3 style={{ marginTop: 0 }}>📋 Таблицы ({relatedTables.tables?.length})</h3>
          <div className="tables-list-sidebar">
            {relatedTables.tables?.map((table) => (
              <div
                key={table.id}
                className={`table-item-sidebar ${selectedTable?.id === table.id ? 'selected' : ''} ${
                  table.is_start_table ? 'start' : ''
                }`}
                onClick={() => setSelectedTable(table)}
              >
                <div className="table-name">
                  {table.is_start_table && '⭐ '}
                  {table.label}
                </div>
                <div className="table-stats">
                  {table.columns?.length} полей | {table.row_count} строк
                </div>
              </div>
            ))}
          </div>
        </div> */}


        {/* Центральная панель: Диаграмма */}
        <div className="diagram-wrapper">
          <svg className="diagram-svg" width="100%" height="100%">
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="10"
                refX="9"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 10 3, 0 6" fill="#ffffff" />
              </marker>
            </defs>


            {/* Линии связей */}
            {relatedTables.relationships?.map((rel, idx) => {
              const fromTable = relatedTables.tables?.find(t => t.id === rel.from_table);
              const toTable = relatedTables.tables?.find(t => t.id === rel.to_table);


              if (!fromTable || !toTable) return null;


              const x1 = fromTable.position.x + 150;
              const y1 = fromTable.position.y + 80;
              const x2 = toTable.position.x + 150;
              const y2 = toTable.position.y + 80;


              return (
                <line
                  key={`rel-${idx}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#7c3aed"
                  strokeWidth="2"
                  markerEnd="url(#arrowhead)"
                  opacity="0.6"
                />
              );
            })}


            {/* Таблицы */}
            {relatedTables.tables?.map((table) => (
              <g key={table.id}>
                {/* Рамка таблицы */}
                <rect
                  x={table.position.x}
                  y={table.position.y}
                  width="300"
                  height={Math.max(60 + (table.columns?.length || 0) * 20, 100)}
                  rx="8"
                  fill={'rgba(124, 58, 237, 0.1)'}
                  stroke={'#7c3aed'}
                  strokeWidth={'2'}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedTable(table)}
                />


                {/* Заголовок таблицы */}
                <rect
                  x={table.position.x}
                  y={table.position.y}
                  width="300"
                  height="40"
                  rx="8"
                  fill={'rgba(124, 58, 237, 0.8)'}
                />


                <text
                  x={table.position.x + 150}
                  y={table.position.y + 25}
                  fontSize="16"
                  fontWeight="bold"
                  fill={'#fff'}
                  textAnchor="middle"
                  style={{ pointerEvents: 'none' }}
                >
                  {table.label}
                </text>


                {/* Колонки */}
                {table.columns?.map((col, idx) => (
                  <g key={`${table.id}-${col.name}`}>
                    <text
                      x={table.position.x + 10}
                      y={table.position.y + 60 + idx * 20}
                      fontSize="12"
                      fill="#d1d5db"
                      fontFamily="monospace"
                      style={{ pointerEvents: 'none' }}
                    >
                      {col.primary_key ? '🔑 ' : '   '}
                      {col.name}
                    </text>
                    <text
                      x={table.position.x + 290}
                      y={table.position.y + 60 + idx * 20}
                      fontSize="11"
                      fill="rgba(255, 255, 255, 0.6)"
                      textAnchor="end"
                      style={{ pointerEvents: 'none' }}
                    >
                      {col.type}
                    </text>
                  </g>
                ))}
              </g>
            ))}
          </svg>
        </div>


        {/* Правая панель: Детали */}
        {/* <div className="details-sidebar">
          <div className="details-header">
            <h3>📊 Информация</h3>
            <div className="stats-block">
              <div className="stat">📋 Таблиц: <strong>{relatedTables.stats?.total_tables}</strong></div>
              <div className="stat">🔗 Связей: <strong>{relatedTables.stats?.total_relationships}</strong></div>
              <div className="stat">⭐ Стартовая: <strong>{startTable}</strong></div>
            </div>
          </div>


          {selectedTable ? (
            <div className="table-details">
              <h4>{selectedTable.label}</h4>
              <div className="detail-info">
                <div>📋 <strong>{selectedTable.columns?.length}</strong> колонок</div>
                <div>📊 <strong>{selectedTable.row_count}</strong> строк</div>
              </div>


              <h5 style={{ marginTop: 20 }}>Колонки:</h5>
              <div className="columns-list">
                {selectedTable.columns?.map((col) => (
                  <div key={col.name} className="column-item">
                    <div className="col-header">
                      {col.primary_key && <span className="pk-badge">PK</span>}
                      <span className="col-name">{col.name}</span>
                    </div>
                    <div className="col-type">{col.type}</div>
                    <div className="col-attrs">
                      {col.primary_key && 'Primary Key • '}
                      {!col.nullable && 'NOT NULL'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: '#9ca3af', marginTop: 20 }}>
              👈 Выберите таблицу
            </div>
          )}
        </div> */}
      {/* </div> */}


      {/* Footer */}
      <div className="schema-footer">
        <button 
          className="btn-normalize"
          onClick={handleNormalize}
        >
            Нормализовать
        </button>
      </div>


      {/* Модаль загрузки документа */}
      <DomainDescriptionModal
        open={domainModalOpen}
        onClose={() => setDomainModalOpen(false)}
        onSuccess={handleDomainDescriptionSuccess}
        relatedTables={relatedTables}
        connectionId={connectionId}
        startTable={startTable}
        schema={schema}
      />
    </div>
  );
}
