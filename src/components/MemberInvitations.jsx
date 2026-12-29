import React, { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

export const InviteMemberDialog = ({ tripId, onClose, onSent }) => {
  const [email, setEmail] = useState('');
  const [multiplier, setMultiplier] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api.inviteMember(tripId, { email, multiplier: Number(multiplier) });
      onSent(result);
      onClose();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog invitation-dialog" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
        <h3>Add Member</h3>
        <p>Existing NexusTrip users are added immediately. New users receive an invitation to join.</p>
        <form onSubmit={submit} style={{ display: 'grid', gap: 14, marginTop: 16 }}>
          <label>Email address<input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="member@example.com" /></label>
          <label>Cost multiplier<input type="number" min="0.01" step="0.01" required value={multiplier} onChange={e => setMultiplier(e.target.value)} /></label>
          <small>Default 1×. Invitations expire after 7 days.</small>
          <small>When email delivery is unavailable, share the link from the Invitations list.</small>
          {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn-primary" disabled={busy}>{busy ? 'Processing…' : 'Add or Invite'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const memberId = value => String(value?._id || value);

export const LateJoinDialog = ({ tripId, invitation, expenses, participants, onClose, onApplied }) => {
  const newcomer = participants.find(p => memberId(p) === memberId(invitation.participantId));
  const available = expenses.filter(e => ['POSTED', 'APPROVED'].includes(e.status) &&
    !['PENDING_APPROVAL', 'REJECTED'].includes(e.approvalStatus) &&
    !e.participants?.some(p => memberId(p.memberId) === memberId(invitation.participantId)));
  const [choices, setChoices] = useState({});
  const [previews, setPreviews] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const name = id => participants.find(p => memberId(p) === memberId(id))?.name || 'Member';
  const change = (id, update) => {
    setChoices(prev => ({ ...prev, [id]: { ...prev[id], ...update } }));
    setPreviews(null);
  };
  const toggle = (expense, checked) => {
    const id = expense._id;
    if (!checked) {
      setChoices(prev => { const next = { ...prev }; delete next[id]; return next; });
    } else {
      const method = expense.participants?.[0]?.shareType;
      const values = {};
      for (const p of expense.participants || []) values[memberId(p.memberId)] = String(
        method === 'PERCENTAGE' ? (p.customPercentage ?? (expense.amount ? (p.share / expense.amount * 100).toFixed(2) : 0)) : p.share || 0
      );
      values[memberId(invitation.participantId)] = '0';
      setChoices(prev => ({ ...prev, [id]: { method: ['EQUAL', 'WEIGHTED', 'CUSTOM', 'PERCENTAGE'].includes(method) ? method : 'EQUAL', values } }));
    }
    setPreviews(null);
  };
  const entries = () => available.filter(e => choices[e._id]).map(e => {
    const choice = choices[e._id];
    const ids = [...new Set([...(e.participants || []).map(p => memberId(p.memberId)), memberId(invitation.participantId)])];
    return {
      expenseId: e._id, splitMethod: choice.method,
      participants: ids.map(id => ({
        memberId: id,
        ...(choice.method === 'CUSTOM' ? { customAmount: Number(choice.values[id] || 0) } : {}),
        ...(choice.method === 'PERCENTAGE' ? { customPercentage: Number(choice.values[id] || 0) } : {})
      }))
    };
  });
  const preview = async () => {
    setBusy(true); setError('');
    try { setPreviews((await api.lateJoin(tripId, invitation._id, 'preview', entries())).previews); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  const apply = async () => {
    setBusy(true); setError('');
    try {
      const data = entries().map(item => ({ ...item, updatedAt: previews.find(p => memberId(p.expenseId) === memberId(item.expenseId))?.updatedAt }));
      await api.lateJoin(tripId, invitation._id, 'apply', data);
      onApplied();
      onClose();
    } catch (err) { setError(err.message); setPreviews(null); }
    finally { setBusy(false); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog invitation-dialog" style={{ maxWidth: 620, maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <h3>Include {newcomer?.name || 'Member'} in Previous Expenses</h3>
        <p>Select expenses to adjust. Recorded payments will remain unchanged.</p>
        {!available.length && <p>No eligible previous expenses.</p>}
        {!previews && available.map(expense => {
          const choice = choices[expense._id];
          const ids = [...new Set([...(expense.participants || []).map(p => memberId(p.memberId)), memberId(invitation.participantId)])];
          return <div key={expense._id} style={{ padding: '12px 0', borderBottom: '1px solid var(--color-border)' }}>
            <label><input type="checkbox" checked={!!choice} onChange={e => toggle(expense, e.target.checked)} /> {expense.description} · {expense.currency} {expense.amount}</label>
            {choice && <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
              <select value={choice.method} onChange={e => {
                const method = e.target.value;
                const values = {};
                for (const p of expense.participants || []) values[memberId(p.memberId)] = String(method === 'PERCENTAGE' ? (expense.amount ? (p.share / expense.amount * 100).toFixed(2) : 0) : p.share || 0);
                values[memberId(invitation.participantId)] = '0';
                change(expense._id, { method, values });
              }}>
                <option value="EQUAL">Equal</option><option value="WEIGHTED">Multiplier</option>
                <option value="CUSTOM">Exact amounts</option><option value="PERCENTAGE">Percentages</option>
              </select>
              {['CUSTOM', 'PERCENTAGE'].includes(choice.method) && ids.map(id => <label key={id}>
                {name(id)} {choice.method === 'PERCENTAGE' ? '(%)' : '(amount)'}
                <input type="number" min="0" step="0.01" value={choice.values[id] ?? '0'} onChange={e => change(expense._id, { values: { ...choice.values, [id]: e.target.value } })} />
              </label>)}
            </div>}
          </div>;
        })}
        {previews?.map(p => <div key={p.expenseId} style={{ padding: '12px 0' }}>
          <strong>{p.description}</strong>
          {p.after.map(s => <div key={memberId(s.memberId)}>{name(s.memberId)} · {Number(p.before.find(b => memberId(b.memberId) === memberId(s.memberId))?.share || 0).toFixed(2)} → {Number(s.share).toFixed(2)}</div>)}
        </div>)}
        {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
          <button className="btn-secondary" onClick={previews ? () => setPreviews(null) : onClose}>{previews ? 'Back to selection' : 'Cancel'}</button>
          <button className="btn-primary" disabled={busy || (!previews && !Object.keys(choices).length)} onClick={previews ? apply : preview}>
            {busy ? 'Working…' : previews ? 'Confirm Changes' : 'Preview Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const InvitationList = ({ tripId, tripName, expenses, participants, refreshKey, onRefresh }) => {
  const [invitations, setInvitations] = useState([]);
  const [emailConfigured, setEmailConfigured] = useState(null);
  const [shareId, setShareId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [lateInvite, setLateInvite] = useState(null);
  const [dismissingId, setDismissingId] = useState(null);
  const refreshedInvites = useRef(new Set());
  const load = async () => {
    try {
      const res = await api.getInvitations(tripId);
      setInvitations(res.invitations);
      setEmailConfigured(res.emailConfigured);
      for (const invite of res.invitations) {
        if (invite.status === 'accepted' && invite.participantId &&
            !participants.some(p => memberId(p) === memberId(invite.participantId) && ['active', 'confirmed'].includes(p.status)) &&
            !refreshedInvites.current.has(invite._id)) {
          refreshedInvites.current.add(invite._id);
          onRefresh();
        }
      }
      setError('');
    }
    catch (err) { setError(err.message); }
  };
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [tripId, refreshKey]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => { setCopied(false); setShareId(null); }, 3000);
    return () => clearTimeout(timer);
  }, [copied, shareId]);
  const action = async (id, type) => {
    try { await api.invitationAction(tripId, id, type); await load(); }
    catch (err) { setError(err.message); }
  };
  const dismiss = async id => {
    setDismissingId(id);
    try {
      await api.invitationAction(tripId, id, 'dismiss');
      setInvitations(current => current.filter(invite => invite._id !== id));
      setError('');
    } catch (err) { setError(err.message); }
    finally { setDismissingId(null); }
  };
  const invitationLink = id => window.location.origin + '/invitations/' + encodeURIComponent(id);
  const share = async id => {
    setShareId(id);
    setCopied(false);
    try {
      await navigator.clipboard.writeText(invitationLink(id));
      setCopied(true);
    } catch {
      // The visible link can still be selected and copied manually.
    }
  };
  const emailLink = invite => 'mailto:' + encodeURIComponent(invite.email) +
    '?subject=' + encodeURIComponent('Invitation to ' + (tripName || 'your trip')) +
    '&body=' + encodeURIComponent('You are invited to ' + (tripName || 'a trip') +
      '. Open this link to accept or decline. Sign in with the invited email address.\n\n' + invitationLink(invite._id));
  return <section className="invitation-list" aria-labelledby="invitation-list-title">
    <div className="invitation-list-heading"><h3 id="invitation-list-title">Invitations</h3><span>{invitations.length} total</span></div>
    {emailConfigured === false && invitations.some(i => i.status === 'pending') && <p className="invitation-notice" role="status">Automatic email is unavailable. Share a pending invitation using the link or your email app.</p>}
    {!invitations.length && <p className="invitation-empty">No invitations yet.</p>}
    {error && <p className="invitation-notice" role="alert">{error}</p>}
    {invitations.map(invite => <article key={invite._id} className="invitation-card">
      {invite.status === 'cancelled' && <button type="button" className="invitation-dismiss"
        aria-label={'Remove cancelled invitation for ' + invite.email} title="Remove from list"
        disabled={dismissingId === invite._id} onClick={() => dismiss(invite._id)}>×</button>}
      <div className="invitation-card-main">
        <div className="invitation-details">
          <div className="invitation-identity"><strong>{invite.email}</strong><span className="invitation-badge" data-status={invite.status}>{invite.addedDirectly ? 'Added' : invite.status}</span></div>
          <p>{invite.addedDirectly ? 'Added ' : invite.status === 'pending' ? 'Expires ' : 'Expiry date · '}{new Date(invite.addedDirectly ? invite.updatedAt : invite.expiresAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
          {invite.status === 'pending' && emailConfigured && <small>Email · {invite.emailDelivery || 'queued'}{invite.emailDelivery === 'delayed' ? ' (retrying)' : ''}</small>}
        </div>
        {invite.status === 'pending' && <div className="invitation-actions">
          <button className="btn-secondary" onClick={() => share(invite._id)}>{shareId === invite._id && copied ? 'Copied' : 'Copy Link'}</button>
          {emailConfigured ? <button className="btn-secondary" onClick={() => action(invite._id, 'resend')}>Resend Email</button>
            : <a className="btn-secondary" href={emailLink(invite)}>Open Email App</a>}
          <button className="invitation-cancel" onClick={() => action(invite._id, 'cancel')}>Cancel</button>
        </div>}
      </div>
      {shareId === invite._id && invite.status === 'pending' && (copied
        ? <span className="sr-only" role="status">Invitation link copied.</span>
        : <div className="invitation-share"><label htmlFor={'share-' + invite._id}>Select and copy this link</label>
          <input id={'share-' + invite._id} readOnly value={invitationLink(invite._id)} onFocus={e => e.target.select()} />
        </div>)}
      {invite.status === 'accepted' && invite.participantId && participants.some(p => memberId(p) === memberId(invite.participantId) && ['active', 'confirmed'].includes(p.status)) &&
        <button className="btn-secondary" onClick={() => setLateInvite(invite)}>Include in Previous Expenses</button>}
    </article>)}
    {lateInvite && <LateJoinDialog tripId={tripId} invitation={lateInvite} expenses={expenses} participants={participants}
      onClose={() => setLateInvite(null)} onApplied={onRefresh} />}
  </section>;
};
