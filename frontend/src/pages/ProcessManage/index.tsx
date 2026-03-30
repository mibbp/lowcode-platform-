import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import axios from 'axios';
import styles from './ProcessManage.module.css';
import { v4 as uuidv4 } from 'uuid';

const initialNodes = [
  { id: 'start', position: { x: 250, y: 50 }, data: { label: '🚀 开始节点 (Start)' }, type: 'input' },
  { id: 'end', position: { x: 250, y: 300 }, data: { label: '🏁 结束节点 (End)' }, type: 'output' },
];

const initialEdges: Edge[] = [];

export default function ProcessManage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [processName, setProcessName] = useState('业务审批流程 V1');
  const [saving, setSaving] = useState(false);

  const onConnect = useCallback((params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const handleAddNode = () => {
    const newNode = {
      id: uuidv4(),
      position: { x: Math.random() * 200 + 100, y: Math.random() * 100 + 100 },
      data: { label: '审批节点 (Approval)' },
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.post('/api/process', {
        name: processName,
        nodes: JSON.stringify(nodes),
        edges: JSON.stringify(edges),
      });
      alert('流程保存成功！');
    } catch (err: any) {
      alert('保存失败: ' + err.message);
    }
    setSaving(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h2>流程管理 (Process Management)</h2>
          <input 
            className={styles.titleInput} 
            value={processName} 
            onChange={(e) => setProcessName(e.target.value)} 
          />
        </div>
        <div className={styles.actions}>
          <button className={styles.secondaryBtn} onClick={handleAddNode}>+ 添加审批节点</button>
          <button className={styles.primaryBtn} onClick={handleSave} disabled={saving}>
            {saving ? '保存中...' : '保存流程图'}
          </button>
        </div>
      </div>
      
      <div className={styles.canvasContainer}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background color="#aaa" gap={16} />
        </ReactFlow>
      </div>
    </div>
  );
}
