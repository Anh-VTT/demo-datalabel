import React, { useState } from 'react';
import { generateId, generateColor } from '../utils/helpers';

const ProjectModal = ({ onClose, onSubmit }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        annotationType: 'bbox',
        guidelines: '',
        labelSet: []
    });
    const [newLabel, setNewLabel] = useState('');

    const handleAddLabel = () => {
        if (!newLabel.trim()) return;

        const label = {
            id: generateId(),
            name: newLabel.trim(),
            color: generateColor(),
            category: 'object'
        };

        setFormData({
            ...formData,
            labelSet: [...formData.labelSet, label]
        });
        setNewLabel('');
    };

    const handleRemoveLabel = (labelId) => {
        setFormData({
            ...formData,
            labelSet: formData.labelSet.filter(l => l.id !== labelId)
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.labelSet.length === 0) {
            alert('Vui lòng thêm ít nhất một nhãn');
            return;
        }
        onSubmit(formData);
    };

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Tạo dự án mới</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Tên dự án *</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Mô tả</label>
                            <textarea
                                className="form-textarea"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={3}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Loại gán nhãn *</label>
                            <select
                                className="form-select"
                                value={formData.annotationType}
                                onChange={(e) => setFormData({ ...formData, annotationType: e.target.value })}
                            >
                                <option value="bbox">Bounding Box (Khung chứa)</option>
                                <option value="polygon">Polygon (Phân đoạn)</option>
                                <option value="classification">Classification (Phân loại)</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Hướng dẫn gán nhãn</label>
                            <textarea
                                className="form-textarea"
                                value={formData.guidelines}
                                onChange={(e) => setFormData({ ...formData, guidelines: e.target.value })}
                                placeholder="Nhập hướng dẫn chi tiết cho người gán nhãn..."
                                rows={4}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Bộ nhãn *</label>
                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={newLabel}
                                    onChange={(e) => setNewLabel(e.target.value)}
                                    placeholder="Tên nhãn..."
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddLabel())}
                                />
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleAddLabel}
                                >
                                    Thêm
                                </button>
                            </div>

                            <div className="label-list">
                                {formData.labelSet.map(label => (
                                    <div key={label.id} className="label-item">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div
                                                className="label-color"
                                                style={{ backgroundColor: label.color }}
                                            ></div>
                                            <span>{label.name}</span>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => handleRemoveLabel(label.id)}
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                            {formData.labelSet.length === 0 && (
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                                    Chưa có nhãn nào. Thêm nhãn để bắt đầu.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Hủy
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Tạo dự án
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProjectModal;
