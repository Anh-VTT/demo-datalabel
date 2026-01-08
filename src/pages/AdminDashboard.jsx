import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import storage from '../services/storage';
import { generateId, formatDate, isValidEmail } from '../utils/helpers';

const AdminDashboard = () => {
    const { currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [activityLogs, setActivityLogs] = useState([]);
    const [showUserModal, setShowUserModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [activeTab, setActiveTab] = useState('users');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setUsers(storage.getUsers());
        setActivityLogs(storage.getActivityLogs());
    };

    const handleDeleteUser = (userId) => {
        if (userId === currentUser.id) {
            alert('Không thể xóa tài khoản đang đăng nhập');
            return;
        }

        if (confirm('Bạn có chắc chắn muốn xóa người dùng này?')) {
            storage.deleteUser(userId);
            storage.addActivityLog({
                id: generateId(),
                userId: currentUser.id,
                action: 'user_deleted',
                description: `Xóa người dùng`,
                timestamp: new Date().toISOString()
            });
            loadData();
        }
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setShowUserModal(true);
    };

    const handleCreateUser = () => {
        setEditingUser(null);
        setShowUserModal(true);
    };

    const getStats = () => {
        const projects = storage.getProjects();
        const tasks = storage.getTasks();
        const annotations = storage.getAnnotations();

        return {
            totalUsers: users.length,
            totalProjects: projects.length,
            totalTasks: tasks.length,
            totalAnnotations: annotations.length,
            activeProjects: projects.filter(p => p.status === 'active').length
        };
    };

    const stats = getStats();

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1>Bảng điều khiển Quản trị viên</h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Quản lý người dùng và cấu hình hệ thống
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                    <div className="stat-label">Tổng người dùng</div>
                    <div className="stat-value">{stats.totalUsers}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Dự án hoạt động</div>
                    <div className="stat-value">{stats.activeProjects}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Tổng nhiệm vụ</div>
                    <div className="stat-value">{stats.totalTasks}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Tổng annotations</div>
                    <div className="stat-value">{stats.totalAnnotations}</div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{
                borderBottom: '2px solid var(--border-color)',
                marginBottom: '2rem'
            }}>
                <div style={{ display: 'flex', gap: '2rem' }}>
                    {['users', 'logs'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                padding: '1rem',
                                background: 'none',
                                border: 'none',
                                borderBottom: activeTab === tab ? '2px solid var(--primary-500)' : '2px solid transparent',
                                color: activeTab === tab ? 'var(--primary-500)' : 'var(--text-secondary)',
                                fontWeight: activeTab === tab ? 600 : 400,
                                cursor: 'pointer',
                                marginBottom: '-2px'
                            }}
                        >
                            {tab === 'users' ? 'Quản lý người dùng' : 'Nhật ký hoạt động'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Users Tab */}
            {activeTab === 'users' && (
                <div className="card">
                    <div className="card-header">
                        <div>
                            <h3 className="card-title">Người dùng</h3>
                            <p className="card-description">Quản lý tài khoản người dùng trong hệ thống</p>
                        </div>
                        <button className="btn btn-primary" onClick={handleCreateUser}>
                            + Thêm người dùng
                        </button>
                    </div>

                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Tên</th>
                                    <th>Email</th>
                                    <th>Vai trò</th>
                                    <th>Ngày tạo</th>
                                    <th>Đăng nhập cuối</th>
                                    <th>Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.id}>
                                        <td>{user.name}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <span className={`badge badge-${user.role === 'admin' ? 'error' :
                                                    user.role === 'manager' ? 'primary' :
                                                        user.role === 'reviewer' ? 'warning' : 'success'
                                                }`}>
                                                {user.role === 'admin' ? 'Admin' :
                                                    user.role === 'manager' ? 'Manager' :
                                                        user.role === 'reviewer' ? 'Reviewer' : 'Annotator'}
                                            </span>
                                        </td>
                                        <td>{formatDate(user.createdAt)}</td>
                                        <td>{user.lastLogin ? formatDate(user.lastLogin) : 'Chưa đăng nhập'}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => handleEditUser(user)}
                                                >
                                                    Sửa
                                                </button>
                                                {user.id !== currentUser.id && (
                                                    <button
                                                        className="btn btn-error btn-sm"
                                                        onClick={() => handleDeleteUser(user.id)}
                                                    >
                                                        Xóa
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Activity Logs Tab */}
            {activeTab === 'logs' && (
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Nhật ký hoạt động</h3>
                        <p className="card-description">Theo dõi các hoạt động trong hệ thống</p>
                    </div>

                    <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                        {activityLogs.map(log => {
                            const user = storage.getUserById(log.userId);
                            return (
                                <div key={log.id} style={{
                                    padding: '1rem',
                                    borderBottom: '1px solid var(--border-color)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: 500, marginBottom: '0.25rem' }}>
                                            {log.description}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                            {user?.name || 'System'} • {formatDate(log.timestamp)}
                                        </div>
                                    </div>
                                    <span className={`badge badge-${log.action.includes('approved') ? 'success' :
                                            log.action.includes('rejected') ? 'error' :
                                                log.action.includes('created') ? 'primary' : 'gray'
                                        }`}>
                                        {log.action}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* User Modal */}
            {showUserModal && (
                <UserModal
                    user={editingUser}
                    onClose={() => {
                        setShowUserModal(false);
                        setEditingUser(null);
                    }}
                    onSave={() => {
                        loadData();
                        setShowUserModal(false);
                        setEditingUser(null);
                    }}
                />
            )}
        </div>
    );
};

// User Modal Component
const UserModal = ({ user, onClose, onSave }) => {
    const { currentUser } = useAuth();
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        password: '',
        role: user?.role || 'annotator'
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!isValidEmail(formData.email)) {
            alert('Email không hợp lệ');
            return;
        }

        if (user) {
            // Update existing user
            const updates = { ...formData };
            if (!formData.password) {
                delete updates.password;
            }
            storage.updateUser(user.id, updates);

            storage.addActivityLog({
                id: generateId(),
                userId: currentUser.id,
                action: 'user_updated',
                description: `Cập nhật thông tin người dùng ${formData.name}`,
                timestamp: new Date().toISOString()
            });
        } else {
            // Create new user
            const newUser = {
                id: generateId(),
                ...formData,
                createdAt: new Date().toISOString(),
                stats: {}
            };
            storage.addUser(newUser);

            storage.addActivityLog({
                id: generateId(),
                userId: currentUser.id,
                action: 'user_created',
                description: `Tạo người dùng mới ${formData.name}`,
                timestamp: new Date().toISOString()
            });
        }

        onSave();
    };

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">{user ? 'Sửa người dùng' : 'Thêm người dùng'}</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Tên *</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email *</label>
                            <input
                                type="email"
                                className="form-input"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                Mật khẩu {user ? '(để trống nếu không đổi)' : '*'}
                            </label>
                            <input
                                type="password"
                                className="form-input"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required={!user}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Vai trò *</label>
                            <select
                                className="form-select"
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                required
                            >
                                <option value="annotator">Annotator (Người gán nhãn)</option>
                                <option value="reviewer">Reviewer (Kiểm duyệt viên)</option>
                                <option value="manager">Manager (Quản lý dự án)</option>
                                <option value="admin">Admin (Quản trị viên)</option>
                            </select>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Hủy
                        </button>
                        <button type="submit" className="btn btn-primary">
                            {user ? 'Cập nhật' : 'Tạo mới'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminDashboard;
