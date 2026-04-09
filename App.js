// client/src/App.js
import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import axios from 'axios';
import './styles/globals.css';
import './styles/darkMode.css';

// Context
const AuthContext = createContext();
const useAuth = () => useContext(AuthContext);

// API Configuration
const API_URL = 'http://localhost:5002/api';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// ========== LOADING SPINNER ==========
const LoadingSpinner = () => (
    <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Loading...</p>
    </div>
);

// ========== TOAST NOTIFICATION ==========
const ToastNotification = ({ message, type, onClose }) => {
    React.useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);
    return <div className={`toast-notification ${type}`}>{message}</div>;
};

// ========== FIXED INVESTMENT CHART COMPONENT ==========
const InvestmentChart = ({ investments }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        // Skip if no investments
        if (!investments || investments.length === 0) return;

        // Cleanup function to destroy existing chart
        const destroyChart = () => {
            if (chartInstance.current) {
                try {
                    chartInstance.current.destroy();
                } catch (e) {
                    console.warn('Chart destruction error:', e);
                }
                chartInstance.current = null;
            }
        };

        // Destroy any existing chart
        destroyChart();

        // Small delay to ensure canvas is clean
        const timer = setTimeout(() => {
            if (!chartRef.current) return;
            
            const ctx = chartRef.current.getContext('2d');
            if (!ctx) return;

            import('chart.js/auto').then((Chart) => {
                // Double-check canvas is still available
                if (!chartRef.current) return;
                
                const labels = investments.map(inv => inv.name);
                const investmentValues = investments.map(inv => inv.quantity * inv.purchasePrice);
                const currentValues = investments.map(inv => inv.quantity * inv.currentPrice);

                chartInstance.current = new Chart.default(ctx, {
                    type: 'bar',
                    data: {
                        labels: labels,
                        datasets: [
                            { 
                                label: 'Investment Value', 
                                data: investmentValues, 
                                backgroundColor: 'rgba(99, 102, 241, 0.7)',
                                borderColor: 'rgb(99, 102, 241)',
                                borderWidth: 2,
                                borderRadius: 8
                            },
                            { 
                                label: 'Current Value', 
                                data: currentValues, 
                                backgroundColor: 'rgba(16, 185, 129, 0.7)',
                                borderColor: 'rgb(16, 185, 129)',
                                borderWidth: 2,
                                borderRadius: 8
                            }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'top' },
                            tooltip: { 
                                callbacks: { 
                                    label: (ctx) => `₹${ctx.raw.toLocaleString('en-IN')}` 
                                } 
                            }
                        },
                        scales: { 
                            y: { 
                                ticks: { 
                                    callback: (value) => '₹' + (value / 1000).toFixed(0) + 'k' 
                                } 
                            } 
                        }
                    }
                });
            }).catch(err => console.error('Chart loading error:', err));
        }, 50);

        return () => {
            clearTimeout(timer);
            destroyChart();
        };
    }, [investments]);

    if (!investments || investments.length === 0) {
        return <div className="chart-empty"><p>Add investments to see chart</p></div>;
    }

    return <canvas ref={chartRef} style={{ width: '100%', height: '100%' }}></canvas>;
};

// ========== FIXED ALLOCATION CHART COMPONENT ==========
const AllocationChart = ({ investments }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (!investments || investments.length === 0) return;

        const destroyChart = () => {
            if (chartInstance.current) {
                try {
                    chartInstance.current.destroy();
                } catch (e) {
                    console.warn('Chart destruction error:', e);
                }
                chartInstance.current = null;
            }
        };

        destroyChart();

        const timer = setTimeout(() => {
            if (!chartRef.current) return;
            
            const ctx = chartRef.current.getContext('2d');
            if (!ctx) return;

            const allocation = {};
            investments.forEach(inv => {
                const type = inv.type.replace('_', ' ').toUpperCase();
                allocation[type] = (allocation[type] || 0) + (inv.quantity * inv.currentPrice);
            });

            import('chart.js/auto').then((Chart) => {
                if (!chartRef.current) return;
                
                chartInstance.current = new Chart.default(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: Object.keys(allocation),
                        datasets: [{ 
                            data: Object.values(allocation), 
                            backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec489a', '#06b6d4'],
                            borderWidth: 0,
                            hoverOffset: 15
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'right' },
                            tooltip: { 
                                callbacks: { 
                                    label: (ctx) => `${ctx.label}: ₹${ctx.raw.toLocaleString('en-IN')}` 
                                } 
                            }
                        },
                        cutout: '60%'
                    }
                });
            }).catch(err => console.error('Chart loading error:', err));
        }, 50);

        return () => {
            clearTimeout(timer);
            destroyChart();
        };
    }, [investments]);

    if (!investments || investments.length === 0) {
        return <div className="chart-empty"><p>Add investments to see allocation</p></div>;
    }

    return <canvas ref={chartRef} style={{ width: '100%', height: '100%' }}></canvas>;
};

