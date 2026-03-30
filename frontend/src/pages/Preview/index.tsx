import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ComponentData } from '../../store/configStore';
import styles from './Preview.module.css';

// Context for page-wide cross-component state and event triggers
const PageStateContext = React.createContext<{
  pageState: Record<string, any>;
  setPageState: (key: string, val: any) => void;
  triggers: Record<string, number>;
  fireTrigger: (targetId: string) => void;
}>({ pageState: {}, setPageState: () => {}, triggers: {}, fireTrigger: () => {} });

// The engine component that renders a single item and fetches its data if bound
function DynamicComponent({ data }: { data: ComponentData }) {
  const { pageState, setPageState, triggers, fireTrigger } = React.useContext(PageStateContext);
  const [boundData, setBoundData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!data.dataSourceId) return;
    setLoading(true);
    try {
      // Pass the entire page state as query parameters to the backend proxy
      const res = await axios.get(`/api/datasource/proxy/${data.dataSourceId}`, {
        params: pageState
      });
      setBoundData(res.data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Initial load AND listen for targeted triggers
  useEffect(() => {
    fetchData();
  }, [data.dataSourceId, triggers[data.id]]);

  const renderContent = () => {
    if (loading) return <div className={styles.loading}>加载中...</div>;
    if (error) return <div className={styles.error}>数据加载失败: {error}</div>;

    switch (data.type) {
      case 'input':
        return (
          <input 
            type="text" 
            placeholder={data.label} 
            className={styles.compInput} 
            value={data.bindKey ? (pageState[data.bindKey] || '') : ''}
            onChange={(e) => {
              if (data.bindKey) setPageState(data.bindKey, e.target.value);
            }}
          />
        );
      case 'button':
        return (
          <button 
            className={styles.compButton}
            onClick={() => {
              if (data.actionType === 'RELOAD' && data.actionTargetId) {
                fireTrigger(data.actionTargetId);
              }
            }}
          >
            {data.label}
          </button>
        );
      case 'label':
        return <span className={styles.compLabel}>{data.label}</span>;
      case 'select':
        return (
          <select className={styles.compSelect}>
            <option value="">-- 请选择 --</option>
            {boundData && Array.isArray(boundData) ? (
              boundData.map((item: any, i) => (
                <option key={i} value={item.id || item.value || i}>
                  {item.name || item.username || item.title || item.label || `选项 ${i}`}
                </option>
              ))
            ) : (
              <option disabled>无活数据</option>
            )}
          </select>
        );
      case 'table':
        return (
          <table className={styles.compTable}>
            <thead>
              <tr>
                <th>{data.label} (由活数据驱动)</th>
              </tr>
            </thead>
            <tbody>
              {boundData && (Array.isArray(boundData) || (boundData.items && Array.isArray(boundData.items))) ? (
                (Array.isArray(boundData) ? boundData : boundData.items).slice(0, 5).map((item: any, i: number) => ( 
                  <tr key={i}>
                    <td>{JSON.stringify(item)}</td>
                  </tr>
                ))
              ) : (
                <tr><td>{boundData ? '返回的不是列表数据' : '等待数据 / 无数据'}</td></tr>
              )}
            </tbody>
          </table>
        );
      default:
        return null;
    }
  };

  return (
    <div 
      className={styles.dynamicWrapper} 
      style={{ left: data.x, top: data.y, position: 'absolute' }}
    >
      {renderContent()}
    </div>
  );
}

export default function PreviewPage() {
  const [pages, setPages] = useState<any[]>([]);
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Page-Level State and Event Trigger Management
  const [pageState, setPageStateObj] = useState<Record<string, any>>({});
  const [triggers, setTriggers] = useState<Record<string, number>>({});

  const setPageState = (key: string, val: any) => {
    setPageStateObj(prev => ({ ...prev, [key]: val }));
  };

  const fireTrigger = (targetId: string) => {
    setTriggers(prev => ({ ...prev, [targetId]: Date.now() }));
  };

  useEffect(() => {
    // Fetch all saved pages
    axios.get('/api/config')
      .then(res => {
        setPages(res.data || []);
        if (res.data && res.data.length > 0) {
          setActivePageId(res.data[0].id);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading Preview...</div>;

  const activePage = pages.find(p => p.id === activePageId);
  const components = activePage ? JSON.parse(activePage.schema) : [];

  return (
    <PageStateContext.Provider value={{ pageState, setPageState, triggers, fireTrigger }}>
      <div className={styles.previewContainer}>
        {/* Sidebar Page List */}
        <aside className={styles.pageSidebar}>
          <div className={styles.sidebarHeader}>
            <h3>📄 已发布页面</h3>
          </div>
          <ul className={styles.pageList}>
            {pages.length === 0 ? (
              <li className={styles.pageItem}>无发布页面</li>
            ) : (
              pages.map(p => (
                <li 
                  key={p.id} 
                  className={`${styles.pageItem} ${activePageId === p.id ? styles.pageItemActive : ''}`}
                  onClick={() => {
                    setActivePageId(p.id);
                    setPageStateObj({}); // Clear state on page switch
                    setTriggers({});
                  }}
                >
                  {p.name}
                </li>
              ))
            )}
          </ul>
        </aside>

        {/* Main Preview Component */}
        <main className={styles.previewMain}>
          <header className={styles.header}>
            <h2>👁️ 运行态引擎预览 - {activePage?.name || '未选择'}</h2>
            <p>此页面呈现的是根据静态配置 JSON + 数据源动态绑定后直接生成的真实运行页面。</p>
          </header>
          
          <div className={styles.canvasArea}>
            {components.length === 0 ? (
              <p style={{ padding: 20 }}>画布为空，该页面无内容。</p>
            ) : (
              components.map((comp: ComponentData) => <DynamicComponent key={comp.id} data={comp} />)
            )}
          </div>
        </main>
      </div>
    </PageStateContext.Provider>
  );
}
