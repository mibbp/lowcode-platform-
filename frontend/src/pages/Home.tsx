import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutGrid, Database, Clock, Zap, ArrowUpRight, Plus, Eye } from 'lucide-react';
import styles from './Home.module.css';

export default function Home() {
  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div className={styles.welcome}>
          <h1>工作台 <span>Workspace</span></h1>
          <p>欢迎回来，系统运行状态良好，今日已有 12 个任务自动完成。</p>
        </div>
        <NavLink to="/config" className={styles.quickAction}>
          <Plus size={18} /> 新建页面
        </NavLink>
      </header>

      <section className={styles.bentoGrid}>
        {/* Large Feature Card */}
        <div className={`${styles.card} ${styles.mainCard} bento-card`}>
          <div className={styles.cardHeader}>
            <Zap className={styles.iconPrimary} />
            <span className={styles.chip}>实时状态</span>
          </div>
          <div className={styles.cardContent}>
            <h2>低代码引擎已就绪</h2>
            <p>基于 2026 渲染内核，支持多维数据透视与实时热更新。</p>
            <div className={styles.metrics}>
              <div className={styles.metricItem}>
                <span className={styles.val}>99.9%</span>
                <span className={styles.label}>运行稳定性</span>
              </div>
              <div className={styles.metricItem}>
                <span className={styles.val}>24ms</span>
                <span className={styles.label}>平均响应</span>
              </div>
            </div>
          </div>
          <NavLink to="/preview" className={styles.cardLink}>
            查看大盘 <ArrowUpRight size={16} />
          </NavLink>
        </div>

        {/* Square App Card */}
        <div className={`${styles.card} ${styles.subCard} bento-card`}>
          <div className={styles.cardHeader}>
            <LayoutGrid className={styles.iconSecondary} />
          </div>
          <h3>配置管理</h3>
          <p>拖拽式组件化开发</p>
          <NavLink to="/config" className={styles.cardBtn}>
            进入设计器
          </NavLink>
        </div>

        {/* Square Data Card */}
        <div className={`${styles.card} ${styles.subCard} bento-card`}>
          <div className={styles.cardHeader}>
            <Database className={styles.iconSecondary} />
          </div>
          <h3>数据治理</h3>
          <p>整合 20+ 外部数据源</p>
          <NavLink to="/data" className={styles.cardBtn}>
            管理源
          </NavLink>
        </div>

        {/* Wide Task Card */}
        <div className={`${styles.card} ${styles.wideCard} bento-card`}>
          <div className={styles.cardHeader}>
            <Clock className={styles.iconThird} />
            <h3>后台自动流</h3>
          </div>
          <ul className={styles.taskList}>
            <li>
              <span className={styles.taskStatus}>[SUCCESS]</span>
              <span className={styles.taskName}>同步财务日报</span>
              <span className={styles.taskTime}>10:00 AM</span>
            </li>
            <li>
              <span className={styles.taskStatus}>[SUCCESS]</span>
              <span className={styles.taskName}>备份核心数据库</span>
              <span className={styles.taskTime}>02:00 AM</span>
            </li>
          </ul>
          <NavLink to="/task" className={styles.cardLink}>
            任务日志 <ArrowUpRight size={16} />
          </NavLink>
        </div>

        {/* Preview Card */}
        <div className={`${styles.card} ${styles.accentCard} bento-card`}>
          <div className={styles.cardHeader}>
            <Eye className={styles.iconAccent} />
          </div>
          <h3>即时预览功能已升级</h3>
          <p>支持移动端模拟与断点调试。</p>
        </div>
      </section>
    </div>
  );
}
