import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const LoginPage = () => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const demoAccounts = [
        { role: 'Admin', email: 'admin@datalabel.com', password: 'admin123' },
        { role: 'Manager', email: 'manager@datalabel.com', password: 'manager123' },
        { role: 'Reviewer', email: 'reviewer@datalabel.com', password: 'reviewer123' },
        { role: 'Annotator', email: 'annotator@datalabel.com', password: 'annotator123' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDemoLogin = (demoEmail, demoPassword) => {
        setEmail(demoEmail);
        setPassword(demoPassword);
        setTimeout(() => {
            login(demoEmail, demoPassword).catch(err => setError(err.message));
        }, 100);
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, hsl(250, 75%, 55%), hsl(320, 85%, 60%))',
            padding: '2rem'
        }}>
            <div className="card" style={{
                maxWidth: '500px',
                width: '100%',
                background: 'var(--glass-bg)',
                backdropFilter: 'blur(20px)',
                border: '1px solid var(--glass-border)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div className="logo" style={{
                        justifyContent: 'center',
                        marginBottom: '1rem',
                        fontSize: '2rem'
                    }}>
                        <div className="logo-icon" style={{
                            width: '60px',
                            height: '60px',
                            fontSize: '1.5rem'
                        }}>
                            DL
                        </div>
                    </div>
                    <h1 style={{ marginBottom: '0.5rem' }}>DataLabel Pro</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Hệ thống hỗ trợ gán nhãn dữ liệu
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="email@example.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Mật khẩu</label>
                        <input
                            type="password"
                            className="form-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    {error && (
                        <div style={{
                            padding: '0.75rem',
                            background: 'hsl(0, 84%, 95%)',
                            color: 'hsl(0, 84%, 40%)',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1rem',
                            fontSize: '0.875rem'
                        }}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                    </button>
                </form>

                <div style={{
                    marginTop: '2rem',
                    paddingTop: '2rem',
                    borderTop: '1px solid var(--border-color)'
                }}>
                    <p style={{
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)',
                        marginBottom: '1rem',
                        textAlign: 'center'
                    }}>
                        Tài khoản demo:
                    </p>
                    <div className="grid grid-cols-2" style={{ gap: '0.5rem' }}>
                        {demoAccounts.map((account) => (
                            <button
                                key={account.role}
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleDemoLogin(account.email, account.password)}
                                style={{ fontSize: '0.75rem' }}
                            >
                                {account.role}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
