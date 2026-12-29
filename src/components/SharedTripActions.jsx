import React, { useState } from 'react';
import { CalendarPlus, Check, Vote, X } from 'lucide-react';
import { api } from '../services/api';

export function SharedTripAction({ kind, trip, isHost, tripId, onDone, onCancel }) {
  const [form, setForm] = useState({
    title: '', date: trip.start_date?.slice(0, 10) || '', startTime: '', endTime: '', location: '',
    category: 'ACTIVITY', notes: '', options: '', approvalMode: 'majority'
  });
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }));
  const submit = async event => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (kind === 'itinerary') {
        const result = await api.createAssistantDraft(tripId, 'itinerary.add', form, true);
        setDraft(result.draft);
      } else {
        await api.createTripPoll(tripId, {
          kind: kind === 'place' ? 'place' : 'poll', title: form.title, description: form.notes,
          approvalMode: form.approvalMode, place: form,
          options: form.options.split('\n').map(option => option.trim()).filter(Boolean)
        });
        onDone();
      }
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const resolve = async operation => {
    setBusy(true); setError('');
    try {
      await api.resolveAssistantDraft(tripId, draft._id, operation);
      if (operation === 'confirm') onDone(); else setDraft(null);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const title = kind === 'itinerary' ? 'Add an itinerary entry' : kind === 'place' ? 'Suggest a place' : 'Create a group poll';
  return <section className="shared-action-card">
    <div className="shared-action-heading"><strong>{kind === 'itinerary' ? <CalendarPlus size={18} /> : <Vote size={18} />} {title}</strong>
      <button type="button" className="chat-icon-button" aria-label="Close action" disabled={busy} onClick={async () => {
        if (draft) await resolve('cancel');
        onCancel();
      }}><X size={17} /></button></div>
    {draft ? <div className="shared-action-form">
      <p><strong>{form.title}</strong> · {form.date}{form.startTime && ' at ' + form.startTime}</p>
      <p>Confirm to add this entry and share it with the group.</p>
      <div className="shared-action-buttons"><button type="button" className="chat-primary" disabled={busy} onClick={() => resolve('confirm')}><Check size={16} /> Confirm & share</button>
        <button type="button" className="chat-secondary" disabled={busy} onClick={() => resolve('cancel')}>Back to edit</button></div>
    </div> : <form className="shared-action-form" onSubmit={submit}>
      <label>Title<input required maxLength={160} value={form.title} onChange={e => update('title', e.target.value)} /></label>
      {kind !== 'poll' && <div className="shared-action-grid">
        <label>Date<input type="date" required min={trip.start_date?.slice(0, 10)} max={trip.end_date?.slice(0, 10)} value={form.date} onChange={e => update('date', e.target.value)} /></label>
        <label>Location<input value={form.location} onChange={e => update('location', e.target.value)} /></label>
        <label>Start time<input type="time" value={form.startTime} onChange={e => update('startTime', e.target.value)} /></label>
        <label>End time<input type="time" value={form.endTime} onChange={e => update('endTime', e.target.value)} /></label>
        <label>Category<select value={form.category} onChange={e => update('category', e.target.value)}>
          {['ACTIVITY', 'FOOD', 'TRANSPORT', 'ACCOMMODATION', 'LEISURE', 'OTHER'].map(value => <option key={value}>{value}</option>)}
        </select></label>
      </div>}
      {kind === 'poll' && <label>Options, one per line<textarea required value={form.options} onChange={e => update('options', e.target.value)} /></label>}
      <label>Notes<textarea value={form.notes} onChange={e => update('notes', e.target.value)} /></label>
      {kind === 'place' && isHost && <label>Approval rule<select value={form.approvalMode} onChange={e => update('approvalMode', e.target.value)}>
        <option value="majority">Majority</option><option value="organizer">Organizer</option><option value="both">Both</option>
      </select></label>}
      <button className="chat-primary" disabled={busy}>{busy ? 'Working…' : kind === 'itinerary' ? 'Review entry' : 'Share with group'}</button>
    </form>}
    {error && <p role="alert" className="chat-error">{error}</p>}
  </section>;
}

export function SharedPollCard({ poll, tripId, userId, isHost, onUpdate }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const open = poll.status === 'open' && new Date(poll.closesAt).getTime() > Date.now();
  const mine = poll.votes.find(vote => String(vote.userId) === String(userId))?.option;
  const act = async (action, payload) => {
    setBusy(true); setError('');
    try { await api.pollAction(tripId, poll._id, action, payload); await onUpdate(); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return <div className="shared-poll-card"><strong><Vote size={16} /> {poll.title}</strong>
    <p>{poll.kind === 'place' ? 'Place suggestion' : 'Group poll'} · {poll.status.replace('_', ' ')}</p>
    {poll.description && <p>{poll.description}</p>}
    <div className="shared-action-buttons">{poll.options.map(option => <button key={option} type="button"
      className={mine === option ? 'chat-primary' : 'chat-secondary'} disabled={!open || busy}
      onClick={() => act('votes', { option })}>{option} · {poll.votes.filter(vote => vote.option === option).length}</button>)}</div>
    {open && isHost && poll.kind === 'place' && poll.approvalMode !== 'majority' && <div className="shared-action-buttons">
      <button type="button" className="chat-secondary" disabled={busy} onClick={() => act('decision', { option: 'approve' })}>Approve</button>
      <button type="button" className="chat-secondary" disabled={busy} onClick={() => act('decision', { option: 'reject' })}>Reject</button></div>}
    {isHost && poll.status === 'needs_review' && <div className="shared-action-buttons">
      <button type="button" className="chat-secondary" disabled={busy} onClick={() => act('resolve', { accept: true })}>Add despite conflict</button>
      <button type="button" className="chat-secondary" disabled={busy} onClick={() => act('resolve', { accept: false })}>Decline</button></div>}
    {error && <p role="alert" className="chat-error">{error}</p>}
  </div>;
}
