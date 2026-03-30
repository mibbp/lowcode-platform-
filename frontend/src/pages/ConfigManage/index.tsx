import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragEndEvent,
  DragOverlay,
  Active,
  useSensor,
  useSensors,
  PointerSensor,
} from '@dnd-kit/core';
import { v4 as uuidv4 } from 'uuid';
import { useConfigStore, ComponentData, ComponentType } from '../../store/configStore';
import styles from './ConfigManage.module.css';
import classNames from 'classnames';

interface DataSource {
  id: string;
  name: string;
  type: string;
}

// --- DnD Core Implementations ---
function PaletteItem({ id, label, icon }: { id: string; label: string; icon: string }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${id}`,
    data: { type: id, isPalette: true, label },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={classNames(styles.paletteItem, { [styles.dragging]: isDragging })}
    >
      <span className={styles.icon}>{icon}</span>
      {label}
    </div>
  );
}

function CanvasItem({ data }: { data: ComponentData }) {
  const { updateComponent, selectComponent, selectedId } = useConfigStore();
  
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: data.id,
    data: { isCanvasItem: true },
  });

  const isSelected = selectedId === data.id;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectComponent(data.id);
  };

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={handleClick}
      className={classNames(styles.canvasItem, {
        [styles.selected]: isSelected,
        [styles.dragging]: isDragging,
      })}
      style={{ left: data.x, top: data.y, position: 'absolute' }}
    >
      {data.type === 'input' && <input type="text" placeholder={data.label} readOnly />}
      {data.type === 'button' && <button>{data.label}</button>}
      {data.type === 'label' && <span>{data.label}</span>}
      {data.type === 'table' && <div className={styles.mockTable}><div className={styles.mockTh}>{data.label}</div><div className={styles.mockTd}>Data</div></div>}
      {data.type === 'select' && <select disabled><option>{data.label}</option></select>}
    </div>
  );
}

function Canvas() {
  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas',
  });
  const { components, selectComponent } = useConfigStore();

  return (
    <div
      ref={setNodeRef}
      className={classNames(styles.canvas, { [styles.canvasDropZone]: isOver })}
      onClick={() => selectComponent(null)}
    >
      {components.map((comp) => (
        <CanvasItem key={comp.id} data={comp} />
      ))}
    </div>
  );
}

function PropertiesPanel({ dataSources }: { dataSources: DataSource[] }) {
  const { components, selectedId, updateComponent } = useConfigStore();
  const selected = components.find(c => c.id === selectedId);

  if (!selected) {
    return <div className={styles.propertiesPanel}><p className={styles.emptyText}>请在画布中选中组件</p></div>;
  }

  return (
    <div className={styles.propertiesPanel}>
      <h3>属性配置</h3>
      <div className={styles.propGroup}>
        <label>标签文本 (Label)</label>
        <input
          value={selected.label}
          onChange={(e) => updateComponent(selected.id, { label: e.target.value })}
        />
      </div>
      <div className={styles.propGroup}>
        <label>X 坐标</label>
        <input
          type="number"
          value={selected.x}
          onChange={(e) => updateComponent(selected.id, { x: parseInt(e.target.value) || 0 })}
        />
      </div>
      <div className={styles.propGroup}>
        <label>Y 坐标</label>
        <input
          type="number"
          value={selected.y}
          onChange={(e) => updateComponent(selected.id, { y: parseInt(e.target.value) || 0 })}
        />
      </div>
      
      {(selected.type === 'table' || selected.type === 'select' || selected.type === 'input') && (
        <div className={styles.propGroup}>
          <label>绑定外部数据源 (Data Source)</label>
          <select 
            value={selected.dataSourceId || ''} 
            onChange={(e) => updateComponent(selected.id, { dataSourceId: e.target.value })}
          >
            <option value="">-- 不绑定 (静态) --</option>
            {dataSources.map(ds => (
              <option key={ds.id} value={ds.id}>{ds.name} ({ds.type})</option>
            ))}
          </select>
        </div>
      )}

      {selected.type === 'input' && (
        <div className={styles.propGroup}>
          <label>状态绑定键 (Bind Key)</label>
          <input 
            value={selected.bindKey || ''} 
            onChange={(e) => updateComponent(selected.id, { bindKey: e.target.value })} 
            placeholder="如: keyword"
          />
        </div>
      )}

      {selected.type === 'button' && (
        <>
          <div className={styles.propGroup}>
            <label>点击动作类型 (Action)</label>
            <select 
              value={selected.actionType || ''} 
              onChange={(e) => updateComponent(selected.id, { actionType: e.target.value as any })}
            >
              <option value="">-- 无动作 --</option>
              <option value="RELOAD">重新加载组件数据</option>
            </select>
          </div>
          {selected.actionType === 'RELOAD' && (
            <div className={styles.propGroup}>
              <label>目标组件 ID (Target ID)</label>
              <select 
                value={selected.actionTargetId || ''} 
                onChange={(e) => updateComponent(selected.id, { actionTargetId: e.target.value })}
              >
                <option value="">-- 请选择目标 --</option>
                {components.filter(c => c.id !== selected.id && c.dataSourceId).map(c => (
                  <option key={c.id} value={c.id}>
                    [{c.type.toUpperCase()}] {c.label} ({c.id.slice(0, 4)})
                  </option>
                ))}
              </select>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// --- Main Page ---
export default function ConfigManage() {
  const { addComponent, components, updateComponent, setComponents, selectComponent } = useConfigStore();
  const [activeDragItem, setActiveDragItem] = useState<Active | null>(null);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [currentPageId, setCurrentPageId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    axios.get('/api/datasource').then(res => setDataSources(res.data)).catch(console.error);
    axios.get('/api/config').then(res => setPages(res.data)).catch(console.error);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // drag at least 5px to be considered a drag, otherwise it's a click
      },
    })
  );

  const handleDragStart = (e: any) => {
    setActiveDragItem(e.active);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragItem(null);
    const { active, over, delta } = event;

    if (!over) return; // Dropped outside valid droppable

    // 1. Dropping a NEW item from Palette to Canvas
    if (active.data.current?.isPalette && over.id === 'canvas') {
      // Basic bounding box estimation (in real app, use ref bounding client rects)
      const x = Math.max(0, event.delta.x - 200); // offset palette width roughly
      const y = Math.max(0, event.delta.y - 100); // offset header roughly

      addComponent({
        id: uuidv4(),
        type: active.data.current.type as ComponentType,
        label: active.data.current.label,
        x: Math.max(x, 50), // prevent hiding offscreen
        y: Math.max(y, 50)
      });
    }
    
    // 2. Moving an EXISTING item over the Canvas
    if (active.data.current?.isCanvasItem) {
      const comp = components.find(c => c.id === active.id);
      if (comp) {
        updateComponent(comp.id, {
          x: Math.max(0, comp.x + delta.x),
          y: Math.max(0, comp.y + delta.y)
        });
      }
    }
  };

  const handlePageSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setCurrentPageId(id);
    selectComponent(null);
    if (!id) {
      setComponents([]);
      return;
    }
    const page = pages.find(p => p.id === id);
    if (page) {
      try { setComponents(JSON.parse(page.schema)); } catch(e) { setComponents([]); }
    }
  };

  const saveConfig = async () => {
    try {
      if (currentPageId) {
        await axios.put(`/api/config/${currentPageId}`, {
          schema: JSON.stringify(components)
        });
        setToastMessage('✅ 更新成功！配置已更新。');
      } else {
        const name = prompt("请输入新发布的页面名称", "新建可视化大屏");
        if (!name) return; // Cancelled
        const res = await axios.post('/api/config', {
          name,
          type: 'DASHBOARD',
          schema: JSON.stringify(components)
        });
        setCurrentPageId(res.data.id);
        setPages(prev => [res.data, ...prev]);
        setToastMessage('✅ 保存成功！新页面已进入发布列表。');
      }
      setTimeout(() => setToastMessage(null), 3000);
    } catch(err: any) {
      console.error("Save Error: ", err);
      setToastMessage('❌ 保存失败! ' + (err.response?.data?.error || err.message));
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className={styles.layout}>
        {/* Left: Material Palette */}
        <aside className={styles.materials}>
          <h3>组件物料库</h3>
          <div className={styles.paletteGrid}>
            <PaletteItem id="input" label="输入框" icon="⌨️" />
            <PaletteItem id="button" label="主色按钮" icon="🔘" />
            <PaletteItem id="label" label="文本标签" icon="📝" />
            <PaletteItem id="table" label="数据表格" icon="🗂️" />
            <PaletteItem id="select" label="下拉选框" icon="🔽" />
          </div>
        </aside>

        {/* Center: Canvas Workspace */}
        <section className={styles.workspace}>
          <div className={styles.workspaceHeader}>
            <div className={styles.headerControls}>
              <span style={{ fontSize: 14, fontWeight: 'bold' }}>当前编辑：</span>
              <select value={currentPageId || ''} onChange={handlePageSelect} className={styles.pageSelect}>
                <option value="">➕ [新建空白页面]</option>
                {pages.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <button className={styles.saveBtn} onClick={saveConfig}>保存发布</button>
          </div>
          <div className={styles.canvasContainer}>
             <Canvas />
          </div>
        </section>

        {/* Right: Properties */}
        <PropertiesPanel dataSources={dataSources} />
        
        {/* Drag Overlay for smooth previews */}
        <DragOverlay>
           {activeDragItem ? (
             <div className={styles.dragOverlayPlaceholder}>
               移动中...
             </div>
           ) : null}
        </DragOverlay>

        {/* Global Toast */}
        {toastMessage && (
          <div className={styles.toastMessage}>
            {toastMessage}
          </div>
        )}
      </div>
    </DndContext>
  );
}
