import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { FileText, Receipt, Upload } from 'lucide-react';
import { api } from '../services/api';

const blankItem = () => ({
  kind: 'itinerary', title: '', date: '', endDate: '', startTime: '', endTime: '',
  location: '', category: 'ACTIVITY', bookingType: 'transportation', provider: '',
  reference: '', cost: '', bookingStatus: 'draft', notes: '', selected: true
});
const field = { width: '100%', padding: '9px 10px', border: '1px solid var(--color-border)', borderRadius: 8, background: '#fff' };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 10 };
const label = { display: 'grid', gap: 4, fontSize: 12, fontWeight: 700 };

export const DocumentImportPanel = forwardRef(function DocumentImportPanel({ tripId, trip, participants = [], myParticipant, isHost, onRefresh, embedded = false, onComplete, onDiscard }, ref) {
  const [kind, setKind] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [expense, setExpense] = useState(null);
  const [items, setItems] = useState([]);
  const [selectedPeople, setSelectedPeople] = useState([]);
  const [bookingPayer, setBookingPayer] = useState('');
  const [warnings, setWarnings] = useState([]);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [fileName, setFileName] = useState('');
  const [extractionMethod, setExtractionMethod] = useState('');

  const reset = () => {
    setKind(''); setDocumentId(''); setExpense(null); setItems([]); setDraft(null);
    setWarnings([]); setFileName(''); setExtractionMethod(''); setSelectedPeople([]); setBookingPayer('');
  };
  const upload = async (file, type) => {
    if (!file) return;
    setBusy(true); setError(''); setNotice(''); reset();
    try {
      const data = new FormData();
      data.append('kind', type); data.append('file', file);
      if (embedded) data.append('shareToGroup', 'true');
      const result = await api.uploadTripDocument(tripId, data);
      setKind(type); setDocumentId(result.documentId); setFileName(file.name);
      setExtractionMethod(result.extractedData?.method || '');
      setWarnings(result.warnings || []);
      setSelectedPeople(participants.map(person => person._id));
      if (type === 'receipt') {
        const data = result.extractedData;
        setExpense({
          description: data.merchant || '', merchant: data.merchant || '', date: data.date || '',
          amount: data.amount ?? '', currency: data.currency || '',
          category: data.category || 'OTHER', payerId: myParticipant?._id || '',
          splitMethod: 'EQUAL'
        });
      } else {
        setItems((result.extractedData.items || []).map(item => ({ ...blankItem(), ...item, cost: item.cost ?? '', selected: true })));
      }
    } catch (err) { setError(err.message || 'Unable to read the document.'); }
    finally { setBusy(false); }
  };
  useImperativeHandle(ref, () => ({ upload }));
  const updateExpense = (key, value) => setExpense(previous => ({ ...previous, [key]: value }));
  const updateItem = (index, key, value) => setItems(previous => previous.map((item, i) => i === index ? { ...item, [key]: value } : item));
  const togglePerson = id => setSelectedPeople(previous => previous.includes(id) ? previous.filter(x => x !== id) : [...previous, id]);

  const preview = async event => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const payload = kind === 'receipt'
        ? { ...expense, documentId, amount: Number(expense.amount), participants: selectedPeople.map(memberId => ({ memberId })) }
        : { documentId, items: items.filter(item => item.selected), participantIds: selectedPeople, paidBy: bookingPayer || null };
      const result = await api.createAssistantDraft(tripId, kind === 'receipt' ? 'expense.create' : 'document.import', payload, embedded);
      setDraft(result.draft); setWarnings(result.warnings || []);
    } catch (err) { setError(err.message || 'Check the preview details.'); }
    finally { setBusy(false); }
  };
  const resolve = async operation => {
    setBusy(true); setError('');
    try {
      await api.resolveAssistantDraft(tripId, draft._id, operation);
      setDraft(null);
      if (operation === 'confirm') {
        reset(); setNotice(kind === 'receipt' ? 'Expense saved.' : 'Itinerary and bookings imported.');
        onRefresh?.();
        onComplete?.();
      }
    } catch (err) { setError(err.message || 'Unable to resolve the draft.'); }
    finally { setBusy(false); }
  };

  const peoplePicker = <fieldset style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: 10 }}>
    <legend style={{ fontSize: 12, fontWeight: 700 }}>{kind === 'receipt' ? 'Split equally among' : 'Booking participants'}</legend>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {participants.map(person => <label key={person._id} style={{ fontSize: 13 }}>
        <input type="checkbox" checked={selectedPeople.includes(person._id)} onChange={() => togglePerson(person._id)} /> {person.name}
      </label>)}
    </div>
  </fieldset>;

  return <section className={embedded ? 'trip-import-inline' : ''} style={{ background: '#fffdf8', border: '1px solid var(--color-border)', borderRadius: 16, padding: 'clamp(16px, 3vw, 24px)' }}>
    {!embedded && <><h3 style={{ margin: '0 0 8px' }}><Upload size={17} /> Attach a document</h3>
    <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>Attach a bill to draft an expense, or an itinerary PDF to preview its entries.</p></>}
    {!embedded && !draft && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      <label className="btn-secondary" style={{ cursor: 'pointer' }}><Receipt size={15} /> Attach bill
        <input hidden type="file" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={busy} onChange={e => { upload(e.target.files?.[0], 'receipt'); e.target.value = ''; }} />
      </label>
      {isHost && <label className="btn-secondary" style={{ cursor: 'pointer' }}><FileText size={15} /> Attach itinerary PDF
        <input hidden type="file" accept="application/pdf" disabled={busy} onChange={e => { upload(e.target.files?.[0], 'itinerary'); e.target.value = ''; }} />
      </label>}
    </div>}
    {busy && <p role="status">Processing document...</p>}
    {error && <p role="alert" style={{ color: '#a12626' }}>{error}</p>}
    {embedded && error && !kind && !busy && <button type="button" className="chat-secondary" onClick={() => { reset(); setError(''); onDiscard?.(); }}>Close</button>}
    {notice && <p role="status" style={{ color: '#166534' }}>{notice}</p>}
    {kind && <p style={{ fontSize: 12, color: 'var(--color-muted)' }}>{fileName}</p>}
    {kind && extractionMethod.startsWith('nvidia-') && <p style={{ fontSize: 12, color: 'var(--color-muted)' }}>Extracted with NVIDIA · Review before saving</p>}
    {kind && extractionMethod.startsWith('groq-') && <p style={{ fontSize: 12, color: 'var(--color-muted)' }}>Extracted with Groq · Review before saving</p>}
    {kind && extractionMethod.startsWith('ollama-') && <p style={{ fontSize: 12, color: 'var(--color-muted)' }}>Extracted with Ollama · Review before saving</p>}
    {kind && !draft && <form onSubmit={preview} style={{ display: 'grid', gap: 12, marginTop: 12 }}>
      {warnings.map((warning, index) => <p key={index} style={{ color: '#92400e', fontSize: 12 }}>
        {warning.index != null ? `Entry ${warning.index + 1}: ` : ''}{warning.message}
      </p>)}
      {kind === 'receipt' && expense && <>
        <strong>Review bill details</strong>
        <div style={grid}>
          {['description', 'merchant', 'date', 'amount', 'currency'].map(key => <label key={key} style={label}>
            {key[0].toUpperCase() + key.slice(1)}
            <input style={field} required={key !== 'merchant'} type={key === 'date' ? 'date' : key === 'amount' ? 'number' : 'text'}
              min={key === 'amount' ? '0.01' : undefined} step={key === 'amount' ? '0.01' : undefined}
              value={expense[key]} onChange={e => updateExpense(key, e.target.value)} />
          </label>)}
          <label style={label}>Category<select style={field} value={expense.category} onChange={e => updateExpense('category', e.target.value)}>
            {['FOOD', 'ACCOMMODATION', 'TRANSPORT', 'ACTIVITY', 'OTHER'].map(value => <option key={value}>{value}</option>)}
          </select></label>
          <label style={label}>Paid by<select style={field} required value={expense.payerId} onChange={e => updateExpense('payerId', e.target.value)}>
            <option value="">Choose payer</option>{participants.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select></label>
        </div>
        {peoplePicker}
      </>}
      {kind === 'itinerary' && <>
        <strong>Review extracted entries</strong>
        {items.map((item, index) => <fieldset key={index} style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: 12 }}>
          <legend><label style={{ fontSize: 12 }}><input type="checkbox" checked={item.selected} onChange={e => updateItem(index, 'selected', e.target.checked)} /> Entry {index + 1}</label></legend>
          <div style={grid}>
            <label style={label}>Type<select style={field} value={item.kind} onChange={e => updateItem(index, 'kind', e.target.value)}>
              <option value="itinerary">Activity</option><option value="booking">Booking</option>
            </select></label>
            {['title', 'date', 'location', 'startTime', 'endTime'].map(key => <label key={key} style={label}>{key}
              <input style={field} type={key === 'date' ? 'date' : key.endsWith('Time') ? 'time' : 'text'} value={item[key] || ''}
                onChange={e => updateItem(index, key, e.target.value)} />
            </label>)}
            <label style={label}>Category<select style={field} value={item.category} onChange={e => updateItem(index, 'category', e.target.value)}>
              {['ACTIVITY', 'FOOD', 'TRANSPORT', 'ACCOMMODATION', 'LEISURE', 'OTHER'].map(value => <option key={value}>{value}</option>)}
            </select></label>
            {item.kind === 'booking' && <>
              <label style={label}>Booking type<select style={field} value={item.bookingType} onChange={e => updateItem(index, 'bookingType', e.target.value)}>
                {['accommodation', 'transportation', 'activity', 'meal', 'other'].map(value => <option key={value}>{value}</option>)}
              </select></label>
              {['endDate', 'provider', 'reference', 'cost'].map(key => <label key={key} style={label}>{key === 'cost' ? 'Cost (' + trip.currency + ')' : key}
                <input style={field} type={key === 'endDate' ? 'date' : key === 'cost' ? 'number' : 'text'} min={key === 'cost' ? '0' : undefined}
                  step={key === 'cost' ? '0.01' : undefined} value={item[key] ?? ''} onChange={e => updateItem(index, key, e.target.value)} />
              </label>)}
              <label style={label}>Booking status<select style={field} value={item.bookingStatus} onChange={e => updateItem(index, 'bookingStatus', e.target.value)}>
                {['draft', 'requested', 'confirmed'].map(value => <option key={value}>{value}</option>)}
              </select></label>
            </>}
            <label style={label}>Estimated activity cost ({trip.currency})<input style={field} type="number" min="0" step="0.01" value={item.estimatedCost ?? ''} onChange={e => updateItem(index, 'estimatedCost', e.target.value)} /></label>
            <label style={label}>Notes<input style={field} value={item.notes || ''} onChange={e => updateItem(index, 'notes', e.target.value)} /></label>
          </div>
        </fieldset>)}
        <button type="button" className="btn-secondary" onClick={() => setItems(previous => [...previous, blankItem()])}>Add entry</button>
        {items.some(item => item.selected && item.kind === 'booking') && peoplePicker}
        {items.some(item => item.selected && item.kind === 'booking') && <label style={label}>Booking paid by
          <select style={field} value={bookingPayer} onChange={e => setBookingPayer(e.target.value)}>
            <option value="">Not recorded as paid</option>{participants.map(person => <option key={person._id} value={person._id}>{person.name}</option>)}
          </select>
        </label>}
      </>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit" className="btn-primary" disabled={busy}>Review final preview</button>
        <button type="button" className="btn-secondary" onClick={() => { reset(); onDiscard?.(); }} disabled={busy}>Discard</button>
      </div>
    </form>}
    {draft && <div style={{ marginTop: 12, padding: 12, border: '1px solid var(--color-border)', borderRadius: 10 }}>
      <strong>Confirm before saving</strong>
      {embedded ? <div className="trip-import-summary">
        {kind === 'receipt' ? <p><strong>{draft.payload.description}</strong> · {draft.payload.currency} {Number(draft.payload.amount).toFixed(2)} · {draft.payload.date}</p> :
          <ul>{(draft.payload.items || []).map((item, index) => <li key={index}><strong>{item.title}</strong> · {item.date}{item.startTime ? ' at ' + item.startTime : ''}{item.kind === 'booking' ? ' · Booking' : ''}</li>)}</ul>}
        <p>Confirm to save these details and share the original document with your trip group.</p>
      </div> :
        <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: 12 }}>{JSON.stringify(draft.payload, null, 2)}</pre>}
      {warnings.map((warning, index) => <p key={index} style={{ color: '#92400e' }}>
        {warning.index != null ? 'Entry ' + (warning.index + 1) + ': ' : ''}{warning.message}
      </p>)}
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn-primary" disabled={busy} onClick={() => resolve('confirm')}>{embedded ? 'Confirm & share with group' : 'Confirm save'}</button>
        <button className="btn-secondary" disabled={busy} onClick={() => resolve('cancel')}>Back to edit</button>
      </div>
    </div>}
  </section>;
});
