import React, { useState, useEffect } from 'react';
import storage from '../services/storage';

const TaskAssignmentModal = ({ projects, selectedProject, onClose, onSubmit }) => {
    const [formData, setFormData] = useState({
        projectId: selectedProject?.id || '',
        assignedTo: '',
        name: '',
        deadline: '',
        imageIds: []
    });
    const [annotators, setAnnotators] = useState([]);

    useEffect(() => {
        const users = storage.getUsers();
        const annotatorUsers = users.filter(u => u.role === 'annotator');
        setAnnotators(annotatorUsers);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();

        // For demo, create dummy image IDs
        const dummyImageIds = Array.from({ length: 10 }, (_, i) => `img-${Date.now()}-${i}`);

        onSubmit({
            ...formData,
            imageIds: dummyImageIds
        });
    };

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Phân công nhiệm vụ</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Dự án *</label>
                            <select
                                className="form-select"
                                value={formData.projectId}
                                onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                                required
                            >
                                <option value="">Chọn dự án...</option>
                                {projects.map(project => (
                                    <option key={project.id} value={project.id}>
                                        {project.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Người thực hiện *</label>
                            <select
                                className="form-select"
                                value={formData.assignedTo}
                                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                                required
                            >
                                <option value="">Chọn người gán nhãn...</option>
                                {annotators.map(user => (
                                    <option key={user.id} value={user.id}>
                                        {user.name} ({user.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Tên nhiệm vụ</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Ví dụ: Gán nhãn batch 1"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Hạn chót</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.deadline}
                                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                            />
                        </div>

                        <div style={{
                            padding: '1rem',
                            background: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-md)',
                            fontSize: '0.875rem'
                        }}>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                💡 <strong>Lưu ý:</strong> Trong phiên bản demo này, mỗi nhiệm vụ sẽ được tự động gán 10 ảnh mẫu.
                                Trong hệ thống thực tế, bạn sẽ có thể chọn ảnh cụ thể từ dataset.
                            </p>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Hủy
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Phân công
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskAssignmentModal;
