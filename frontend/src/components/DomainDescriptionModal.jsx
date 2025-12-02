import { useState } from 'react';
import client from '../api/client';
import Modal from './Modal';
import '../styles/global.css';

export default function DomainDescriptionModal({ 
  open, 
  onClose, 
  onSuccess,
  relatedTables,
  connectionId,
  startTable,
  schema
}) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const ALLOWED_TYPES = [
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ];
  const ALLOWED_EXTENSIONS = ['.doc', '.docx', '.txt'];
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  const [domainModalOpen, setDomainModalOpen] = useState(false);

  const handleNormalize = () => {
    console.log('Открываю модаль для загрузки описания');
    setDomainModalOpen(true);
  };

  // const handleDomainDescriptionSuccess = (result) => {
  //   console.log('Результаты анализа:', result);
  //   alert('Документ обработан успешно!');
  //   // Позже: переход на страницу с результатами нормализации
  // };


  // Валидация файла
  const validateFile = (file) => {
    if (!file) return false;

    // Проверка расширения
    const fileName = file.name.toLowerCase();
    const hasValidExtension = ALLOWED_EXTENSIONS.some(ext => fileName.endsWith(ext));
    if (!hasValidExtension) {
      setError('Допустимы только файлы .doc, .docx или .txt');
      return false;
    }

    // Проверка типа
    if (!ALLOWED_TYPES.includes(file.type) && !file.type.includes('text')) {
      setError('Неверный тип файла');
      return false;
    }

    // Проверка размера
    if (file.size > MAX_FILE_SIZE) {
      setError('Файл слишком большой (максимум 10MB)');
      return false;
    }

    return true;
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles[0]) {
      const droppedFile = droppedFiles[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
        setError('');
      }
    }
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && validateFile(selectedFile)) {
      setFile(selectedFile);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Выберите файл');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Создаём FormData для отправки файла
      const formData = new FormData();
      formData.append('file', file);
      formData.append('connection_id', connectionId);
      formData.append('schema', schema);
      formData.append('start_table', startTable);

      console.log('Отправляю файл:', file.name);

      const response = await client.post('/normalization/process-domain-description', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Ответ:', response.data);

      // Callback с результатом
      onSuccess(response.data.data);
      onClose();
    } catch (err) {
      console.error('Ошибка:', err);
      setError(
        'Ошибка обработки файла: ' +
        (err.response?.data?.detail || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setError('');
  };

  return (
    <Modal open={open} onClose={onClose}>
      <div className="domain-description-modal">
        <h2 className="modal-title">
            Добавление документа с описанием предметной области
        </h2>

        {error && <div className="error-message">{error}</div>}

        {/* Зона drop */}
        <div
          className={`drop-zone ${dragActive ? 'active' : ''} ${file ? 'has-file' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {file ? (
            <div className="file-info">
              <div className="file-name">{file.name}</div>
              <div className="file-size">
                ({(file.size / 1024).toFixed(2)} KB)
              </div>
              <button
                type="button"
                className="btn-link"
                onClick={handleReset}
              >
                Выбрать другой файл
              </button>
            </div>
          ) : (
            <div className="drop-content">
              <div className="drop-icon"></div>
              <div className="drop-title">
                Перетащите файл сюда или нажмите для выбора
              </div>
              <div className="drop-subtitle">
                Поддерживаются: .doc, .docx, .txt
              </div>
              <input
                type="file"
                id="file-input"
                className="file-input"
                accept=".doc,.docx,.txt"
                onChange={handleFileSelect}
              />
              <label htmlFor="file-input" className="btn-select-file">
                Выбрать файл
              </label>
            </div>
          )}
        </div>

        {/* Кнопки */}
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
            onClick={handleUpload}
            disabled={!file || loading}
          >
            {loading ? 'Обработка...' : 'Загрузить и обработать'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
