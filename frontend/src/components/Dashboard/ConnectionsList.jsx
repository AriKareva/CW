export default function ConnectionsList({ connections }) {
    if (connections.length === 0) {
      return (
        <div className="empty-state">
          <p>Нет подключений. Создай первое подключение!</p>
        </div>
      );
    }
  
    return (
      <div className="connections-list">
        {connections.map((conn) => (
          <div key={conn.id} className="connection-card">
            <h3>{conn.name}</h3>
            <p><strong>Хост:</strong> {conn.host}</p>
            <p><strong>Порт:</strong> {conn.port}</p>
            <p><strong>БД:</strong> {conn.database}</p>
            <p><strong>Пользователь:</strong> {conn.username}</p>
            <span className="connection-type">{conn.connection_type}</span>
          </div>
        ))}
      </div>
    );
  }
  