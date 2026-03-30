import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './PermissionManage.module.css';

interface User {
  id: string;
  username: string;
  name: string;
  createdAt: string;
}

export default function PermissionManage() {
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'departments'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/permission/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>权限管理 (Permission Management)</h2>
        <div className={styles.tabs}>
          <button 
            className={activeTab === 'users' ? styles.activeTab : styles.tab} 
            onClick={() => setActiveTab('users')}
          >
            用户管理
          </button>
          <button 
            className={activeTab === 'roles' ? styles.activeTab : styles.tab} 
            onClick={() => setActiveTab('roles')}
          >
            角色管理
          </button>
          <button 
            className={activeTab === 'departments' ? styles.activeTab : styles.tab} 
            onClick={() => setActiveTab('departments')}
          >
            部门管理
          </button>
        </div>
      </div>

      <div className={styles.content}>
        {activeTab === 'users' && (
          <div className={styles.panel}>
            <div className={styles.toolbar}>
              <button className={styles.primaryBtn} onClick={() => alert('New User Modal')}>添加用户</button>
            </div>
            {loading ? <p>Loading...</p> : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>用户名</th>
                    <th>姓名</th>
                    <th>创建时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr><td colSpan={4} className={styles.empty}>暂无数据</td></tr>
                  ) : (
                    users.map(u => (
                      <tr key={u.id}>
                        <td>{u.username}</td>
                        <td>{u.name}</td>
                        <td>{new Date(u.createdAt).toLocaleString()}</td>
                        <td>
                          <button className={styles.linkBtn}>编辑</button>
                          <button className={styles.linkBtn}>删除</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Roles Panel Placeholder */}
        {activeTab === 'roles' && (
           <div className={styles.panel}><p>正在加载角色数据...</p></div>
        )}

        {/* Departments Panel Placeholder */}
        {activeTab === 'departments' && (
           <div className={styles.panel}><p>组织架构树形图即将呈现...</p></div>
        )}
      </div>
    </div>
  );
}
