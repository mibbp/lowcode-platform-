import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './DataManage.module.css';

interface DataDict {
  id: string;
  code: string;
  name: string;
  items: string; // JSON String
}

interface DataSource {
  id: string;
  name: string;
  type: string; // "API"
  config: string; // JSON String { url, method }
}

export default function DataManage() {
  const [activeTab, setActiveTab] = useState<'DICT' | 'API'>('DICT');
  
  // Storage
  const [dicts, setDicts] = useState<DataDict[]>([]);
  const [sources, setSources] = useState<DataSource[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Dict Form State
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [items, setItems] = useState('[\n  {"label": "选项 A", "value": "A"}\n]');

  // Source Form State
  const [sourceName, setSourceName] = useState('');
  const [sourceType, setSourceType] = useState('API');
  const [sourceConfig, setSourceConfig] = useState('{\n  "url": "https://jsonplaceholder.typicode.com/users",\n  "method": "GET"\n}');

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'DICT') {
        const res = await axios.get('/api/data');
        setDicts(res.data);
      } else {
        const res = await axios.get('/api/datasource');
        setSources(res.data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    setSelectedId(null);
    fetchData();
  }, [activeTab]);

  const handleSelectDict = (d: DataDict) => {
    setSelectedId(d.id);
    setCode(d.code);
    setName(d.name);
    setItems(d.items);
  };

  const handleSelectSource = (s: DataSource) => {
    setSelectedId(s.id);
    setSourceName(s.name);
    setSourceType(s.type);
    setSourceConfig(s.config);
  };

  const handleCreateNew = () => {
    setSelectedId(null);
    if (activeTab === 'DICT') {
      setCode('');
      setName('');
      setItems('[\n  {"label": "新选项", "value": "1"}\n]');
    } else {
      setSourceName('');
      setSourceConfig('{\n  "url": "https://api.example.com/data",\n  "method": "GET"\n}');
    }
  };

  const handleSave = async () => {
    if (activeTab === 'DICT') {
      try {
        JSON.parse(items);
      } catch (e) {
        alert("JSON 格式错误，请检查！");
        return;
      }
      try {
        if (selectedId) {
          await axios.put(`/api/data/${selectedId}`, { name, items });
        } else {
          await axios.post('/api/data', { code, name, items });
        }
        alert('保存成功!');
        fetchData();
      } catch (err: any) {
        alert('保存失败: ' + err.message);
      }
    } else {
      try {
        JSON.parse(sourceConfig);
      } catch (e) {
        alert("JSON 格式错误，请检查 API 配置！");
        return;
      }
      try {
        if (selectedId) {
          await axios.put(`/api/datasource/${selectedId}`, { name: sourceName, type: sourceType, config: sourceConfig });
        } else {
          await axios.post('/api/datasource', { name: sourceName, type: sourceType, config: sourceConfig });
        }
        alert('保存成功!');
        fetchData();
      } catch (err: any) {
        alert('保存失败: ' + err.message);
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这条数据吗？')) return;
    try {
      if (activeTab === 'DICT') {
        await axios.delete(`/api/data/${id}`);
      } else {
        await axios.delete(`/api/datasource/${id}`);
      }
      if (selectedId === id) handleCreateNew();
      fetchData();
    } catch (err: any) {
      alert('删除失败');
    }
  };

  return (
    <div className={styles.layout}>
      <div className={styles.sidebar}>
        <div className={styles.tabHeader}>
          <button className={activeTab === 'DICT' ? styles.tabActive : styles.tab} onClick={() => setActiveTab('DICT')}>静态字典</button>
          <button className={activeTab === 'API' ? styles.tabActive : styles.tab} onClick={() => setActiveTab('API')}>外部 API</button>
        </div>
        <div className={styles.sidebarHeader}>
          <h3>{activeTab === 'DICT' ? '数据字典列表' : '数据源列表'}</h3>
          <button className={styles.iconBtn} onClick={handleCreateNew}>+</button>
        </div>
        {loading ? <p className={styles.loading}>加载中...</p> : (
          <ul className={styles.list}>
            {activeTab === 'DICT' && dicts.length === 0 && <li className={styles.empty}>无数据字典</li>}
            {activeTab === 'API' && sources.length === 0 && <li className={styles.empty}>无外部数据源</li>}
            
            {activeTab === 'DICT' && dicts.map(d => (
              <li 
                key={d.id} 
                className={selectedId === d.id ? styles.activeItem : styles.item}
                onClick={() => handleSelectDict(d)}
              >
                <div>
                  <div className={styles.itemName}>{d.name}</div>
                  <div className={styles.itemCode}>{d.code}</div>
                </div>
                <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); handleDelete(d.id); }}>删除</button>
              </li>
            ))}

            {activeTab === 'API' && sources.map(s => (
              <li 
                key={s.id} 
                className={selectedId === s.id ? styles.activeItem : styles.item}
                onClick={() => handleSelectSource(s)}
              >
                <div>
                  <div className={styles.itemName}>{s.name}</div>
                  <div className={styles.itemCode}>{s.type}</div>
                </div>
                <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); handleDelete(s.id); }}>删除</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.editor}>
        <div className={styles.editorHeader}>
          <h2>{selectedId ? '编辑内容' : '新建配置'}</h2>
          <button className={styles.saveBtn} onClick={handleSave}>保存</button>
        </div>
        
        {activeTab === 'DICT' ? (
          <>
            <div className={styles.formGroup}>
              <label>标识码 (Code)</label>
              <input value={code} onChange={e => setCode(e.target.value)} disabled={!!selectedId} placeholder="例如: SYSTEM_STATUS" />
            </div>
            <div className={styles.formGroup}>
              <label>显示名称 (Name)</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="例如: 系统状态" />
            </div>
            <div className={styles.formGroup}>
              <label>字典项 JSON 配置</label>
              <textarea value={items} onChange={e => setItems(e.target.value)} className={styles.jsonEditor} />
            </div>
          </>
        ) : (
          <>
            <div className={styles.formGroup}>
              <label>数据源名称</label>
              <input value={sourceName} onChange={e => setSourceName(e.target.value)} placeholder="例如: 获取用户列表" />
            </div>
            <div className={styles.formGroup}>
              <label>请求配置 JSON</label>
              <textarea value={sourceConfig} onChange={e => setSourceConfig(e.target.value)} className={styles.jsonEditor} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
