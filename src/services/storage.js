// ============================================
// Local Storage Service
// ============================================

const STORAGE_KEYS = {
    USERS: 'dl_users',
    PROJECTS: 'dl_projects',
    DATASETS: 'dl_datasets',
    ANNOTATIONS: 'dl_annotations',
    REVIEWS: 'dl_reviews',
    TASKS: 'dl_tasks',
    CURRENT_USER: 'dl_current_user',
    THEME: 'dl_theme',
    ACTIVITY_LOGS: 'dl_activity_logs'
};

class StorageService {
    // Generic CRUD operations
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error reading ${key}:`, error);
            return null;
        }
    }

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error writing ${key}:`, error);
            return false;
        }
    }

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing ${key}:`, error);
            return false;
        }
    }

    clear() {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (error) {
            console.error('Error clearing storage:', error);
            return false;
        }
    }

    // Users
    getUsers() {
        return this.get(STORAGE_KEYS.USERS) || [];
    }

    setUsers(users) {
        return this.set(STORAGE_KEYS.USERS, users);
    }

    addUser(user) {
        const users = this.getUsers();
        users.push(user);
        return this.setUsers(users);
    }

    updateUser(userId, updates) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === userId);
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            return this.setUsers(users);
        }
        return false;
    }

    deleteUser(userId) {
        const users = this.getUsers();
        const filtered = users.filter(u => u.id !== userId);
        return this.setUsers(filtered);
    }

    getUserById(userId) {
        const users = this.getUsers();
        return users.find(u => u.id === userId);
    }

    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(u => u.email === email);
    }

    // Current User
    getCurrentUser() {
        return this.get(STORAGE_KEYS.CURRENT_USER);
    }

    setCurrentUser(user) {
        return this.set(STORAGE_KEYS.CURRENT_USER, user);
    }

    clearCurrentUser() {
        return this.remove(STORAGE_KEYS.CURRENT_USER);
    }

    // Projects
    getProjects() {
        return this.get(STORAGE_KEYS.PROJECTS) || [];
    }

    setProjects(projects) {
        return this.set(STORAGE_KEYS.PROJECTS, projects);
    }

    addProject(project) {
        const projects = this.getProjects();
        projects.push(project);
        return this.setProjects(projects);
    }

    updateProject(projectId, updates) {
        const projects = this.getProjects();
        const index = projects.findIndex(p => p.id === projectId);
        if (index !== -1) {
            projects[index] = { ...projects[index], ...updates };
            return this.setProjects(projects);
        }
        return false;
    }

    deleteProject(projectId) {
        const projects = this.getProjects();
        const filtered = projects.filter(p => p.id !== projectId);
        return this.setProjects(filtered);
    }

    getProjectById(projectId) {
        const projects = this.getProjects();
        return projects.find(p => p.id === projectId);
    }

    // Datasets
    getDatasets() {
        return this.get(STORAGE_KEYS.DATASETS) || [];
    }

    setDatasets(datasets) {
        return this.set(STORAGE_KEYS.DATASETS, datasets);
    }

    addDataset(dataset) {
        const datasets = this.getDatasets();
        datasets.push(dataset);
        return this.setDatasets(datasets);
    }

    updateDataset(datasetId, updates) {
        const datasets = this.getDatasets();
        const index = datasets.findIndex(d => d.id === datasetId);
        if (index !== -1) {
            datasets[index] = { ...datasets[index], ...updates };
            return this.setDatasets(datasets);
        }
        return false;
    }

    deleteDataset(datasetId) {
        const datasets = this.getDatasets();
        const filtered = datasets.filter(d => d.id !== datasetId);
        return this.setDatasets(filtered);
    }

    getDatasetsByProject(projectId) {
        const datasets = this.getDatasets();
        return datasets.filter(d => d.projectId === projectId);
    }

    // Annotations
    getAnnotations() {
        return this.get(STORAGE_KEYS.ANNOTATIONS) || [];
    }

    setAnnotations(annotations) {
        return this.set(STORAGE_KEYS.ANNOTATIONS, annotations);
    }

    addAnnotation(annotation) {
        const annotations = this.getAnnotations();
        annotations.push(annotation);
        return this.setAnnotations(annotations);
    }

    updateAnnotation(annotationId, updates) {
        const annotations = this.getAnnotations();
        const index = annotations.findIndex(a => a.id === annotationId);
        if (index !== -1) {
            annotations[index] = { ...annotations[index], ...updates };
            return this.setAnnotations(annotations);
        }
        return false;
    }

    deleteAnnotation(annotationId) {
        const annotations = this.getAnnotations();
        const filtered = annotations.filter(a => a.id !== annotationId);
        return this.setAnnotations(filtered);
    }

    getAnnotationsByImage(imageId) {
        const annotations = this.getAnnotations();
        return annotations.filter(a => a.imageId === imageId);
    }

    getAnnotationsByAnnotator(annotatorId) {
        const annotations = this.getAnnotations();
        return annotations.filter(a => a.annotatorId === annotatorId);
    }

    // Reviews
    getReviews() {
        return this.get(STORAGE_KEYS.REVIEWS) || [];
    }

    setReviews(reviews) {
        return this.set(STORAGE_KEYS.REVIEWS, reviews);
    }

    addReview(review) {
        const reviews = this.getReviews();
        reviews.push(review);
        return this.setReviews(reviews);
    }

    updateReview(reviewId, updates) {
        const reviews = this.getReviews();
        const index = reviews.findIndex(r => r.id === reviewId);
        if (index !== -1) {
            reviews[index] = { ...reviews[index], ...updates };
            return this.setReviews(reviews);
        }
        return false;
    }

    getReviewsByAnnotation(annotationId) {
        const reviews = this.getReviews();
        return reviews.filter(r => r.annotationId === annotationId);
    }

    // Tasks
    getTasks() {
        return this.get(STORAGE_KEYS.TASKS) || [];
    }

    setTasks(tasks) {
        return this.set(STORAGE_KEYS.TASKS, tasks);
    }

    addTask(task) {
        const tasks = this.getTasks();
        tasks.push(task);
        return this.setTasks(tasks);
    }

    updateTask(taskId, updates) {
        const tasks = this.getTasks();
        const index = tasks.findIndex(t => t.id === taskId);
        if (index !== -1) {
            tasks[index] = { ...tasks[index], ...updates };
            return this.setTasks(tasks);
        }
        return false;
    }

    deleteTask(taskId) {
        const tasks = this.getTasks();
        const filtered = tasks.filter(t => t.id !== taskId);
        return this.setTasks(filtered);
    }

    getTasksByProject(projectId) {
        const tasks = this.getTasks();
        return tasks.filter(t => t.projectId === projectId);
    }

    getTasksByAssignee(userId) {
        const tasks = this.getTasks();
        return tasks.filter(t => t.assignedTo === userId);
    }

    // Activity Logs
    getActivityLogs() {
        return this.get(STORAGE_KEYS.ACTIVITY_LOGS) || [];
    }

    addActivityLog(log) {
        const logs = this.getActivityLogs();
        logs.unshift(log); // Add to beginning
        // Keep only last 1000 logs
        if (logs.length > 1000) {
            logs.splice(1000);
        }
        return this.set(STORAGE_KEYS.ACTIVITY_LOGS, logs);
    }

    // Theme
    getTheme() {
        return this.get(STORAGE_KEYS.THEME) || 'light';
    }

    setTheme(theme) {
        return this.set(STORAGE_KEYS.THEME, theme);
    }

    // Initialize with sample data
    initializeSampleData() {
        // Check if already initialized
        if (this.getUsers().length > 0) {
            return false;
        }

        // Sample users
        const users = [
            {
                id: 'user-admin-1',
                name: 'Admin User',
                email: 'admin@datalabel.com',
                password: 'admin123',
                role: 'admin',
                avatar: null,
                createdAt: new Date().toISOString(),
                stats: {
                    projectsCreated: 0,
                    tasksCompleted: 0
                }
            },
            {
                id: 'user-manager-1',
                name: 'Nguyễn Văn Manager',
                email: 'manager@datalabel.com',
                password: 'manager123',
                role: 'manager',
                avatar: null,
                createdAt: new Date().toISOString(),
                stats: {
                    projectsCreated: 2,
                    tasksAssigned: 15
                }
            },
            {
                id: 'user-reviewer-1',
                name: 'Trần Thị Reviewer',
                email: 'reviewer@datalabel.com',
                password: 'reviewer123',
                role: 'reviewer',
                avatar: null,
                createdAt: new Date().toISOString(),
                stats: {
                    reviewsCompleted: 45,
                    approvalRate: 85
                }
            },
            {
                id: 'user-annotator-1',
                name: 'Lê Văn Annotator',
                email: 'annotator@datalabel.com',
                password: 'annotator123',
                role: 'annotator',
                avatar: null,
                createdAt: new Date().toISOString(),
                stats: {
                    annotationsCompleted: 120,
                    accuracy: 92
                }
            }
        ];

        this.setUsers(users);

        // Sample projects
        const projects = [
            {
                id: 'project-1',
                name: 'Phát hiện đối tượng trong giao thông',
                description: 'Gán nhãn các phương tiện giao thông trong ảnh đường phố',
                managerId: 'user-manager-1',
                status: 'active',
                createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
                labelSet: [
                    { id: 'label-1', name: 'Xe ô tô', color: '#3b82f6', category: 'vehicle' },
                    { id: 'label-2', name: 'Xe máy', color: '#10b981', category: 'vehicle' },
                    { id: 'label-3', name: 'Người đi bộ', color: '#f59e0b', category: 'person' },
                    { id: 'label-4', name: 'Xe đạp', color: '#8b5cf6', category: 'vehicle' }
                ],
                annotationType: 'bbox',
                guidelines: 'Vẽ khung bao quanh toàn bộ đối tượng. Đảm bảo khung chứa hoàn toàn đối tượng nhưng không quá rộng.',
                stats: {
                    totalImages: 100,
                    annotated: 65,
                    reviewed: 45,
                    approved: 40
                }
            },
            {
                id: 'project-2',
                name: 'Phân đoạn ảnh y tế',
                description: 'Phân đoạn các vùng bất thường trong ảnh X-quang',
                managerId: 'user-manager-1',
                status: 'active',
                createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
                labelSet: [
                    { id: 'label-5', name: 'Khối u', color: '#ef4444', category: 'abnormal' },
                    { id: 'label-6', name: 'Viêm nhiễm', color: '#f59e0b', category: 'abnormal' },
                    { id: 'label-7', name: 'Bình thường', color: '#10b981', category: 'normal' }
                ],
                annotationType: 'polygon',
                guidelines: 'Vẽ đường viền chính xác quanh vùng bất thường. Chú ý đến ranh giới mô.',
                stats: {
                    totalImages: 50,
                    annotated: 20,
                    reviewed: 10,
                    approved: 8
                }
            }
        ];

        this.setProjects(projects);

        // Add activity log
        this.addActivityLog({
            id: 'log-1',
            userId: 'user-admin-1',
            action: 'system_initialized',
            description: 'Hệ thống được khởi tạo với dữ liệu mẫu',
            timestamp: new Date().toISOString()
        });

        return true;
    }
}

export default new StorageService();
export { STORAGE_KEYS };
