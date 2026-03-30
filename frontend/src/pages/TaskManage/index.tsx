import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './TaskManage.module.css';

interface Task {
  id: string;
  name: string;
  cron: string;
  scriptCode: string;
  isActive: boolean;
  createdAt: string;
}

export default function TaskManage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modal State
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [isLogModalOpen, setLogModalOpen] = useState(false);
  const [currentLogs, setCurrentLogs] = useState<any[]>([]);
  const [viewingTaskName, setViewingTaskName] = useState<string>('');
  
  const [name, setName] = useState('');
  const [cron, setCron] = useState('');
  const [scriptCode, setScriptCode] = useState('');
  const [isActive, setIsActive] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/task');
      setTasks(res.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const openNewTask = () => {
    setEditingTask(null);
    setName('');
    setCron('0 0 * * *');
    setScriptCode('console.log("Task executed");');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setName(task.name);
    setCron(task.cron);
    setScriptCode(task.scriptCode);
    setIsActive(task.isActive);
    setModalOpen(true);
  };

  const viewLogs = async (task: Task) => {
    setViewingTaskName(task.name);
    try {
      const res = await axios.get(`/api/task/${task.id}/logs`);
      setCurrentLogs(res.data);
      setLogModalOpen(true);
    } catch (err: any) {
      alert('获取日志失败: ' + err.message);
    }
  };

  const handleSave = async () => {
    try {
      if (editingTask) {
        await axios.put(`/api/task/${editingTask.id}`, { name, cron, scriptCode, isActive });
      } else {
        await axios.post('/api/task', { name, cron, scriptCode, isActive });
      }
      setModalOpen(false);
      fetchTasks();
    } catch (err: any) {
      alert('保存失败: ' + err.message);
    }
  };

  const handleToggleActive = async (task: Task) => {
    try {
      await axios.put(`/api/task/${task.id}`, { ...task, isActive: !task.isActive });
      fetchTasks();
    } catch (err) {
      alert('状态切换失败');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个定时任务吗？')) return;
    try {
      await axios.delete(`/api/task/${id}`);
      fetchTasks();
    } catch (err) {
      alert('删除失败');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>定时管理 (Scheduled Tasks)</h2>
        <button className={styles.primaryBtn} onClick={openNewTask}>+ 新建任务</button>
      </div>

      <div className={styles.tableContainer}>
        {loading ? <p>加载中...</p> : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>任务名称</th>
                <th>Cron 表达式</th>
                <th>状态</th>
                <th>最近执行</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr><td colSpan={5} className={styles.empty}>暂无定时任务</td></tr>
              ) : (
                tasks.map(t => (
                  <tr key={t.id}>
                    <td>{t.name}</td>
                    <td>{t.cron}</td>
                    <td>
                      <button 
                        className={t.isActive ? styles.badgeActive : styles.badgeInactive}
                        onClick={() => handleToggleActive(t)}
                      >
                        {t.isActive ? '运行中' : '已停止'}
                      </button>
                    </td>
                    <td>-</td>
                    <td>
                      <button className={styles.linkBtn} onClick={() => viewLogs(t)}>日志</button>
                      <button className={styles.linkBtn} onClick={() => openEditTask(t)}>编辑</button>
                      <button className={styles.dangerLinkBtn} onClick={() => handleDelete(t.id)}>删除</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>{editingTask ? '编辑定时任务' : '新建定时任务'}</h3>
            <div className={styles.formGroup}>
              <label>任务名称</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="如: 每日数据同步" />
            </div>
            <div className={styles.formGroup}>
              <label>Cron 表达式</label>
              <input value={cron} onChange={e => setCron(e.target.value)} placeholder="如: 0 0 * * *" />
            </div>
            <div className={styles.formGroup}>
              <label>Node.js 脚本内容</label>
              <textarea 
                value={scriptCode} 
                onChange={e => setScriptCode(e.target.value)}
                className={styles.scriptEditor}
              />
            </div>
            <div className={styles.modalActions}>
              <button className={styles.secondaryBtn} onClick={() => setModalOpen(false)}>取消</button>
              <button className={styles.primaryBtn} onClick={handleSave}>保存</button>
            </div>
          </div>
        </div>
      )}

      {isLogModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '600px', width: '90%' }}>
            <h3>执行日志 - {viewingTaskName}</h3>
            <div style={{ maxHeight: '400px', overflowY: 'auto', background: '#1e1e1e', padding: '16px', borderRadius: '4px', color: '#00ff00', fontFamily: 'monospace', fontSize: '13px' }}>
              {currentLogs.length === 0 ? (
                <span>暂无运行记录...</span>
              ) : (
                currentLogs.map(log => (
                  <div key={log.id} style={{ marginBottom: '12px', borderBottom: '1px solid #333', paddingBottom: '8px' }}>
                    <div style={{ color: log.status === 'ERROR' ? '#ff4444' : '#00ff00' }}>
                      [{new Date(log.executedAt).toLocaleString()}] - {log.status}
                    </div>
                    <div style={{ whiteSpace: 'pre-wrap', marginTop: '4px' }}>{log.output}</div>
                  </div>
                ))
              )}
            </div>
            <div className={styles.modalActions} style={{ marginTop: '20px' }}>
              <button className={styles.primaryBtn} onClick={() => setLogModalOpen(false)}>关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
