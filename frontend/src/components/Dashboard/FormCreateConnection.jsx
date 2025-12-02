export default function FormCreateConnection({ onSubmit, onCancel }) {
    return (
      <form className="connection-form" onSubmit={onSubmit}>
        <h2 className="modal-title">Создание подключения</h2>
        <div className="form-group">
          <input type="text" name="name" placeholder="Наименование подключения" required />
        </div>
        <div className="form-group">
          <input type="text" name="database" placeholder="База данных" required />
        </div>
        <div className="form-group">
          <input type="text" name="host" placeholder="Хост" required />
        </div>
        <div className="form-group">
          <input type="number" name="port" placeholder="Порт" required />
        </div>
        <div className="form-group">
          <input type="text" name="username" placeholder="Имя пользователя базы данных" required />
        </div>
        <div className="form-group">
          <input type="password" name="password" placeholder="Пароль" required />
        </div>
        <div style={{ display: 'flex', gap: '24px', marginTop: '32px', justifyContent: 'center' }}>
          <button type="button" className="btn-purple" onClick={onCancel}>Отмена</button>
          <button type="submit" className="btn-purple">Сохранить</button>
        </div>
      </form>
    );
  }
  