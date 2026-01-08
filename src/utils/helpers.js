// ============================================
// Utility Functions
// ============================================

/**
 * Format date to readable string
 */
export const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

/**
 * Format date to short string
 */
export const formatDateShort = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN');
};

/**
 * Format time ago
 */
export const timeAgo = (date) => {
    if (!date) return '';
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' năm trước';

    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' tháng trước';

    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' ngày trước';

    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' giờ trước';

    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' phút trước';

    return Math.floor(seconds) + ' giây trước';
};

/**
 * Generate random ID
 */
export const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

/**
 * Generate random color
 */
export const generateColor = () => {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue}, 70%, 60%)`;
};

/**
 * Calculate statistics
 */
export const calculateStats = (data, key) => {
    if (!data || data.length === 0) return { total: 0, average: 0, min: 0, max: 0 };

    const values = data.map(item => item[key] || 0);
    const total = values.reduce((sum, val) => sum + val, 0);
    const average = total / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);

    return { total, average, min, max };
};

/**
 * Group array by key
 */
export const groupBy = (array, key) => {
    return array.reduce((result, item) => {
        const group = item[key];
        if (!result[group]) {
            result[group] = [];
        }
        result[group].push(item);
        return result;
    }, {});
};

/**
 * Debounce function
 */
export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

/**
 * Download file
 */
export const downloadFile = (content, filename, type = 'application/json') => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

/**
 * Read file as text
 */
export const readFileAsText = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
};

/**
 * Read file as data URL
 */
export const readFileAsDataURL = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

/**
 * Load image
 */
export const loadImage = (src) => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
};

/**
 * Export annotations to COCO format
 */
export const exportToCOCO = (project, annotations, images) => {
    const coco = {
        info: {
            description: project.name,
            version: '1.0',
            year: new Date().getFullYear(),
            date_created: new Date().toISOString()
        },
        licenses: [],
        images: images.map((img, idx) => ({
            id: idx + 1,
            file_name: img.name,
            width: img.width,
            height: img.height
        })),
        annotations: [],
        categories: project.labelSet.map((label, idx) => ({
            id: idx + 1,
            name: label.name,
            supercategory: label.category || 'object'
        }))
    };

    let annotationId = 1;
    annotations.forEach((ann, imgIdx) => {
        if (ann.shapes) {
            ann.shapes.forEach(shape => {
                const categoryId = project.labelSet.findIndex(l => l.name === shape.label) + 1;

                if (shape.type === 'bbox') {
                    coco.annotations.push({
                        id: annotationId++,
                        image_id: imgIdx + 1,
                        category_id: categoryId,
                        bbox: [shape.x, shape.y, shape.width, shape.height],
                        area: shape.width * shape.height,
                        iscrowd: 0
                    });
                } else if (shape.type === 'polygon') {
                    const segmentation = shape.points.flatMap(p => [p.x, p.y]);
                    coco.annotations.push({
                        id: annotationId++,
                        image_id: imgIdx + 1,
                        category_id: categoryId,
                        segmentation: [segmentation],
                        area: calculatePolygonArea(shape.points),
                        iscrowd: 0
                    });
                }
            });
        }
    });

    return JSON.stringify(coco, null, 2);
};

/**
 * Export annotations to YOLO format
 */
export const exportToYOLO = (project, annotations, images) => {
    const files = {};

    // Create classes.txt
    files['classes.txt'] = project.labelSet.map(label => label.name).join('\n');

    // Create annotation files for each image
    annotations.forEach((ann, idx) => {
        const image = images[idx];
        const lines = [];

        if (ann.shapes) {
            ann.shapes.forEach(shape => {
                const classId = project.labelSet.findIndex(l => l.name === shape.label);

                if (shape.type === 'bbox') {
                    // YOLO format: class_id center_x center_y width height (normalized)
                    const centerX = (shape.x + shape.width / 2) / image.width;
                    const centerY = (shape.y + shape.height / 2) / image.height;
                    const width = shape.width / image.width;
                    const height = shape.height / image.height;

                    lines.push(`${classId} ${centerX} ${centerY} ${width} ${height}`);
                }
            });
        }

        files[`${image.name.replace(/\.[^/.]+$/, '')}.txt`] = lines.join('\n');
    });

    return files;
};

/**
 * Calculate polygon area
 */
const calculatePolygonArea = (points) => {
    let area = 0;
    for (let i = 0; i < points.length; i++) {
        const j = (i + 1) % points.length;
        area += points[i].x * points[j].y;
        area -= points[j].x * points[i].y;
    }
    return Math.abs(area / 2);
};

/**
 * Show toast notification
 */
export const showToast = (message, type = 'info') => {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
    background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 0.5rem;
    margin-bottom: 0.5rem;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    animation: slideInRight 0.3s ease-out;
  `;

    const container = document.getElementById('toast-container');
    if (container) {
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
};

/**
 * Validate email
 */
export const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

/**
 * Truncate text
 */
export const truncate = (text, length = 50) => {
    if (!text || text.length <= length) return text;
    return text.substring(0, length) + '...';
};

/**
 * Get status color
 */
export const getStatusColor = (status) => {
    const colors = {
        pending: 'gray',
        'in-progress': 'warning',
        completed: 'success',
        approved: 'success',
        rejected: 'error',
        active: 'success',
        inactive: 'gray'
    };
    return colors[status] || 'gray';
};

/**
 * Calculate progress percentage
 */
export const calculateProgress = (completed, total) => {
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
};
