import React, { useEffect, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { DocumentImportPanel } from './DocumentImportPanel';

export const TripAssistant = ({ tripId, trip, participants, myParticipant, isHost, documentImportEnabled, onRefresh }) => {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.getAssistantMessages(tripId)
      .then(result => { if (active) setMessages(result.messages || []); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [tripId]);

  const ask = async (event) => {
    event.preventDefault();
    const message = question.trim();
    if (!message || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await api.askTripAssistant(tripId, message);
      setMessages(previous => [...previous, ...(result.messages || [])]);
      setQuestion('');
    } catch (err) {
      setError(err.message || 'Unable to answer your question.');
    } finally {
      setBusy(false);
    }
  };

  return <div style={{ maxWidth: 820, margin: '0 auto', display: 'grid', gap: 16 }}>
  <section style={{ background: '#fffdf8', border: '1px solid var(--color-border)', borderRadius: 16, padding: 'clamp(16px, 3vw, 28px)' }}>
    <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 6px' }}><Sparkles size={20} /> Trip Assistant</h2>
    <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>Your private conversation about this trip.</p>
    <div style={{ minHeight: 260, maxHeight: 480, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, padding: '12px 0' }}>
      {!messages.length && <p style={{ color: 'var(--color-muted)' }}>Ask about the itinerary, bookings, expenses or packing.</p>}
      {messages.map(item => <div key={item._id} style={{
        alignSelf: item.role === 'user' ? 'flex-end' : 'flex-start',
        maxWidth: '90%', borderRadius: 12, padding: '10px 14px',
        background: item.role === 'user' ? 'var(--color-forest-ink)' : '#f1eadb',
        color: item.role === 'user' ? '#fff' : 'var(--color-forest-ink)'
      }}>
        <strong style={{ fontSize: 11 }}>{item.role === 'user' ? 'You' : 'NexusTrip Assistant'}</strong>
        <div style={{ whiteSpace: 'pre-wrap', fontSize: 14, marginTop: 4 }}>{item.text}</div>
        {!!item.sources?.length && <div style={{ fontSize: 11, marginTop: 8, opacity: .75 }}>
          Sources: {[...new Set(item.sources.map(source => source.type))].join(', ')}
        </div>}
      </div>)}
    </div>
    {error && <p role="alert" style={{ color: '#a12626' }}>{error}</p>}
    <form onSubmit={ask} style={{ display: 'flex', gap: 8, borderTop: '1px solid var(--color-border)', paddingTop: 12 }}>
      <input aria-label="Ask the trip assistant" value={question} maxLength={2000} onChange={event => setQuestion(event.target.value)}
        placeholder="Ask about this trip..." style={{ flex: 1, minWidth: 0, padding: 10, border: '1px solid var(--color-border)', borderRadius: 8 }} />
      <button type="submit" className="btn-primary" disabled={busy || !question.trim()}><Send size={15} /> {busy ? 'Thinking' : 'Send'}</button>
    </form>
  </section>
  {documentImportEnabled && <DocumentImportPanel tripId={tripId} trip={trip} participants={participants}
    myParticipant={myParticipant} isHost={isHost} onRefresh={onRefresh} />}
  </div>;
};
