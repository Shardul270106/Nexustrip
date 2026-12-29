import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ArrowRight, Inbox, Mail, Users } from 'lucide-react';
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
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [marking, setMarking] = useState(false);
  const navigate = useNavigate();
  const load = () => api.getNotifications().then(res => {
    setItems(res.notifications);
    setError('');
  }).catch(err => setError(err.message)).finally(() => setLoading(false));
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);
  const open = async item => {
    try {
      if (!item.readAt) {
        await api.readNotification(item._id);
        setItems(prev => prev.map(n => n._id === item._id ? { ...n, readAt: new Date() } : n));
        window.dispatchEvent(new Event('notifications-changed'));
      }
      setError('');
      if (item.path) navigate(item.path);
    } catch (err) { setError(err.message); }
  };
  const unread = items.filter(item => !item.readAt);
  const markAll = async () => {
    setMarking(true);
    setError('');
    const results = await Promise.allSettled(unread.map(item => api.readNotification(item._id)));
    const readIds = new Set(unread.filter((_, i) => results[i].status === 'fulfilled').map(item => item._id));
    setItems(prev => prev.map(item => readIds.has(item._id) ? { ...item, readAt: new Date() } : item));
    if (results.some(result => result.status === 'rejected')) setError('Some notifications could not be marked as read. Please try again.');
    window.dispatchEvent(new Event('notifications-changed'));
    setMarking(false);
  };
  const visible = filter === 'unread' ? unread : items;
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);
  const startYesterday = new Date(startToday);
  startYesterday.setDate(startYesterday.getDate() - 1);
  const groups = [
    ['Today', visible.filter(item => new Date(item.createdAt) >= startToday)],
    ['Yesterday', visible.filter(item => new Date(item.createdAt) >= startYesterday && new Date(item.createdAt) < startToday)],
    ['Earlier', visible.filter(item => new Date(item.createdAt) < startYesterday || !item.createdAt)]
  ];
  return <main className="notifications-page">
    <header className="notifications-header">
      <div className="notifications-heading">
        <span className="notifications-heading-icon" aria-hidden="true"><Bell size={24} /></span>
        <div><h2>Notifications</h2><p>Updates from your trips, all in one place.</p></div>
      </div>
      <button type="button" className="notifications-mark" onClick={markAll} disabled={!unread.length || marking || loading}>
        <CheckCheck size={18} aria-hidden="true" /> {marking ? 'Marking…' : 'Mark all as read'}
      </button>
    </header>
    <div className="notifications-filters" aria-label="Filter notifications">
      <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All <span>{items.length}</span></button>
      <button type="button" aria-pressed={filter === 'unread'} onClick={() => setFilter('unread')}>Unread <span>{unread.length}</span></button>
    </div>
    {error && <div className="notifications-error" role="alert">{error} <button type="button" onClick={load}>Retry</button></div>}
    {loading ? <p className="notifications-empty" role="status">Loading notifications…</p> : !visible.length && !error ?
      <div className="notifications-empty"><Inbox size={30} aria-hidden="true" />
        <strong>{filter === 'unread' ? 'You’re all caught up' : 'No notifications yet'}</strong>
        <p>{filter === 'unread' ? 'There are no unread updates right now.' : 'Trip updates will appear here when they arrive.'}</p>
      </div> : groups.map(([label, entries]) => entries.length > 0 && <section className="notifications-group" key={label} aria-label={label}>
        <h3>{label}</h3>
        <div className="notifications-list">{entries.map(item => {
          const Icon = /member|joined/i.test(item.title) ? Users : /invitation|email/i.test(item.title) ? Mail : Bell;
          return <button type="button" key={item._id} className="notification-row" data-unread={!item.readAt} onClick={() => open(item)}>
            <span className="notification-row-icon" aria-hidden="true"><Icon size={20} /></span>
            <span className="notification-row-content"><span className="notification-row-title">{item.title}
              {!item.readAt && <span className="notification-unread" aria-label="Unread" />}</span>
              <span className="notification-row-message">{item.message}</span>
              <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</time>
            </span>
            {item.path && <ArrowRight className="notification-arrow" size={19} aria-hidden="true" />}
          </button>;
        })}</div>
      </section>)}
  </main>;
};
