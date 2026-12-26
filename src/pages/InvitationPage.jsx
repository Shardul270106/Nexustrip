import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const InvitationPage = () => {
  const { id } = useParams();
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setData(null); setError('');
    if (!user) return;
    let current = true;
    api.getInvitation(id).then(res => { if (current) setData(res); })
      .catch(err => { if (current) setError(err.message); });
    return () => { current = false; };
  }, [id, user]);
  const respond = async action => {
    setBusy(true); setError('');
    try {
      const res = await api.respondToInvitation(id, action);
      if (action === 'accept') navigate('/trip/' + res.tripId);
      else setData(prev => ({ ...prev, invitation: { ...prev.invitation, status: 'declined' } }));
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  const query = '?invitation=' + encodeURIComponent(id);
  return <main className="card-cream" style={{ maxWidth: 520, margin: '60px auto', padding: 24 }}>
    <h2>Trip Invitation</h2>
    {loading ? <p>Loading…</p> : !user ? <>
      <p>Sign in or create an account using the email address that received this invitation.</p>
      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <Link className="btn-primary" to={'/login' + query}>Sign In</Link>
        <Link className="btn-secondary" to={'/register' + query}>Create Account</Link>
      </div>
    </> : data ? <>
      <p><strong>{data.trip.ownerName}</strong> invited you to <strong>{data.trip.name}</strong>.</p>
      <p>Status · {data.invitation.status}</p>
      {data.invitation.status === 'pending' && <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <button className="btn-primary" disabled={busy} onClick={() => respond('accept')}>Accept Invitation</button>
        <button className="btn-secondary" disabled={busy} onClick={() => respond('decline')}>Decline</button>
      </div>}
      {data.invitation.status === 'accepted' && <Link to={'/trip/' + data.trip._id}>Open trip</Link>}
    </> : !error ? <p>Loading invitation…</p> : null}
    {error && <><p role="alert" style={{ color: '#b91c1c' }}>{error}</p>
      {user && !data && <button className="btn-secondary" onClick={logout}>Switch Account</button>}</>}
  </main>;
};
