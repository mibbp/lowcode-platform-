import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { LayoutGrid, Database, Shield, GitMerge, Clock, ChevronLeft, ChevronRight, Moon, Sun, Monitor, Play } from 'lucide-react';
import styles from './Layout.module.css';
import classNames from 'classnames';

const NAVIGATION = [
  { name: '首页', path: '/', icon: Monitor },
  { name: '配置管理', path: '/config', icon: LayoutGrid },
  { name: '数据管理', path: '/data', icon: Database },
  { name: '权限管理', path: '/permission', icon: Shield },
  { name: '流程管理', path: '/process', icon: GitMerge },
  { name: '定时管理', path: '/task', icon: Clock },
  { name: '页面预览', path: '/preview', icon: Play },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  return (
    <div className={styles.container}>
      {/* Sidebar */}
      <aside className={classNames(styles.sidebar, { [styles.collapsed]: collapsed })}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>LQ</div>
          {!collapsed && <span className={styles.logoText}>Low-Code</span>}
        </div>
        
        <nav className={styles.nav}>
          {NAVIGATION.map((item) => (
            <NavLink 
              key={item.path} 
              to={item.path} 
              className={({ isActive }) => classNames(styles.navItem, { [styles.active]: isActive })}
              title={collapsed ? item.name : undefined}
            >
              <item.icon size={20} className={styles.icon} />
              {!collapsed && <span className={styles.navText}>{item.name}</span>}
            </NavLink>
          ))}
        </nav>
        
        <div className={styles.sidebarFooter}>
          <button className={styles.iconBtn} onClick={toggleTheme} title="Toggle Theme">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <button className={styles.iconBtn} onClick={() => setCollapsed(!collapsed)} title="Collapse Sidebar">
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.breadcrumb}>平台应用</div>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.userProfile}>
              <div className={styles.avatar}>{user?.name ? user.name.charAt(0).toUpperCase() : 'U'}</div>
              <span className={styles.username}>{user?.name || 'Guest'}</span>
              <button 
                onClick={() => { logout(); navigate('/login'); }} 
                style={{ marginLeft: 16, border: 'none', background: 'transparent', cursor: 'pointer', color: '#e11d48', fontWeight: 'bold' }}
              >
                退出登录
              </button>
            </div>
          </div>
        </header>

        <div className={styles.content}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
