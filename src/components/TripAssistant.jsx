import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, CalendarPlus, Check, ChevronRight, Compass, FileText, MapPin, MessageCircle,
  Plus, Receipt, Send, Sparkles, Users, Vote, X } from 'lucide-react';
import { api } from '../services/api';
import { DocumentImportPanel } from './DocumentImportPanel';
import { SharedPollCard, SharedTripAction } from './SharedTripActions';
import './TripAssistant.css';

const formatDay = value => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '—';
const initials = name => String(name || 'Traveler').split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
const timeLabel = value => value ? new Date(value).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';

function RouteArt() {
  return <svg className="trip-chat-route-art" viewBox="0 0 500 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".25">
      {[0, 1, 2, 3, 4, 5, 6].map(i => <path key={i} d={`M ${80 + i * 17} -20 C ${30 + i * 22} 30, ${190 + i * 12} 42, ${135 + i * 18} 82 S ${45 + i * 18} 145, ${150 + i * 16} 210`} />)}
      {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M ${270 + i * 30} -20 Q ${230 + i * 25} 40 ${315 + i * 22} 75 T ${300 + i * 30} 210`} />)}
    </g>
    <path d="M 115 128 C 180 35, 260 153, 367 51" fill="none" stroke="#c2f85d" strokeWidth="2.5" strokeDasharray="5 6" />
    <circle cx="115" cy="128" r="7" fill="#c2f85d" /><circle cx="367" cy="51" r="13" fill="#c2f85d" opacity=".22" />
    <circle cx="367" cy="51" r="6" fill="#c2f85d" />
  </svg>;
}

export function TripAssistant({ tripId, trip, participants = [], myParticipant, isHost, documentImportEnabled,
  groupPlanningEnabled, userId, onRefresh, itineraryBlocks = [], bookings = [], expenses = [] }) {
  const [messages, setMessages] = useState([]);
  const [polls, setPolls] = useState([]);
  const [text, setText] = useState('');
  const [menu, setMenu] = useState(false);
  const [action, setAction] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);
  const importRef = useRef(null);
  const billRef = useRef(null);
  const pdfRef = useRef(null);
  const scrollRef = useRef(null);
  const menuRef = useRef(null);
  const inputRef = useRef(null);
  const dialogRef = useRef(null);
  const nearBottom = useRef(true);
  const previousCount = useRef(0);
  const load = useCallback(async () => {
    const result = await api.getCoordination(tripId);
    setMessages(result.messages || []); setPolls(result.polls || []);
  }, [tripId]);

  useEffect(() => {
    let active = true;
    const refresh = () => api.getCoordination(tripId).then(result => {
      if (active) { setMessages(result.messages || []); setPolls(result.polls || []); setLoading(false); }
    }).catch(err => { if (active) { setError(err.message); setLoading(false); } });
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [tripId]);
  useEffect(() => {
    if (scrollRef.current && (nearBottom.current || !previousCount.current)) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    previousCount.current = messages.length;
  }, [messages.length, action, attachment]);
  useEffect(() => {
    if (!menu) return;
    const close = event => { if (!menuRef.current?.contains(event.target)) setMenu(false); };
    const escape = event => { if (event.key === 'Escape') setMenu(false); };
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); };
  }, [menu]);
  useEffect(() => {
    if (!preview) return;
    dialogRef.current?.showModal();
    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  const send = async event => {
    event.preventDefault();
    const value = text.trim();
    if (!value || busy) return;
    const addressed = /^@nexustrip\b/i.test(value);
    const question = addressed ? value.replace(/^@nexustrip\b[\s,:]*/i, '').trim() : value;
    if (!question) { setError('Add a question after @NexusTrip.'); return; }
    setBusy(true); setError(''); nearBottom.current = true;
    try {
      if (addressed) await api.askSharedAssistant(tripId, question);
      else await api.sendGroupMessage(tripId, value);
      setText(''); await load();
    } catch (err) { setError(err.message || 'Unable to send your message.'); }
    finally { setBusy(false); }
  };
  const chooseFile = (file, kind) => {
    if (!file) return;
    setMenu(false); setError(''); setAction(''); nearBottom.current = true;
    setAttachment({ name: file.name, kind });
    importRef.current?.upload(file, kind);
  };
  const finishAction = async () => {
    setAction(''); setAttachment(null); nearBottom.current = true;
    try { await load(); await onRefresh?.(); } catch (err) { setError(err.message); }
  };
  const openDocument = async (documentId, name) => {
    try {
      const blob = await api.getSharedTripFile(tripId, documentId);
      setPreview({ url: URL.createObjectURL(blob), type: blob.type, name: name || 'Trip document' });
    } catch (err) { setError(err.message); }
  };
  const byId = new Map(polls.map(poll => [String(poll._id), poll]));
  const next = [...itineraryBlocks].filter(item => item.status !== 'CANCELLED')
    .sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 4);
  const menuAction = kind => { setMenu(false); setAction(kind); nearBottom.current = true; };
  const usePrompt = prompt => { setText('@NexusTrip ' + prompt); inputRef.current?.focus(); };

  return <div className="trip-chat-workspace">
    <section className="trip-chat-main" aria-label="Shared trip chat">
      <header className="trip-chat-hero">
        <RouteArt />
        <div className="trip-chat-hero-content"><span className="trip-chat-kicker"><Sparkles size={14} /> Shared trip workspace</span>
          <h2>Trip Assistant</h2><p><Users size={15} /> {participants.length} travelers · Shared conversation</p></div>
      </header>
      <div className="trip-chat-scroll" ref={scrollRef} onScroll={event => {
        const el = event.currentTarget; nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }} role="log" aria-label="Group conversation" aria-live="polite">
        {loading && <p className="chat-empty">Loading conversation…</p>}
        {!loading && !messages.length && <div className="trip-chat-welcome">
          <span className="chat-assistant-avatar"><Sparkles size={19} /></span>
          <div><strong>Welcome to your trip chat</strong><p>Plan together, share a bill or itinerary, and mention @NexusTrip to ask the assistant.</p>
            <div className="chat-prompt-row">{['What is our itinerary?', 'What should we pack?', 'Show trip expenses'].map(prompt =>
              <button type="button" key={prompt} onClick={() => usePrompt(prompt)}>{prompt} <ChevronRight size={13} /></button>)}</div></div>
        </div>}
        {messages.map(message => {
          const mine = message.userId && String(message.userId) === String(userId);
          const assistant = message.kind === 'assistant';
          const activity = message.kind === 'activity';
          const poll = message.pollId && byId.get(String(message.pollId));
          return <div key={message._id} className={'trip-chat-message' + (mine ? ' is-mine' : '') + (activity ? ' is-activity' : '')}>
            <span className={'chat-avatar' + (assistant ? ' chat-assistant-avatar' : '')}>{assistant ? <Sparkles size={17} /> : initials(message.senderName)}</span>
            <div className="chat-message-content"><div className="chat-message-meta"><strong>{mine ? 'You' : message.senderName}</strong>
              <time dateTime={message.createdAt}>{timeLabel(message.createdAt)}</time></div>
              <div className="chat-bubble">{activity && <span className="chat-activity-label"><Check size={13} /> Shared update</span>}
                <p>{message.text}</p>
                {poll && <SharedPollCard poll={poll} tripId={tripId} userId={userId} isHost={isHost} onUpdate={load} />}
                {activity && message.documentId && <button type="button" className="chat-file-link" onClick={() => openDocument(message.documentId, message.documentName)}><FileText size={15} /> {message.documentName || 'View original'}</button>}
                {assistant && !!message.sources?.length && <div className="chat-source-list">Sources · {[...new Set(message.sources.map(source => source.type))].join(', ')}</div>}
              </div></div>
          </div>;
        })}
        {action && <SharedTripAction key={action} kind={action} trip={trip} tripId={tripId} isHost={isHost}
          onDone={finishAction} onCancel={() => setAction('')} />}
        {attachment && <div className="chat-attachment-label"><FileText size={16} /> {attachment.name} · Review before sharing</div>}
        <div hidden={!attachment}>
          <DocumentImportPanel ref={importRef} embedded tripId={tripId} trip={trip} participants={participants}
            myParticipant={myParticipant} isHost={isHost} onRefresh={onRefresh} onComplete={finishAction}
            onDiscard={() => setAttachment(null)} />
        </div>
      </div>
      <div className="trip-chat-composer">
        {error && <div role="alert" className="chat-error">{error}</div>}
        <form onSubmit={send} className="trip-chat-compose-row">
          <div className="chat-add-wrap" ref={menuRef}>
            <button type="button" className="chat-add-button" aria-label="Add to chat" aria-expanded={menu}
              disabled={!!action || !!attachment} onClick={() => setMenu(!menu)}><Plus size={21} /></button>
            {menu && <div className="chat-add-menu">
              {documentImportEnabled && <button type="button" onClick={() => billRef.current?.click()}><Receipt size={17} /> Upload bill</button>}
              {documentImportEnabled && isHost && <button type="button" onClick={() => pdfRef.current?.click()}><FileText size={17} /> Upload itinerary PDF</button>}
              {isHost && <button type="button" onClick={() => menuAction('itinerary')}><CalendarPlus size={17} /> Add itinerary entry</button>}
              {groupPlanningEnabled && <><button type="button" onClick={() => menuAction('place')}><MapPin size={17} /> Suggest a place</button>
                <button type="button" onClick={() => menuAction('poll')}><Vote size={17} /> Create a poll</button></>}
            </div>}
          </div>
          <input hidden ref={billRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e => { chooseFile(e.target.files?.[0], 'receipt'); e.target.value = ''; setMenu(false); }} />
          <input hidden ref={pdfRef} type="file" accept="application/pdf" onChange={e => { chooseFile(e.target.files?.[0], 'itinerary'); e.target.value = ''; setMenu(false); }} />
          <input ref={inputRef} value={text} maxLength={2000} onChange={e => setText(e.target.value)}
            aria-label="Message the trip group or mention NexusTrip" placeholder="Message the group or @NexusTrip…" />
          <button className="chat-send-button" type="submit" disabled={busy || !text.trim()} aria-label={busy ? 'Sending' : 'Send message'}><Send size={18} /></button>
        </form>
        <p><MessageCircle size={13} /> Messages and confirmed uploads are visible to your trip group.</p>
      </div>
    </section>
    <aside className="trip-chat-sidebar" aria-label="Trip overview">
      <section className="trip-chat-snapshot"><div className="snapshot-icon"><Compass size={21} /></div>
        <span className="snapshot-kicker">Trip overview</span><h3>{trip.destination || trip.name}</h3>
        <p><CalendarDays size={15} /> {formatDay(trip.start_date)} – {formatDay(trip.end_date)}</p>
      </section>
      <section className="snapshot-details"><h3>Trip at a glance</h3>
        <div className="snapshot-stats"><span><strong>{itineraryBlocks.length}</strong> Activities</span>
          <span><strong>{bookings.length}</strong> Bookings</span><span><strong>{expenses.length}</strong> Expenses</span></div>
        <h4><CalendarDays size={15} /> Itinerary</h4>
        {next.length ? <ul>{next.map(item => <li key={item._id}><span>{formatDay(item.date)}</span><strong>{item.title}</strong></li>)}</ul>
          : <p className="snapshot-empty">No itinerary entries yet. Use + in the chat to add one.</p>}
        <h4><Users size={15} /> Travelers</h4>
        <div className="snapshot-people">{participants.slice(0, 8).map(person => <span key={person._id} title={person.name}>{initials(person.name)}</span>)}</div>
      </section>
    </aside>
    {preview && <dialog ref={dialogRef} className="chat-document-dialog" onCancel={() => setPreview(null)} aria-label="Shared document preview">
      <div className="chat-document-heading"><strong>{preview.name}</strong>
        <button type="button" className="chat-icon-button" aria-label="Close preview" onClick={() => setPreview(null)}><X size={18} /></button></div>
      {preview.type.startsWith('image/') ? <img src={preview.url} alt={preview.name} /> :
        <iframe src={preview.url} title={preview.name} />}
      <a className="chat-file-link" href={preview.url} download={preview.name}>Download original</a>
    </dialog>}
  </div>;
}
