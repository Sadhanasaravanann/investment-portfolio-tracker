// client/src/components/investments/AddInvestment.js
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Plus, TrendingUp, Building, 
  Bitcoin, Landmark, Home, DollarSign 
} from 'lucide-react';
import investmentService from '../../services/investmentService';

const investmentTypes = [
    { value: 'stock', label: 'Stock', icon: TrendingUp, color: '#3b82f6' },
    { value: 'mutual_fund', label: 'Mutual Fund', icon: Building, color: '#8b5cf6' },
    { value: 'crypto', label: 'Cryptocurrency', icon: Bitcoin, color: '#f59e0b' },
    { value: 'bond', label: 'Bond', icon: Landmark, color: '#10b981' },
    { value: 'real_estate', label: 'Real Estate', icon: Home, color: '#ec489a' },
    { value: 'fd', label: 'Fixed Deposit', icon: DollarSign, color: '#06b6d4' }
];

const sectors = [
    'Technology', 'Healthcare', 'Finance', 'Energy', 
    'Consumer', 'Real Estate', 'Other'
];

const AddInvestment = ({ onAdded, onClose }) => {
    const [formData, setFormData] = useState({
        name: '',
        symbol: '',
        type: 'stock',
        sector: '',
        quantity: '',
        purchasePrice: '',
        currentPrice: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        broker: '',
        notes: '',
        tags: []
    });
    const [tagInput, setTagInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleAddTag = () => {
        if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
            setFormData({
                ...formData,
                tags: [...formData.tags, tagInput.trim()]
            });
            setTagInput('');
        }
    };

    const handleRemoveTag = (tag) => {
        setFormData({
            ...formData,
            tags: formData.tags.filter(t => t !== tag)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await investmentService.addInvestment({
                ...formData,
                quantity: Number(formData.quantity),
                purchasePrice: Number(formData.purchasePrice),
                currentPrice: Number(formData.currentPrice)
            });
            onAdded();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add investment');
        } finally {
            setLoading(false);
        }
    };

    const SelectedIcon = investmentTypes.find(t => t.value === formData.type)?.icon || TrendingUp;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 50 }}
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-header">
                    <div className="modal-title">
                        <SelectedIcon size={24} />
                        <h2>Add New Investment</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && <div className="error-message">{error}</div>}

                    <div className="form-row">
                        <div className="form-group">
                            <label>Investment Name *</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g., Apple Inc."
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Symbol</label>
                            <input
                                type="text"
                                name="symbol"
                                value={formData.symbol}
                                onChange={handleChange}
                                placeholder="e.g., AAPL"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Investment Type *</label>
                            <div className="type-selector">
                                {investmentTypes.map(type => {
                                    const Icon = type.icon;
                                    return (
                                        <button
                                            key={type.value}
                                            type="button"
                                            className={`type-btn ${formData.type === type.value ? 'active' : ''}`}
                                            onClick={() => setFormData({ ...formData, type: type.value })}
                                            style={{ borderColor: formData.type === type.value ? type.color : '#e5e7eb' }}
                                        >
                                            <Icon size={20} color={type.color} />
                                            <span>{type.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Sector</label>
                            <select name="sector" value={formData.sector} onChange={handleChange}>
                                <option value="">Select sector</option>
                                {sectors.map(sector => (
                                    <option key={sector} value={sector.toLowerCase()}>{sector}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Quantity *</label>
                            <input
                                type="number"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                placeholder="Number of shares/units"
                                step="0.01"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Purchase Date *</label>
                            <input
                                type="date"
                                name="purchaseDate"
                                value={formData.purchaseDate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Purchase Price (₹) *</label>
                            <input
                                type="number"
                                name="purchasePrice"
                                value={formData.purchasePrice}
                                onChange={handleChange}
                                placeholder="Price at purchase"
                                step="0.01"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Current Price (₹) *</label>
                            <input
                                type="number"
                                name="currentPrice"
                                value={formData.currentPrice}
                                onChange={handleChange}
                                placeholder="Current market price"
                                step="0.01"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Broker</label>
                        <input
                            type="text"
                            name="broker"
                            value={formData.broker}
                            onChange={handleChange}
                            placeholder="e.g., Zerodha, Groww"
                        />
                    </div>

                    <div className="form-group">
                        <label>Tags</label>
                        <div className="tag-input">
                            <input
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                                placeholder="Add tags (e.g., long-term, high-risk)"
                            />
                            <button type="button" onClick={handleAddTag}>
                                <Plus size={16} />
                            </button>
                        </div>
                        <div className="tags-list">
                            {formData.tags.map(tag => (
                                <span key={tag} className="tag">
                                    {tag}
                                    <button type="button" onClick={() => handleRemoveTag(tag)}>×</button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Notes</label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            placeholder="Additional notes about this investment"
                            rows="3"
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Adding...' : 'Add Investment'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default AddInvestment;