// ========== LOGIN COMPONENT ==========
const Login = ({ onSwitch }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="auth-icon">📈</span>
                    <h2>Investment Portfolio Tracker</h2>
                    <p>Login to your account</p>
                </div>
                {error && <div className="error-message">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading} />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading} />
                    </div>
                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? 'Please wait...' : 'Login'}
                    </button>
                </form>
                <div className="auth-footer">
                    <p>Don't have an account? <button onClick={onSwitch} className="switch-btn">Register</button></p>
                </div>
            </div>
        </div>
    );
};

// ========== REGISTER COMPONENT ==========
const Register = ({ onSwitch }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(name, email, password);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="auth-icon">📈</span>
                    <h2>Investment Portfolio Tracker</h2>
                    <p>Create a new account</p>
                </div>
                {error && <div className="error-message">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required disabled={loading} />
                    </div>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading} />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading} minLength="6" />
                    </div>
                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? 'Please wait...' : 'Register'}
                    </button>
                </form>
                <div className="auth-footer">
                    <p>Already have an account? <button onClick={onSwitch} className="switch-btn">Login</button></p>
                </div>
            </div>
        </div>
    );
};

// ========== ADD INVESTMENT MODAL ==========
const AddInvestmentModal = ({ onClose, onAdd }) => {
    const [formData, setFormData] = useState({
        name: '', type: 'stock', quantity: '', purchasePrice: '', currentPrice: '', purchaseDate: new Date().toISOString().split('T')[0]
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await onAdd({
            ...formData,
            quantity: Number(formData.quantity),
            purchasePrice: Number(formData.purchasePrice),
            currentPrice: Number(formData.currentPrice)
        });
        setLoading(false);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add New Investment</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <input type="text" placeholder="Investment Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                        <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                            <option value="stock">Stock</option>
                            <option value="mutual_fund">Mutual Fund</option>
                            <option value="crypto">Cryptocurrency</option>
                            <option value="etf">ETF</option>
                            <option value="bond">Bond</option>
                        </select>
                    </div>
                    <div className="form-row">
                        <input type="number" placeholder="Quantity" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} required />
                        <input type="number" placeholder="Purchase Price (₹)" value={formData.purchasePrice} onChange={(e) => setFormData({...formData, purchasePrice: e.target.value})} required />
                    </div>
                    <div className="form-row">
                        <input type="number" placeholder="Current Price (₹)" value={formData.currentPrice} onChange={(e) => setFormData({...formData, currentPrice: e.target.value})} required />
                        <input type="date" value={formData.purchaseDate} onChange={(e) => setFormData({...formData, purchaseDate: e.target.value})} required />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Adding...' : 'Add Investment'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ========== DASHBOARD COMPONENT ==========
const Dashboard = () => {
    const { user, logout } = useAuth();
    const [investments, setInvestments] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const [toast, setToast] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const [investmentsRes, summaryRes] = await Promise.all([
                axios.get(`${API_URL}/investments`, { headers }),
                axios.get(`${API_URL}/investments/summary/stats`, { headers })
            ]);
            setInvestments(investmentsRes.data.data || []);
            setSummary(summaryRes.data.data);
        } catch (error) {
            console.error('Error:', error);
            if (error.response?.status === 401) logout();
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [refreshKey]);

    const handleAddInvestment = async (formData) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/investments`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRefreshKey(prev => prev + 1);
            setShowAddModal(false);
            showToast('Investment added successfully!', 'success');
        } catch (error) {
            showToast('Failed to add investment', 'error');
        }
    };

    const handleDeleteInvestment = async (id) => {
        if (window.confirm('Are you sure you want to delete this investment?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`${API_URL}/investments/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setRefreshKey(prev => prev + 1);
                showToast('Investment deleted successfully!', 'success');
            } catch (error) {
                showToast('Failed to delete investment', 'error');
            }
        }
    };

    // Calculate performers
    const getPerformers = () => {
        if (!investments.length) return null;
        let best = { name: '', return: -Infinity };
        let worst = { name: '', return: Infinity };
        investments.forEach(inv => {
            const returnPct = ((inv.currentPrice - inv.purchasePrice) / inv.purchasePrice) * 100;
            if (returnPct > best.return) best = { name: inv.name, return: returnPct };
            if (returnPct < worst.return) worst = { name: inv.name, return: returnPct };
        });
        return { best, worst };
    };

    const performers = getPerformers();

    if (loading) {
        return <div className="loading-screen"><LoadingSpinner /></div>;
    }

    return (
        <div className="dashboard">
            <nav className="navbar">
                <div className="logo">
                    <span className="logo-icon">📈</span>
                    <h1>Investment Portfolio Tracker</h1>
                </div>
                <div className="user-info">
                    <span>👋 Welcome, {user?.name}</span>
                    <button onClick={logout} className="logout-btn">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <div>
                        <h2>Portfolio Dashboard</h2>
                        <p className="last-updated">Last updated: {new Date().toLocaleTimeString()}</p>
                    </div>
                    <button className="add-btn" onClick={() => setShowAddModal(true)}>+ Add Investment</button>
                </div>

                {/* Summary Cards */}
                <div className="summary-grid">
                    <div className="summary-card" style={{ borderTopColor: '#6366f1' }}>
                        <span className="summary-title">Total Investment</span>
                        <span className="summary-value">₹{summary?.totalInvestment?.toLocaleString('en-IN') || 0}</span>
                    </div>
                    <div className="summary-card" style={{ borderTopColor: '#10b981' }}>
                        <span className="summary-title">Current Value</span>
                        <span className="summary-value">₹{summary?.currentValue?.toLocaleString('en-IN') || 0}</span>
                    </div>
                    <div className="summary-card" style={{ borderTopColor: summary?.totalProfitLoss >= 0 ? '#10b981' : '#ef4444' }}>
                        <span className="summary-title">Total P&L</span>
                        <span className="summary-value" style={{ color: summary?.totalProfitLoss >= 0 ? '#10b981' : '#ef4444' }}>
                            {summary?.totalProfitLoss >= 0 ? '+' : ''}₹{Math.abs(summary?.totalProfitLoss || 0).toLocaleString('en-IN')}
                        </span>
                        <span className="summary-percent">
                            ({summary?.profitLossPercentage >= 0 ? '+' : ''}{summary?.profitLossPercentage?.toFixed(2)}%)
                        </span>
                    </div>
                    <div className="summary-card" style={{ borderTopColor: '#8b5cf6' }}>
                        <span className="summary-title">Total Holdings</span>
                        <span className="summary-value">{summary?.totalInvestments || 0}</span>
                    </div>
                </div>

                {/* Performers */}
                {performers && performers.best.name && (
                    <div className="performers-row">
                        <div className="performer-card">
                            <span className="performer-icon">🏆</span>
                            <div>
                                <div className="performer-label">Best Performer</div>
                                <div className="performer-name">{performers.best.name}</div>
                                <div className="performer-return positive">+{performers.best.return.toFixed(2)}%</div>
                            </div>
                        </div>
                        <div className="performer-card">
                            <span className="performer-icon">📉</span>
                            <div>
                                <div className="performer-label">Worst Performer</div>
                                <div className="performer-name">{performers.worst.name}</div>
                                <div className="performer-return negative">{performers.worst.return.toFixed(2)}%</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="tabs">
                    <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
                    <button className={`tab ${activeTab === 'investments' ? 'active' : ''}`} onClick={() => setActiveTab('investments')}>Investments</button>
                </div>

                {/* Tab Content */}
                {activeTab === 'overview' && (
                    <div className="overview-grid">
                        <div className="performance-chart">
                            <h3>📊 Investment Performance</h3>
                            <div className="chart-wrapper">
                                {investments.length > 0 ? (
                                    <InvestmentChart key={`chart-${refreshKey}`} investments={investments} />
                                ) : (
                                    <div className="chart-empty">No investments yet. Add your first investment to see the chart!</div>
                                )}
                            </div>
                        </div>
                        <div className="asset-allocation">
                            <h3>🥧 Asset Allocation</h3>
                            <div className="chart-wrapper">
                                {investments.length > 0 ? (
                                    <AllocationChart key={`allocation-${refreshKey}`} investments={investments} />
                                ) : (
                                    <div className="chart-empty">No investments yet. Add your first investment to see allocation!</div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'investments' && (
                    <div className="investments-grid">
                        {investments.length === 0 ? (
                            <div className="empty-state">No investments yet. Click "Add Investment" to get started!</div>
                        ) : (
                            investments.map(inv => {
                                const totalCost = inv.quantity * inv.purchasePrice;
                                const currentTotal = inv.quantity * inv.currentPrice;
                                const profit = currentTotal - totalCost;
                                const profitPercent = (profit / totalCost) * 100;
                                return (
                                    <div key={inv._id} className="investment-card">
                                        <div className="card-header">
                                            <div className="investment-info">
                                                <div className="investment-icon">📈</div>
                                                <div className="investment-name">
                                                    <h4>{inv.name}</h4>
                                                    <span className="investment-type">{inv.type.replace('_', ' ').toUpperCase()}</span>
                                                </div>
                                            </div>
                                            <button className="icon-btn delete" onClick={() => handleDeleteInvestment(inv._id)}>🗑️</button>
                                        </div>
                                        <div className="card-details">
                                            <div className="detail-row"><span>Quantity:</span><strong>{inv.quantity}</strong></div>
                                            <div className="detail-row"><span>Purchase Price:</span><strong>₹{inv.purchasePrice.toLocaleString('en-IN')}</strong></div>
                                            <div className="detail-row"><span>Current Price:</span><strong>₹{inv.currentPrice.toLocaleString('en-IN')}</strong></div>
                                            <div className="detail-row"><span>Investment Value:</span><strong>₹{totalCost.toLocaleString('en-IN')}</strong></div>
                                            <div className="detail-row"><span>Current Value:</span><strong>₹{currentTotal.toLocaleString('en-IN')}</strong></div>
                                            <div className={`detail-row profit-loss ${profit >= 0 ? 'profit' : 'loss'}`}>
                                                <span>P&L:</span>
                                                <strong>{profit >= 0 ? '+' : ''}₹{profit.toLocaleString('en-IN')} ({profitPercent >= 0 ? '+' : ''}{profitPercent.toFixed(2)}%)</strong>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>

            {/* Add Investment Modal */}
            {showAddModal && (
                <AddInvestmentModal onClose={() => setShowAddModal(false)} onAdd={handleAddInvestment} />
            )}

            {/* Toast */}
            {toast && <ToastNotification message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

// ========== AUTH PROVIDER ==========
const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (token && savedUser) setUser(JSON.parse(savedUser));
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        if (response.data.success) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            setUser(response.data.user);
        } else {
            throw new Error(response.data.message);
        }
    };

    const register = async (name, email, password) => {
        const response = await api.post('/auth/register', { name, email, password });
        if (response.data.success) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            setUser(response.data.user);
        } else {
            throw new Error(response.data.message);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return <AuthContext.Provider value={{ user, login, register, logout, loading }}>{children}</AuthContext.Provider>;
};

// ========== MAIN APP ==========
function App() {
    const { user, loading } = useAuth();
    const [isLogin, setIsLogin] = useState(true);

    if (loading) return <div className="loading-screen"><LoadingSpinner /></div>;

    return (
        <div className="App">
            {user ? (
                <Dashboard />
            ) : (
                isLogin ? <Login onSwitch={() => setIsLogin(false)} /> : <Register onSwitch={() => setIsLogin(true)} />
            )}
        </div>
    );
}

export default function AppWrapper() {
    return (
        <AuthProvider>
            <App />
        </AuthProvider>
    );
}