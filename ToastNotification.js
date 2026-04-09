// client/src/components/common/ToastNotification.js
import React, { useState, useEffect } from 'react';

const ToastNotification = () => {
    const [visible, setVisible] = useState(false);
    const [message, setMessage] = useState('');
    const [type, setType] = useState('success');

    useEffect(() => {
        // Listen for custom events
        const handleShowToast = (event) => {
            setMessage(event.detail.message);
            setType(event.detail.type || 'success');
            setVisible(true);
            setTimeout(() => setVisible(false), 3000);
        };

        window.addEventListener('showToast', handleShowToast);
        return () => window.removeEventListener('showToast', handleShowToast);
    }, []);

    if (!visible) return null;

    return (
        <div className={`toast-notification ${type}`}>
            <span>{message}</span>
        </div>
    );
};

export const showToast = (message, type = 'success') => {
    const event = new CustomEvent('showToast', { detail: { message, type } });
    window.dispatchEvent(event);
};

export default ToastNotification;