import React, { useState, useRef, useEffect } from 'react';

const AnnotationCanvas = ({ project, imageId, onSave, onSkip }) => {
    const canvasRef = useRef(null);
    const [tool, setTool] = useState('bbox'); // bbox, polygon, select
    const [selectedLabel, setSelectedLabel] = useState(project.labelSet[0]);
    const [shapes, setShapes] = useState([]);
    const [currentShape, setCurrentShape] = useState(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [image, setImage] = useState(null);
    const [scale, setScale] = useState(1);

    // Load sample image
    useEffect(() => {
        const img = new Image();
        // Use generated sample image
        img.src = '/C:/Users/votra/.gemini/antigravity/brain/96311897-3282-48b3-a2fe-606f77dcc2f7/sample_traffic_image_1767684535381.png';
        img.onload = () => {
            setImage(img);
            drawCanvas(img, shapes);
        };
        // Fallback to placeholder
        img.onerror = () => {
            img.src = `https://via.placeholder.com/800x600/1a1a2e/ffffff?text=Sample+Image+${imageId}`;
            img.onload = () => {
                setImage(img);
                drawCanvas(img, shapes);
            };
        };
    }, [imageId]);

    useEffect(() => {
        if (image) {
            drawCanvas(image, shapes, currentShape);
        }
    }, [shapes, currentShape, image]);

    const drawCanvas = (img, existingShapes, tempShape = null) => {
        const canvas = canvasRef.current;
        if (!canvas || !img) return;

        const ctx = canvas.getContext('2d');

        // Set canvas size to match image
        canvas.width = img.width;
        canvas.height = img.height;

        // Draw image
        ctx.drawImage(img, 0, 0);

        // Draw existing shapes
        existingShapes.forEach(shape => {
            drawShape(ctx, shape);
        });

        // Draw current shape being drawn
        if (tempShape) {
            drawShape(ctx, tempShape, true);
        }
    };

    const drawShape = (ctx, shape, isTemp = false) => {
        const label = project.labelSet.find(l => l.id === shape.labelId);
        const color = label?.color || '#3b82f6';

        ctx.strokeStyle = color;
        ctx.fillStyle = color + '33'; // Add transparency
        ctx.lineWidth = isTemp ? 3 : 2;

        if (shape.type === 'bbox') {
            ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
            ctx.fillRect(shape.x, shape.y, shape.width, shape.height);

            // Draw label
            ctx.fillStyle = color;
            ctx.fillRect(shape.x, shape.y - 20, ctx.measureText(label?.name || '').width + 10, 20);
            ctx.fillStyle = 'white';
            ctx.font = '14px Inter, sans-serif';
            ctx.fillText(label?.name || '', shape.x + 5, shape.y - 5);
        } else if (shape.type === 'polygon' && shape.points && shape.points.length > 0) {
            ctx.beginPath();
            ctx.moveTo(shape.points[0].x, shape.points[0].y);
            shape.points.forEach(point => {
                ctx.lineTo(point.x, point.y);
            });
            if (!isTemp) {
                ctx.closePath();
            }
            ctx.stroke();
            ctx.fill();

            // Draw points
            shape.points.forEach(point => {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
                ctx.fill();
            });
        }
    };

    const getMousePos = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left) * (canvas.width / rect.width),
            y: (e.clientY - rect.top) * (canvas.height / rect.height)
        };
    };

    const handleMouseDown = (e) => {
        const pos = getMousePos(e);

        if (tool === 'bbox') {
            setIsDrawing(true);
            setCurrentShape({
                type: 'bbox',
                labelId: selectedLabel.id,
                x: pos.x,
                y: pos.y,
                width: 0,
                height: 0
            });
        } else if (tool === 'polygon') {
            if (!currentShape) {
                setCurrentShape({
                    type: 'polygon',
                    labelId: selectedLabel.id,
                    points: [pos]
                });
            } else {
                setCurrentShape({
                    ...currentShape,
                    points: [...currentShape.points, pos]
                });
            }
        }
    };

    const handleMouseMove = (e) => {
        if (!isDrawing || tool !== 'bbox' || !currentShape) return;

        const pos = getMousePos(e);
        setCurrentShape({
            ...currentShape,
            width: pos.x - currentShape.x,
            height: pos.y - currentShape.y
        });
    };

    const handleMouseUp = (e) => {
        if (tool === 'bbox' && isDrawing && currentShape) {
            if (Math.abs(currentShape.width) > 10 && Math.abs(currentShape.height) > 10) {
                setShapes([...shapes, currentShape]);
            }
            setCurrentShape(null);
            setIsDrawing(false);
        }
    };

    const handleDoubleClick = () => {
        if (tool === 'polygon' && currentShape && currentShape.points.length >= 3) {
            setShapes([...shapes, currentShape]);
            setCurrentShape(null);
        }
    };

    const handleUndo = () => {
        if (currentShape && tool === 'polygon' && currentShape.points.length > 1) {
            setCurrentShape({
                ...currentShape,
                points: currentShape.points.slice(0, -1)
            });
        } else if (shapes.length > 0) {
            setShapes(shapes.slice(0, -1));
        }
    };

    const handleClear = () => {
        setShapes([]);
        setCurrentShape(null);
    };

    const handleSave = () => {
        const annotationData = {
            shapes: shapes.map(shape => ({
                ...shape,
                label: project.labelSet.find(l => l.id === shape.labelId)?.name
            })),
            labels: project.annotationType === 'classification' ? [selectedLabel.name] : []
        };

        onSave(annotationData);
        setShapes([]);
        setCurrentShape(null);
    };

    return (
        <div className="grid grid-cols-1" style={{ gap: '1.5rem' }}>
            {/* Toolbar */}
            <div className="card">
                <div className="annotation-toolbar">
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button
                            className={`tool-button ${tool === 'bbox' ? 'active' : ''}`}
                            onClick={() => setTool('bbox')}
                            title="Bounding Box (B)"
                        >
                            📦 Khung chứa
                        </button>
                        <button
                            className={`tool-button ${tool === 'polygon' ? 'active' : ''}`}
                            onClick={() => setTool('polygon')}
                            title="Polygon (P)"
                        >
                            ⬡ Polygon
                        </button>
                        <button
                            className="tool-button"
                            onClick={handleUndo}
                            title="Undo (Ctrl+Z)"
                        >
                            ↶ Hoàn tác
                        </button>
                        <button
                            className="tool-button"
                            onClick={handleClear}
                            title="Clear all"
                        >
                            🗑️ Xóa tất cả
                        </button>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={onSkip}
                        >
                            Bỏ qua
                        </button>
                        <button
                            className="btn btn-success btn-sm"
                            onClick={handleSave}
                            disabled={shapes.length === 0}
                        >
                            Lưu & Tiếp theo
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-4" style={{ gap: '1.5rem' }}>
                {/* Canvas */}
                <div style={{ gridColumn: 'span 3' }}>
                    <div className="card">
                        <div className="annotation-canvas-container">
                            <canvas
                                ref={canvasRef}
                                className="annotation-canvas"
                                onMouseDown={handleMouseDown}
                                onMouseMove={handleMouseMove}
                                onMouseUp={handleMouseUp}
                                onDoubleClick={handleDoubleClick}
                                style={{
                                    width: '100%',
                                    height: 'auto',
                                    maxHeight: '600px',
                                    objectFit: 'contain'
                                }}
                            />
                        </div>

                        <div style={{
                            marginTop: '1rem',
                            padding: '1rem',
                            background: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-md)',
                            fontSize: '0.875rem'
                        }}>
                            <strong>Hướng dẫn:</strong>
                            <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                                <li><strong>Bounding Box:</strong> Click và kéo để vẽ khung</li>
                                <li><strong>Polygon:</strong> Click để thêm điểm, double-click để hoàn thành</li>
                                <li>Chọn nhãn từ danh sách bên phải trước khi vẽ</li>
                            </ul>
                            {project.guidelines && (
                                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                    <strong>Hướng dẫn dự án:</strong>
                                    <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                                        {project.guidelines}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Label Selection */}
                <div>
                    <div className="card">
                        <h4 style={{ marginBottom: '1rem' }}>Chọn nhãn</h4>
                        <div className="label-list">
                            {project.labelSet.map(label => (
                                <div
                                    key={label.id}
                                    className={`label-item ${selectedLabel?.id === label.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedLabel(label)}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div
                                            className="label-color"
                                            style={{ backgroundColor: label.color }}
                                        ></div>
                                        <span>{label.name}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{
                            marginTop: '1.5rem',
                            paddingTop: '1.5rem',
                            borderTop: '1px solid var(--border-color)'
                        }}>
                            <h4 style={{ marginBottom: '0.5rem' }}>Thống kê</h4>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                <div style={{ marginBottom: '0.5rem' }}>
                                    Số hình đã vẽ: <strong>{shapes.length}</strong>
                                </div>
                                <div>
                                    Công cụ: <strong>
                                        {tool === 'bbox' ? 'Bounding Box' :
                                            tool === 'polygon' ? 'Polygon' : 'Chọn'}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnnotationCanvas;
