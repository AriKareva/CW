import React, { useState, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  ConnectionLineType,
  MarkerType,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';

import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import simpleMock from '../mocks/taskModels.json';

// --- Типы данных ---
interface Column {
  column: string;
  type: string;
  nullable: string;
  description: string;
  foreignKey?: {
    table: string;
    column: string;
    cardinality?: [string, string]; // например ['1', '*']
  };
}

interface Table {
  name: string;
  primaryKey?: string;
  columns: Column[];
}

interface Schema {
  tables: Table[];
}

type MockData = 
  | { original: Column[]; copy: Column[] }
  | { original: Schema; copy: Schema };

// --- Кастомная нода-таблица с невидимыми handles ---
interface TableNodeData {
  label: string;
  columns: Column[];
  primaryKey?: string;
}

const TableNode = ({ data }: { data: TableNodeData }) => {
  return (
    <div
      style={{
        background: 'white',
        border: '1px solid #ccc',
        borderRadius: '8px',
        padding: '10px',
        minWidth: '220px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        position: 'relative',
      }}
    >
      {/* Невидимые handles для соединений */}
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />

      <div
        style={{
          fontWeight: 'bold',
          borderBottom: '1px solid #ccc',
          marginBottom: '8px',
          paddingBottom: '4px',
          textAlign: 'center',
          fontSize: '14px',
        }}
      >
        {data.label}
      </div>
      {data.columns.map((col, idx) => (
        <div
          key={idx}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '12px',
            margin: '4px 0',
            backgroundColor: col.column === data.primaryKey ? '#fff3cd' : 'transparent',
            padding: '2px 4px',
            borderRadius: '4px',
          }}
        >
          <span>
            {col.column}
            {col.column === data.primaryKey && ' 🔑'}
            {col.foreignKey && ' 🔗'}
          </span>
          <span style={{ color: '#666' }}>{col.type}</span>
        </div>
      ))}
    </div>
  );
};

const nodeTypes = { tableNode: TableNode };

// --- Нормализация данных ---
function normalizeToTables(data: Column[] | Schema): Table[] {
  if (Array.isArray(data)) {
    return [{
      name: 'table',
      primaryKey: data.find(col => col.column.toLowerCase() === 'id')?.column,
      columns: data,
    }];
  }
  return data.tables;
}

// --- Компонент для отображения одной схемы с React Flow ---
interface SchemaFlowProps {
  tables: Table[];
  title: string;
  backgroundColor?: string;
  schemaPrefix: string;
}

const SchemaFlow: React.FC<SchemaFlowProps> = ({ tables, title, backgroundColor = '#f9f9f9', schemaPrefix }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    console.log(`[${title}] Processing tables:`, tables);

    const newNodes: Node[] = [];
    const newEdges: Edge[] = [];

    // Создаём узлы
    tables.forEach((table, index) => {
      const nodeId = `${schemaPrefix}-${table.name}`;
      newNodes.push({
        id: nodeId,
        type: 'tableNode',
        data: {
          label: table.name,
          columns: table.columns,
          primaryKey: table.primaryKey,
        },
        position: { x: 100, y: 100 + index * 280 },
      });
    });

    // Создаём рёбра для внешних ключей
    tables.forEach(table => {
      table.columns.forEach(col => {
        if (col.foreignKey) {
          console.log(`[${title}] Foreign key found:`, col.foreignKey, 'in table', table.name);
          const sourceId = `${schemaPrefix}-${table.name}`;
          const targetId = `${schemaPrefix}-${col.foreignKey.table}`;

          if (newNodes.some(n => n.id === targetId)) {
            const [sourceCard, targetCard] = col.foreignKey.cardinality || ['', ''];
            // Формируем подпись ребра: имя колонки и кратность в скобках
            const edgeLabel = `${col.column} (${sourceCard}→${targetCard})`;

            newEdges.push({
              id: `${sourceId}-${col.column}-to-${targetId}`,
              source: sourceId,
              target: targetId,
              type: 'smoothstep',
              label: edgeLabel,
              markerEnd: { 
                type: MarkerType.ArrowClosed, 
                color: '#b91c1c', 
                width: 8, 
                height: 8 
              },
              style: { 
                stroke: '#b91c1c', 
                strokeWidth: 1.5,
                strokeDasharray: '0',
              },
              labelStyle: { 
                fill: '#b91c1c', 
                fontWeight: 500, 
                fontSize: 10,
              },
              labelBgStyle: { 
                fill: 'white', 
                stroke: '#b91c1c', 
                strokeWidth: 0.5,
                rx: 4,
                ry: 4,
              },
              labelBgPadding: [4, 2],
              labelBgBorderRadius: 4,
              sourceHandle: null,
              targetHandle: null,
            });
            console.log(`[${title}] Edge created: ${sourceId} -> ${targetId} with label ${edgeLabel}`);
          } else {
            console.warn(`[${title}] Target table "${col.foreignKey.table}" not found! (targetId: ${targetId})`);
          }
        }
      });
    });

    console.log(`[${title}] Nodes:`, newNodes.map(n => n.id));
    console.log(`[${title}] Edges:`, newEdges);

    setNodes(newNodes);
    setEdges(newEdges);
  }, [tables, title, schemaPrefix]);

  return (
    <div style={{ height: '600px', border: '1px solid var(--border-color)', backgroundColor, borderRadius: '8px', overflow: 'hidden' }}>
      <h3 style={{ textAlign: 'center', margin: '8px 0' }}>{title}</h3>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        connectionLineType={ConnectionLineType.SmoothStep}
        fitView
        fitViewOptions={{ padding: 0.2 }}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
};

// --- Основной компонент ---
const DataModels: React.FC = () => {
  const [uuid, setUuid] = useState('');
  const [originalTables, setOriginalTables] = useState<Table[]>([]);
  const [copyTables, setCopyTables] = useState<Table[]>([]);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = () => {
    const trimmed = uuid.trim();
    if (!trimmed) {
      setOriginalTables([]);
      setCopyTables([]);
      setNotFound(false);
      return;
    }

    const found = (simpleMock as Record<string, any>)[trimmed];
    if (!found) {
      setOriginalTables([]);
      setCopyTables([]);
      setNotFound(true);
      return;
    }

    setNotFound(false);

    // Нормализуем данные
    const original = normalizeToTables('original' in found ? found.original : found.original);
    const copy = normalizeToTables('copy' in found ? found.copy : found.copy);

    console.log('Original tables:', original);
    console.log('Copy tables:', copy);

    setOriginalTables(original);
    setCopyTables(copy);
  };

  return (
    <div>
      <h1>Модели данных</h1>

      <Card>
      <label style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px', display: 'block' }}>
        UUID задачи
      </label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px' }}>
        <Input
          placeholder="task-123"
          value={uuid}
          onChange={(e) => setUuid(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <Button style={{ maxHeight: '34px'}} onClick={handleSearch}>Найти</Button>
      </div>
    </Card>

      {notFound && (
        <Card>
          <p style={{ color: 'var(--danger-color)' }}>
            Данные для указанного UUID не найдены.
          </p>
        </Card>
      )}

      {(originalTables.length > 0 || copyTables.length > 0) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
          <SchemaFlow 
            tables={originalTables} 
            title="Оригинал" 
            backgroundColor="#e8f4fd" 
            schemaPrefix="orig" 
          />
          <SchemaFlow 
            tables={copyTables} 
            title="Копия" 
            backgroundColor="#fde8e8" 
            schemaPrefix="copy" 
          />
        </div>
      )}
    </div>
  );
};

export default DataModels;