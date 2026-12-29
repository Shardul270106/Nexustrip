import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Plus, Send, ThumbsUp, ThumbsDown, Vote } from 'lucide-react';
import { api } from '../services/api';

const inputStyle = { width: '100%', padding: '9px 11px', border: '1px solid var(--color-border)', borderRadius: 8, background: '#fff' };
const panel = { background: '#fffdf8', border: '1px solid var(--color-border)', borderRadius: 16, padding: 'clamp(16px, 3vw, 24px)' };
const label = { display: 'grid', gap: 4, fontSize: 12, fontWeight: 700 };

export const GroupPlanning = ({ tripId, trip, isHost, userId, onRefresh }) => {
  const [messages, setMessages] = useState([]);
  const [polls, setPolls] = useState([]);
  const [text, setText] = useState('');
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const previousPollStates = useRef(new Map());

  const load = async () => {
    const result = await api.getCoordination(tripId);
    setMessages(result.messages || []); setPolls(result.polls || []);
  };
  useEffect(() => {
    let active = true;
    const refresh = () => api.getCoordination(tripId).then(result => {
      if (active) {
        const incoming = result.polls || [];
        if (incoming.some(poll => previousPollStates.current.get(poll._id) === 'open' && poll.status === 'approved')) onRefresh?.();
        previousPollStates.current = new Map(incoming.map(poll => [poll._id, poll.status]));
        setMessages(result.messages || []); setPolls(incoming);
      }
    }).catch(err => { if (active) setError(err.message); });
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [tripId]);

  const run = async action => {
    setBusy(true); setError('');
    try { await action(); await load(); }
    catch (err) { setError(err.message || 'Unable to update group planning.'); }
    finally { setBusy(false); }
  };
  const send = event => {
    event.preventDefault();
    if (!text.trim()) return;
    run(async () => { await api.sendGroupMessage(tripId, text.trim()); setText(''); });
  };
  const openForm = kind => setForm({
    kind, title: '', description: '', date: trip.start_date?.slice(0, 10) || '',
    startTime: '', endTime: '', location: '', category: 'ACTIVITY', estimatedCost: '',
    approvalMode: 'majority', options: 'Option 1\nOption 2'
  });
  const update = (key, value) => setForm(previous => ({ ...previous, [key]: value }));
  const publish = event => {
    event.preventDefault();
    const payload = {
      kind: form.kind, title: form.title, description: form.description, approvalMode: form.approvalMode,
      options: form.options.split('\n').map(value => value.trim()).filter(Boolean),
      place: {
        date: form.date, startTime: form.startTime, endTime: form.endTime, location: form.location,
        category: form.category, estimatedCost: form.estimatedCost === '' ? null : Number(form.estimatedCost),
        notes: form.description
      }
    };
    run(async () => { await api.createTripPoll(tripId, payload); setForm(null); });
  };
  const act = (poll, action, payload) => run(async () => {
    await api.pollAction(tripId, poll._id, action, payload);
    if (action === 'resolve') onRefresh?.();
  });
  const byId = new Map(polls.map(poll => [String(poll._id), poll]));

  const renderPoll = poll => {
    const mine = poll.votes.find(vote => String(vote.userId) === String(userId))?.option;
    const open = poll.status === 'open' && new Date(poll.closesAt).getTime() > Date.now();
    const count = option => poll.votes.filter(vote => vote.option === option).length;
    return <div style={{ border: '1px solid var(--color-border)', borderRadius: 12, padding: 12, background: '#f8f2e6', marginTop: 6 }}>
      <strong><Vote size={15} /> {poll.title}</strong>
      <p style={{ fontSize: 12, margin: '5px 0', color: 'var(--color-muted)' }}>
        {poll.kind === 'place' ? 'Place suggestion' : 'Group poll'} · {poll.status.replace('_', ' ')} · closes {new Date(poll.closesAt).toLocaleString()}
      </p>
      {poll.description && <p style={{ fontSize: 13 }}>{poll.description}</p>}
      {poll.place && <p style={{ fontSize: 13 }}>{poll.place.date} {poll.place.startTime} {poll.place.location && '· ' + poll.place.location}
        {poll.place.estimatedCost > 0 && ' · ' + poll.place.currency + ' ' + poll.place.estimatedCost}
      </p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {poll.options.map(option => <button type="button" key={option} className={mine === option ? 'btn-primary' : 'btn-secondary'}
          disabled={!open || busy} onClick={() => act(poll, 'votes', { option })}>
          {option === 'yes' ? <ThumbsUp size={13} /> : option === 'no' ? <ThumbsDown size={13} /> : null} {option} · {count(option)}
        </button>)}
      </div>
      <p style={{ fontSize: 11, color: 'var(--color-muted)' }}>{poll.votes.length} of {poll.eligibleUserIds.length} voted
        {poll.kind === 'place' && ' · ' + poll.approvalMode}
        {poll.winningOption && !open && ' · Result: ' + poll.winningOption}
      </p>
      {isHost && open && poll.kind === 'place' && poll.approvalMode !== 'majority' && <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn-secondary" disabled={busy} onClick={() => act(poll, 'decision', { option: 'approve' })}>Organizer approve</button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={() => act(poll, 'decision', { option: 'reject' })}>Organizer reject</button>
        <span style={{ fontSize: 12 }}>{poll.organizerDecision || 'Decision pending'}</span>
      </div>}
      {poll.conflict && <p style={{ color: '#92400e', fontSize: 13 }}>{poll.conflict}</p>}
      {isHost && poll.status === 'needs_review' && <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn-primary" disabled={busy} onClick={() => act(poll, 'resolve', { accept: true })}>Add despite conflict</button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={() => act(poll, 'resolve', { accept: false })}>Decline</button>
      </div>}
    </div>;
  };

  return <section style={{ ...panel, maxWidth: 850, margin: '0 auto' }}>
    <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}><MessageCircle size={20} /> Group planning</h2>
    <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>Shared chat, place suggestions and polls for this trip.</p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
      <button type="button" className="btn-secondary" onClick={() => openForm('place')}><Plus size={15} /> Suggest a place</button>
      <button type="button" className="btn-secondary" onClick={() => openForm('poll')}><Vote size={15} /> Create poll</button>
    </div>
    {form && <form onSubmit={publish} style={{ display: 'grid', gap: 10, padding: 14, background: '#f8f2e6', borderRadius: 12, marginBottom: 14 }}>
      <label style={label}>Title<input style={inputStyle} required maxLength={160} value={form.title} onChange={e => update('title', e.target.value)} /></label>
      <label style={label}>Description<textarea style={inputStyle} value={form.description} onChange={e => update('description', e.target.value)} /></label>
      {form.kind === 'place' ? <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
          {['date', 'startTime', 'endTime', 'location', 'estimatedCost'].map(key => <label key={key} style={label}>{key}
            <input style={inputStyle} required={key === 'date'} type={key === 'date' ? 'date' : key.endsWith('Time') ? 'time' : key === 'estimatedCost' ? 'number' : 'text'}
              min={key === 'estimatedCost' ? '0' : undefined} step={key === 'estimatedCost' ? '0.01' : undefined}
              value={form[key]} onChange={e => update(key, e.target.value)} />
          </label>)}
          <label style={label}>Category<select style={inputStyle} value={form.category} onChange={e => update('category', e.target.value)}>
            {['ACTIVITY', 'FOOD', 'TRANSPORT', 'ACCOMMODATION', 'LEISURE', 'OTHER'].map(value => <option key={value}>{value}</option>)}
          </select></label>
        </div>
        {isHost && <label style={label}>Approval rule<select style={inputStyle} value={form.approvalMode} onChange={e => update('approvalMode', e.target.value)}>
          <option value="majority">Majority</option><option value="organizer">Organizer</option><option value="both">Both</option>
        </select></label>}
        <p style={{ fontSize: 12 }}>An approved place will be added to the itinerary after voting closes. Conflicts go to the organizer for review.</p>
      </> : <label style={label}>Options, one per line<textarea style={inputStyle} required value={form.options} onChange={e => update('options', e.target.value)} /></label>}
      <p style={{ fontSize: 12, color: 'var(--color-muted)' }}>Voting stays open for 48 hours. Participants can change their vote.</p>
      <div style={{ display: 'flex', gap: 8 }}><button type="submit" className="btn-primary" disabled={busy}>Publish</button>
        <button type="button" className="btn-secondary" onClick={() => setForm(null)}>Cancel</button></div>
    </form>}
    {error && <p role="alert" style={{ color: '#a12626' }}>{error}</p>}
    <div style={{ display: 'grid', gap: 10, minHeight: 220, maxHeight: 580, overflowY: 'auto', padding: '8px 0 16px' }}>
      {!messages.length && <p style={{ color: 'var(--color-muted)' }}>Start a conversation or suggest a place.</p>}
      {messages.map(message => <div key={message._id} style={{ padding: 10, border: '1px solid var(--color-border)', borderRadius: 12 }}>
        <strong style={{ fontSize: 12 }}>{message.senderName}</strong>
        {message.pollId && byId.has(String(message.pollId)) ? renderPoll(byId.get(String(message.pollId)))
          : <div style={{ whiteSpace: 'pre-wrap', fontSize: 14 }}>{message.text}</div>}
      </div>)}
      {polls.filter(poll => !messages.some(message => String(message.pollId) === String(poll._id))).map(poll =>
        <div key={poll._id}>{renderPoll(poll)}</div>
      )}
    </div>
    <form onSubmit={send} style={{ display: 'flex', gap: 8 }}>
      <input style={inputStyle} value={text} maxLength={2000} onChange={e => setText(e.target.value)} placeholder="Message the group..." aria-label="Group message" />
      <button type="submit" className="btn-primary" disabled={busy || !text.trim()}><Send size={15} /> Send</button>
    </form>
  </section>;
};
