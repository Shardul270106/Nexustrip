import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const NotificationLink = () => {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);
  const [toast, setToast] = useState(null);
  const seen = useRef(new Set());
  useEffect(() => {
    if (!user) { setUnread(0); return; }
    const load = () => api.getNotifications().then(res => {
      const unreadItems = res.notifications.filter(n => !n.readAt);
      setUnread(unreadItems.length);
      const fresh = unreadItems.find(n => !seen.current.has(n._id));
      unreadItems.forEach(n => seen.current.add(n._id));
      if (fresh) setToast(fresh);
    }).catch(() => {});
    load();
    const timer = setInterval(load, 30000);
    window.addEventListener('notifications-changed', load);
    return () => { clearInterval(timer); window.removeEventListener('notifications-changed', load); };
  }, [user]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 8000);
    return () => clearTimeout(timer);
  }, [toast]);
  if (!user) return null;
  return <><Link to="/notifications" aria-label={'Notifications, ' + unread + ' unread'} style={{ color: 'var(--color-meadow)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
    <Bell size={20} />{unread > 0 && <span style={{ fontSize: 11, fontWeight: 800 }}>{unread}</span>}
  </Link>{toast && createPortal(<div role="status" style={{ position: 'fixed', right: 16, bottom: 16, maxWidth: 340, padding: 16, borderRadius: 12, background: '#fff', color: '#122315', boxShadow: '0 4px 24px #0003', zIndex: 2000 }}>
    <strong>{toast.title}</strong><p>{toast.message}</p>
    <Link to="/notifications" onClick={() => setToast(null)}>View notifications</Link>
    <button onClick={() => setToast(null)} aria-label="Dismiss notification" style={{ float: 'right' }}>×</button>
  </div>, document.body)}</>;
};

export const NotificationsPage = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    const load = () => api.getNotifications().then(res => setItems(res.notifications)).catch(err => setError(err.message));
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);
  const open = async item => {
    try {
      await api.readNotification(item._id);
      setItems(prev => prev.map(n => n._id === item._id ? { ...n, readAt: new Date() } : n));
      window.dispatchEvent(new Event('notifications-changed'));
      if (item.path) navigate(item.path);
    } catch (err) { setError(err.message); }
  };
  return <main style={{ maxWidth: 740, margin: '32px auto', padding: 16 }}>
    <h2>Notifications</h2>
    {error && <p role="alert">{error}</p>}
    {!items.length && <p>No notifications yet.</p>}
    {items.map(item => <button key={item._id} onClick={() => open(item)} className="card-cream" style={{
      display: 'block', width: '100%', textAlign: 'left', margin: '12px 0', padding: 16,
      borderLeft: item.readAt ? '4px solid #cbd5e1' : '4px solid #16a34a', cursor: 'pointer'
    }}>
      <strong>{item.title}</strong><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString()}</small>
    </button>)}
  </main>;
};
