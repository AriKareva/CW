import React, { useState } from 'react';
import Tabs from '../components/common/Tabs';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const DataModels: React.FC = () => {
  // Имитация вкладок для будущих моделей
  const [tabCount, setTabCount] = useState(2); // начальные две вкладки Лист1, Лист2

  const tabs = Array.from({ length: tabCount }, (_, i) => ({
    label: `Лист${i + 1}`,
    content: (
      <Card>
        <p>Здесь будет отображаться модель данных для Лист{i+1}.</p>
        <p>В будущем здесь будет схема таблиц, связей и возможность редактирования.</p>
      </Card>
    ),
  }));

  const addTab = () => setTabCount(prev => prev + 1);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>Модели данных</h1>
        <Button onClick={addTab}>Добавить вкладку</Button>
      </div>
      <Tabs tabs={tabs} />
    </div>
  );
};

export default DataModels;