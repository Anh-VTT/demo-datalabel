import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import storage from '../services/storage';
import { generateId, formatDate } from '../utils/helpers';

const ReviewerDashboard = () => {
    const { currentUser } = useAuth();
    const [annotations, setAnnotations] = useState([]);
    const [selectedAnnotation, setSelectedAnnotation] = useState(null);
    const [feedback, setFeedback] = useState('');
    const [errorCategories, setErrorCategories] = useState([]);

    const errorTypes = [
        { id: 'wrong_label', name: 'Nhãn sai' },
        { id: 'incomplete', name: 'Chưa đầy đủ' },
        { id: 'poor_quality', name: 'Chất lượng kém' },
        { id: 'wrong_boundary', name: 'Ranh giới sai' },
        { id: 'other', name: 'Khác' }
    ];

    useEffect(() => {
        loadAnnotations();
    }, []);

    const loadAnnotations = () => {
        const allAnnotations = storage.getAnnotations();
        const submitted = allAnnotations.filter(a => a.status === 'submitted');
        setAnnotations(submitted);
    };

    const handleApprove = (annotation) => {
        storage.updateAnnotation(annotation.id, {
            status: 'approved',
            reviewedBy: currentUser.id,
            reviewedAt: new Date().toISOString()
        });

        storage.addReview({
            id: generateId(),
            annotationId: annotation.id,
            reviewerId: currentUser.id,
            decision: 'approved',
            feedback: '',
            errors: [],
            createdAt: new Date().toISOString()
        });

        storage.addActivityLog({
            id: generateId(),
            userId: currentUser.id,
            action: 'annotation_approved',
            description: `Phê duyệt annotation ${annotation.id}`,
            timestamp: new Date().toISOString()
        });

        loadAnnotations();
        setSelectedAnnotation(null);
    };

    const handleReject = (annotation) => {
        if (!feedback.trim()) {
            alert('Vui lòng nhập nhận xét');
            return;
        }

        storage.updateAnnotation(annotation.id, {
            status: 'rejected',
            reviewedBy: currentUser.id,
            reviewedAt: new Date().toISOString(),
            reviewFeedback: feedback
        });

        storage.addReview({
            id: generateId(),
            annotationId: annotation.id,
            reviewerId: currentUser.id,
            decision: 'rejected',
            feedback: feedback,
            errors: errorCategories,
            createdAt: new Date().toISOString()
        });

        storage.addActivityLog({
            id: generateId(),
            userId: currentUser.id,
            action: 'annotation_rejected',
            description: `Từ chối annotation ${annotation.id}`,
            timestamp: new Date().toISOString()
        });

        loadAnnotations();
        setSelectedAnnotation(null);
        setFeedback('');
        setErrorCategories([]);
    };

    const toggleErrorCategory = (errorId) => {
        if (errorCategories.includes(errorId)) {
            setErrorCategories(errorCategories.filter(e => e !== errorId));
        } else {
            setErrorCategories([...errorCategories, errorId]);
        }
    };

    const getStats = () => {
        const allReviews = storage.getReviews();
        const myReviews = allReviews.filter(r => r.reviewerId === currentUser.id);
        const approved = myReviews.filter(r => r.decision === 'approved').length;
        const rejected = myReviews.filter(r => r.decision === 'rejected').length;

        return {
            pending: annotations.length,
            approved,
            rejected,
            total: myReviews.length
        };
    };

    const stats = getStats();

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1>Bảng điều khiển Kiểm duyệt viên</h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Kiểm tra và phê duyệt các annotation đã được gửi
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                    <div className="stat-label">Chờ kiểm duyệt</div>
                    <div className="stat-value">{stats.pending}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Đã phê duyệt</div>
                    <div className="stat-value">{stats.approved}</div>
                    <div className="stat-change positive">
                        {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}% tỷ lệ
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Đã từ chối</div>
                    <div className="stat-value">{stats.rejected}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Tổng đã kiểm duyệt</div>
                    <div className="stat-value">{stats.total}</div>
                </div>
            </div>

            {/* Review Queue */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Hàng đợi kiểm duyệt</h3>
                    <p className="card-description">
                        Các annotation đang chờ được kiểm duyệt
                    </p>
                </div>

                {annotations.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Không có annotation nào cần kiểm duyệt.
                        </p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Người gán nhãn</th>
                                    <th>Dự án</th>
                                    <th>Số hình vẽ</th>
                                    <th>Ngày nộp</th>
                                    <th>Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {annotations.map(annotation => {
                                    const annotator = storage.getUserById(annotation.annotatorId);
                                    const project = storage.getProjectById(annotation.projectId);

                                    return (
                                        <tr key={annotation.id}>
                                            <td style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                                                {annotation.id.substring(0, 8)}...
                                            </td>
                                            <td>{annotator?.name || 'N/A'}</td>
                                            <td>{project?.name || 'N/A'}</td>
                                            <td>{annotation.shapes?.length || 0}</td>
                                            <td>{formatDate(annotation.createdAt)}</td>
                                            <td>
                                                <button
                                                    className="btn btn-primary btn-sm"
                                                    onClick={() => setSelectedAnnotation(annotation)}
                                                >
                                                    Kiểm duyệt
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Review Modal */}
            {selectedAnnotation && (
                <div className="modal-backdrop" onClick={() => setSelectedAnnotation(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
                        <div className="modal-header">
                            <h2 className="modal-title">Kiểm duyệt Annotation</h2>
                            <button className="modal-close" onClick={() => setSelectedAnnotation(null)}>×</button>
                        </div>

                        <div className="modal-body">
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h4 style={{ marginBottom: '0.5rem' }}>Thông tin</h4>
                                <div style={{
                                    padding: '1rem',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-md)',
                                    fontSize: '0.875rem'
                                }}>
                                    <div style={{ marginBottom: '0.5rem' }}>
                                        <strong>Người gán nhãn:</strong> {storage.getUserById(selectedAnnotation.annotatorId)?.name}
                                    </div>
                                    <div style={{ marginBottom: '0.5rem' }}>
                                        <strong>Dự án:</strong> {storage.getProjectById(selectedAnnotation.projectId)?.name}
                                    </div>
                                    <div>
                                        <strong>Số hình vẽ:</strong> {selectedAnnotation.shapes?.length || 0}
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <h4 style={{ marginBottom: '0.5rem' }}>Chi tiết annotation</h4>
                                <div style={{
                                    padding: '1rem',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-md)',
                                    maxHeight: '200px',
                                    overflowY: 'auto'
                                }}>
                                    {selectedAnnotation.shapes?.map((shape, idx) => (
                                        <div key={idx} style={{
                                            padding: '0.5rem',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-sm)',
                                            marginBottom: '0.5rem',
                                            fontSize: '0.875rem'
                                        }}>
                                            <strong>{shape.label}</strong> - {shape.type === 'bbox' ? 'Bounding Box' : 'Polygon'}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <h4 style={{ marginBottom: '0.5rem' }}>Loại lỗi (nếu từ chối)</h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {errorTypes.map(error => (
                                        <button
                                            key={error.id}
                                            type="button"
                                            className={`btn btn-sm ${errorCategories.includes(error.id) ? 'btn-error' : 'btn-secondary'}`}
                                            onClick={() => toggleErrorCategory(error.id)}
                                        >
                                            {error.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Nhận xét</label>
                                <textarea
                                    className="form-textarea"
                                    value={feedback}
                                    onChange={(e) => setFeedback(e.target.value)}
                                    placeholder="Nhập nhận xét cho người gán nhãn..."
                                    rows={4}
                                />
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn btn-secondary"
                                onClick={() => setSelectedAnnotation(null)}
                            >
                                Đóng
                            </button>
                            <button
                                className="btn btn-error"
                                onClick={() => handleReject(selectedAnnotation)}
                            >
                                Từ chối
                            </button>
                            <button
                                className="btn btn-success"
                                onClick={() => handleApprove(selectedAnnotation)}
                            >
                                Phê duyệt
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReviewerDashboard;
