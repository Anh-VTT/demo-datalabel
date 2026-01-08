import React from 'react';

const Header = ({ user, onLogout, theme, onToggleTheme }) => {
    const getRoleDisplay = (role) => {
        const roles = {
            admin: 'Quản trị viên',
            manager: 'Quản lý dự án',
            reviewer: 'Kiểm duyệt viên',
            annotator: 'Người gán nhãn'
        };
        return roles[role] || role;
    };

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <header className="app-header">
            <div className="header-content">
                <div className="logo">
                    <div className="logo-icon">DL</div>
                    <span>DataLabel Pro</span>
                </div>

                <div className="user-menu">
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        marginRight: '1rem'
                    }}>
                        <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                            {user.name}
                        </span>
                        <span style={{
                            fontSize: '0.75rem',
                            color: 'var(--text-secondary)'
                        }}>
                            {getRoleDisplay(user.role)}
                        </span>
                    </div>

                    <button
                        className="btn btn-icon btn-ghost"
                        onClick={onToggleTheme}
                        title="Chuyển chế độ sáng/tối"
                    >
                        <span style={{ fontSize: '1.25rem' }}>
                            {theme === 'light' ? '🌙' : '☀️'}
                        </span>
                    </button>

                    <div className="user-avatar" title={user.name}>
                        <span>{getInitials(user.name)}</span>
                    </div>

                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={onLogout}
                    >
                        Đăng xuất
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
