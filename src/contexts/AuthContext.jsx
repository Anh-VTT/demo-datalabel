import React, { createContext, useContext, useState, useEffect } from 'react';
import storage from '../services/storage';
import { generateId } from '../utils/helpers';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Initialize sample data if needed
        storage.initializeSampleData();

        // Check for existing session
        const user = storage.getCurrentUser();
        if (user) {
            setCurrentUser(user);
        }
        setLoading(false);
    }, []);

    const login = (email, password) => {
        const user = storage.getUserByEmail(email);

        if (!user) {
            throw new Error('Người dùng không tồn tại');
        }

        if (user.password !== password) {
            throw new Error('Mật khẩu không đúng');
        }

        // Update last login
        storage.updateUser(user.id, {
            lastLogin: new Date().toISOString()
        });

        // Log activity
        storage.addActivityLog({
            id: generateId(),
            userId: user.id,
            action: 'user_login',
            description: `${user.name} đã đăng nhập`,
            timestamp: new Date().toISOString()
        });

        const userWithoutPassword = { ...user };
        delete userWithoutPassword.password;

        storage.setCurrentUser(userWithoutPassword);
        setCurrentUser(userWithoutPassword);

        return userWithoutPassword;
    };

    const logout = () => {
        if (currentUser) {
            storage.addActivityLog({
                id: generateId(),
                userId: currentUser.id,
                action: 'user_logout',
                description: `${currentUser.name} đã đăng xuất`,
                timestamp: new Date().toISOString()
            });
        }

        storage.clearCurrentUser();
        setCurrentUser(null);
    };

    const register = (userData) => {
        const existingUser = storage.getUserByEmail(userData.email);

        if (existingUser) {
            throw new Error('Email đã được sử dụng');
        }

        const newUser = {
            id: generateId(),
            ...userData,
            createdAt: new Date().toISOString(),
            stats: {
                projectsCreated: 0,
                tasksCompleted: 0,
                annotationsCompleted: 0,
                reviewsCompleted: 0
            }
        };

        storage.addUser(newUser);

        storage.addActivityLog({
            id: generateId(),
            userId: newUser.id,
            action: 'user_registered',
            description: `Người dùng mới ${newUser.name} đã đăng ký`,
            timestamp: new Date().toISOString()
        });

        return newUser;
    };

    const updateProfile = (updates) => {
        if (!currentUser) {
            throw new Error('Chưa đăng nhập');
        }

        storage.updateUser(currentUser.id, updates);
        const updatedUser = storage.getUserById(currentUser.id);
        const userWithoutPassword = { ...updatedUser };
        delete userWithoutPassword.password;

        storage.setCurrentUser(userWithoutPassword);
        setCurrentUser(userWithoutPassword);

        return userWithoutPassword;
    };

    const hasRole = (role) => {
        return currentUser?.role === role;
    };

    const hasAnyRole = (roles) => {
        return roles.includes(currentUser?.role);
    };

    const value = {
        currentUser,
        loading,
        login,
        logout,
        register,
        updateProfile,
        hasRole,
        hasAnyRole,
        isAdmin: currentUser?.role === 'admin',
        isManager: currentUser?.role === 'manager',
        isReviewer: currentUser?.role === 'reviewer',
        isAnnotator: currentUser?.role === 'annotator'
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
