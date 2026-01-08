import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import storage from '../services/storage';
import { generateId, formatDate, calculateProgress, downloadFile, exportToCOCO, exportToYOLO } from '../utils/helpers';
import ProjectModal from '../components/ProjectModal';
import TaskAssignmentModal from '../components/TaskAssignmentModal';

const ManagerDashboard = () => {
    const { currentUser } = useAuth();
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [annotations, setAnnotations] = useState([]);
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        const allProjects = storage.getProjects();
        const myProjects = allProjects.filter(p => p.managerId === currentUser.id);
        setProjects(myProjects);

        const allTasks = storage.getTasks();
        const myTasks = allTasks.filter(t =>
            myProjects.some(p => p.id === t.projectId)
        );
        setTasks(myTasks);

        setAnnotations(storage.getAnnotations());
    };

    const handleCreateProject = (projectData) => {
        const newProject = {
            id: generateId(),
            ...projectData,
            managerId: currentUser.id,
            createdAt: new Date().toISOString(),
            status: 'active',
            stats: {
                totalImages: 0,
                annotated: 0,
                reviewed: 0,
                approved: 0
            }
        };

        storage.addProject(newProject);
        storage.addActivityLog({
            id: generateId(),
            userId: currentUser.id,
            action: 'project_created',
            description: `Tạo dự án: ${newProject.name}`,
            timestamp: new Date().toISOString()
        });

        loadData();
        setShowProjectModal(false);
    };

    const handleAssignTask = (taskData) => {
        const newTask = {
            id: generateId(),
            ...taskData,
            createdAt: new Date().toISOString(),
            status: 'pending',
            progress: {
                total: taskData.imageIds.length,
                completed: 0
            }
        };

        storage.addTask(newTask);
        storage.addActivityLog({
            id: generateId(),
            userId: currentUser.id,
            action: 'task_assigned',
            description: `Phân công nhiệm vụ cho ${taskData.assignedTo}`,
            timestamp: new Date().toISOString()
        });

        loadData();
        setShowTaskModal(false);
    };

    const handleExportProject = (project, format) => {
        const projectAnnotations = annotations.filter(a =>
            tasks.some(t => t.projectId === project.id && t.imageIds?.includes(a.imageId))
        );

        if (format === 'coco') {
            const datasets = storage.getDatasetsByProject(project.id);
            const images = datasets.flatMap(d => d.images || []);
            const cocoData = exportToCOCO(project, projectAnnotations, images);
            downloadFile(cocoData, `${project.name}_coco.json`, 'application/json');
        } else if (format === 'yolo') {
            const datasets = storage.getDatasetsByProject(project.id);
            const images = datasets.flatMap(d => d.images || []);
            const yoloFiles = exportToYOLO(project, projectAnnotations, images);

            // Download as zip would require additional library
            // For now, download classes.txt
            downloadFile(yoloFiles['classes.txt'], 'classes.txt', 'text/plain');
        } else if (format === 'json') {
            const exportData = {
                project,
                annotations: projectAnnotations
            };
            downloadFile(JSON.stringify(exportData, null, 2), `${project.name}_export.json`, 'application/json');
        }
    };

    const getProjectStats = (project) => {
        const projectTasks = tasks.filter(t => t.projectId === project.id);
        const totalImages = projectTasks.reduce((sum, t) => sum + (t.imageIds?.length || 0), 0);
        const completedTasks = projectTasks.filter(t => t.status === 'completed').length;

        return {
            totalTasks: projectTasks.length,
            completedTasks,
            totalImages,
            progress: calculateProgress(completedTasks, projectTasks.length)
        };
    };

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1>Bảng điều khiển Quản lý</h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Quản lý dự án, phân công nhiệm vụ và theo dõi tiến độ
                </p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                    <div className="stat-label">Tổng dự án</div>
                    <div className="stat-value">{projects.length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Nhiệm vụ đang thực hiện</div>
                    <div className="stat-value">
                        {tasks.filter(t => t.status === 'in-progress').length}
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Nhiệm vụ hoàn thành</div>
                    <div className="stat-value">
                        {tasks.filter(t => t.status === 'completed').length}
                    </div>
                    <div className="stat-change positive">
                        +{Math.round((tasks.filter(t => t.status === 'completed').length / Math.max(tasks.length, 1)) * 100)}%
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Tổng ảnh đã gán nhãn</div>
                    <div className="stat-value">{annotations.length}</div>
                </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowProjectModal(true)}
                >
                    + Tạo dự án mới
                </button>
                <button
                    className="btn btn-secondary"
                    onClick={() => setShowTaskModal(true)}
                    disabled={projects.length === 0}
                >
                    📋 Phân công nhiệm vụ
                </button>
            </div>

            {/* Tabs */}
            <div style={{
                borderBottom: '2px solid var(--border-color)',
                marginBottom: '2rem'
            }}>
                <div style={{ display: 'flex', gap: '2rem' }}>
                    {['overview', 'projects', 'tasks'].map(tab => (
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
                            {tab === 'overview' ? 'Tổng quan' : tab === 'projects' ? 'Dự án' : 'Nhiệm vụ'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'projects' && (
                <div className="grid grid-cols-1" style={{ gap: '1rem' }}>
                    {projects.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Chưa có dự án nào. Tạo dự án đầu tiên của bạn!
                            </p>
                        </div>
                    ) : (
                        projects.map(project => {
                            const stats = getProjectStats(project);
                            return (
                                <div key={project.id} className="card">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            <h3 style={{ marginBottom: '0.5rem' }}>{project.name}</h3>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                                                {project.description}
                                            </p>

                                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                                                <div>
                                                    <span className="badge badge-primary">
                                                        {project.annotationType === 'bbox' ? 'Bounding Box' :
                                                            project.annotationType === 'polygon' ? 'Polygon' : 'Classification'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                                        {project.labelSet?.length || 0} nhãn
                                                    </span>
                                                </div>
                                                <div>
                                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                                        {stats.totalTasks} nhiệm vụ
                                                    </span>
                                                </div>
                                            </div>

                                            <div style={{ marginBottom: '0.5rem' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                        Tiến độ
                                                    </span>
                                                    <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                                                        {stats.progress}%
                                                    </span>
                                                </div>
                                                <div className="progress-bar">
                                                    <div className="progress-fill" style={{ width: `${stats.progress}%` }}></div>
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
                                            <button
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => {
                                                    setSelectedProject(project);
                                                    setShowTaskModal(true);
                                                }}
                                            >
                                                Phân công
                                            </button>
                                            <div style={{ position: 'relative' }}>
                                                <button className="btn btn-secondary btn-sm">
                                                    Xuất dữ liệu ▼
                                                </button>
                                                <div style={{
                                                    position: 'absolute',
                                                    top: '100%',
                                                    right: 0,
                                                    marginTop: '0.5rem',
                                                    background: 'var(--bg-tertiary)',
                                                    border: '1px solid var(--border-color)',
                                                    borderRadius: 'var(--radius-md)',
                                                    boxShadow: 'var(--shadow-lg)',
                                                    minWidth: '150px',
                                                    zIndex: 10,
                                                    display: 'none'
                                                }}
                                                    className="export-menu"
                                                >
                                                    <button
                                                        onClick={() => handleExportProject(project, 'json')}
                                                        style={{
                                                            width: '100%',
                                                            padding: '0.5rem 1rem',
                                                            background: 'none',
                                                            border: 'none',
                                                            textAlign: 'left',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        JSON
                                                    </button>
                                                    <button
                                                        onClick={() => handleExportProject(project, 'coco')}
                                                        style={{
                                                            width: '100%',
                                                            padding: '0.5rem 1rem',
                                                            background: 'none',
                                                            border: 'none',
                                                            textAlign: 'left',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        COCO
                                                    </button>
                                                    <button
                                                        onClick={() => handleExportProject(project, 'yolo')}
                                                        style={{
                                                            width: '100%',
                                                            padding: '0.5rem 1rem',
                                                            background: 'none',
                                                            border: 'none',
                                                            textAlign: 'left',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        YOLO
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {activeTab === 'tasks' && (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Nhiệm vụ</th>
                                <th>Dự án</th>
                                <th>Người thực hiện</th>
                                <th>Tiến độ</th>
                                <th>Trạng thái</th>
                                <th>Hạn chót</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.map(task => {
                                const project = projects.find(p => p.id === task.projectId);
                                const assignee = storage.getUserById(task.assignedTo);
                                return (
                                    <tr key={task.id}>
                                        <td>{task.name || 'Nhiệm vụ gán nhãn'}</td>
                                        <td>{project?.name || 'N/A'}</td>
                                        <td>{assignee?.name || 'N/A'}</td>
                                        <td>
                                            <div style={{ minWidth: '100px' }}>
                                                <div className="progress-bar" style={{ height: '6px' }}>
                                                    <div
                                                        className="progress-fill"
                                                        style={{
                                                            width: `${calculateProgress(task.progress?.completed || 0, task.progress?.total || 1)}%`
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge badge-${task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'warning' : 'gray'}`}>
                                                {task.status === 'completed' ? 'Hoàn thành' : task.status === 'in-progress' ? 'Đang thực hiện' : 'Chờ xử lý'}
                                            </span>
                                        </td>
                                        <td>{task.deadline ? formatDate(task.deadline) : 'Không có'}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'overview' && (
                <div className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
                    <div className="card">
                        <h3 style={{ marginBottom: '1rem' }}>Dự án gần đây</h3>
                        {projects.slice(0, 3).map(project => (
                            <div key={project.id} style={{
                                padding: '1rem',
                                background: 'var(--bg-secondary)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: '0.5rem'
                            }}>
                                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{project.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    {formatDate(project.createdAt)}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: '1rem' }}>Nhiệm vụ cần chú ý</h3>
                        {tasks.filter(t => t.status === 'in-progress').slice(0, 3).map(task => {
                            const project = projects.find(p => p.id === task.projectId);
                            return (
                                <div key={task.id} style={{
                                    padding: '1rem',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: '0.5rem'
                                }}>
                                    <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                                        {project?.name || 'N/A'}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                        {calculateProgress(task.progress?.completed || 0, task.progress?.total || 1)}% hoàn thành
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Modals */}
            {showProjectModal && (
                <ProjectModal
                    onClose={() => setShowProjectModal(false)}
                    onSubmit={handleCreateProject}
                />
            )}

            {showTaskModal && (
                <TaskAssignmentModal
                    projects={projects}
                    selectedProject={selectedProject}
                    onClose={() => {
                        setShowTaskModal(false);
                        setSelectedProject(null);
                    }}
                    onSubmit={handleAssignTask}
                />
            )}
        </div>
    );
};

export default ManagerDashboard;
