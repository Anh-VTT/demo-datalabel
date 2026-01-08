import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import storage from '../services/storage';
import { generateId, formatDate } from '../utils/helpers';
import AnnotationCanvas from '../components/AnnotationCanvas';

const AnnotatorDashboard = () => {
    const { currentUser } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [annotations, setAnnotations] = useState([]);

    useEffect(() => {
        loadTasks();
    }, []);

    const loadTasks = () => {
        const myTasks = storage.getTasksByAssignee(currentUser.id);
        setTasks(myTasks);
    };

    const handleStartTask = (task) => {
        setSelectedTask(task);
        setCurrentImageIndex(0);

        // Update task status
        storage.updateTask(task.id, { status: 'in-progress' });
        loadTasks();
    };

    const handleSaveAnnotation = (annotationData) => {
        const annotation = {
            id: generateId(),
            imageId: selectedTask.imageIds[currentImageIndex],
            taskId: selectedTask.id,
            projectId: selectedTask.projectId,
            annotatorId: currentUser.id,
            ...annotationData,
            status: 'draft',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        storage.addAnnotation(annotation);

        // Update task progress
        const completed = (selectedTask.progress?.completed || 0) + 1;
        storage.updateTask(selectedTask.id, {
            progress: {
                total: selectedTask.imageIds.length,
                completed
            }
        });

        // Move to next image or finish
        if (currentImageIndex < selectedTask.imageIds.length - 1) {
            setCurrentImageIndex(currentImageIndex + 1);
        } else {
            alert('Đã hoàn thành tất cả ảnh trong nhiệm vụ!');
            setSelectedTask(null);
        }

        loadTasks();
    };

    const handleSubmitForReview = () => {
        // Update all annotations in this task to submitted status
        const taskAnnotations = storage.getAnnotations().filter(a => a.taskId === selectedTask.id);
        taskAnnotations.forEach(ann => {
            storage.updateAnnotation(ann.id, { status: 'submitted' });
        });

        // Update task status
        storage.updateTask(selectedTask.id, { status: 'completed' });

        storage.addActivityLog({
            id: generateId(),
            userId: currentUser.id,
            action: 'task_submitted',
            description: `Nộp nhiệm vụ để kiểm duyệt`,
            timestamp: new Date().toISOString()
        });

        alert('Đã nộp nhiệm vụ để kiểm duyệt!');
        setSelectedTask(null);
        loadTasks();
    };

    const getTaskStats = () => {
        const pending = tasks.filter(t => t.status === 'pending').length;
        const inProgress = tasks.filter(t => t.status === 'in-progress').length;
        const completed = tasks.filter(t => t.status === 'completed').length;

        return { pending, inProgress, completed };
    };

    const stats = getTaskStats();

    if (selectedTask) {
        const project = storage.getProjectById(selectedTask.projectId);

        return (
            <div>
                <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2>{project?.name || 'Nhiệm vụ gán nhãn'}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Ảnh {currentImageIndex + 1} / {selectedTask.imageIds.length}
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setSelectedTask(null)}
                        >
                            ← Quay lại
                        </button>
                        <button
                            className="btn btn-success"
                            onClick={handleSubmitForReview}
                        >
                            Nộp để kiểm duyệt
                        </button>
                    </div>
                </div>

                {project && (
                    <AnnotationCanvas
                        project={project}
                        imageId={selectedTask.imageIds[currentImageIndex]}
                        onSave={handleSaveAnnotation}
                        onSkip={() => {
                            if (currentImageIndex < selectedTask.imageIds.length - 1) {
                                setCurrentImageIndex(currentImageIndex + 1);
                            }
                        }}
                    />
                )}
            </div>
        );
    }

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1>Bảng điều khiển Người gán nhãn</h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Thực hiện các nhiệm vụ gán nhãn được phân công
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                    <div className="stat-label">Nhiệm vụ chờ xử lý</div>
                    <div className="stat-value">{stats.pending}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Đang thực hiện</div>
                    <div className="stat-value">{stats.inProgress}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Đã hoàn thành</div>
                    <div className="stat-value">{stats.completed}</div>
                    <div className="stat-change positive">
                        +{currentUser.stats?.annotationsCompleted || 0} nhãn
                    </div>
                </div>
            </div>

            {/* Task List */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Nhiệm vụ của tôi</h3>
                </div>

                {tasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Chưa có nhiệm vụ nào được phân công.
                        </p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Nhiệm vụ</th>
                                    <th>Dự án</th>
                                    <th>Số lượng ảnh</th>
                                    <th>Tiến độ</th>
                                    <th>Hạn chót</th>
                                    <th>Trạng thái</th>
                                    <th>Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map(task => {
                                    const project = storage.getProjectById(task.projectId);
                                    const progress = ((task.progress?.completed || 0) / (task.progress?.total || 1)) * 100;

                                    return (
                                        <tr key={task.id}>
                                            <td>{task.name || 'Nhiệm vụ gán nhãn'}</td>
                                            <td>{project?.name || 'N/A'}</td>
                                            <td>{task.imageIds?.length || 0}</td>
                                            <td>
                                                <div style={{ minWidth: '100px' }}>
                                                    <div style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                                                        {task.progress?.completed || 0} / {task.progress?.total || 0}
                                                    </div>
                                                    <div className="progress-bar" style={{ height: '6px' }}>
                                                        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{task.deadline ? formatDate(task.deadline) : 'Không có'}</td>
                                            <td>
                                                <span className={`badge badge-${task.status === 'completed' ? 'success' :
                                                        task.status === 'in-progress' ? 'warning' : 'gray'
                                                    }`}>
                                                    {task.status === 'completed' ? 'Hoàn thành' :
                                                        task.status === 'in-progress' ? 'Đang thực hiện' : 'Chờ xử lý'}
                                                </span>
                                            </td>
                                            <td>
                                                {task.status !== 'completed' && (
                                                    <button
                                                        className="btn btn-primary btn-sm"
                                                        onClick={() => handleStartTask(task)}
                                                    >
                                                        {task.status === 'in-progress' ? 'Tiếp tục' : 'Bắt đầu'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnnotatorDashboard;
