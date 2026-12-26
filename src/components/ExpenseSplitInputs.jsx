import React from 'react';

export function expenseSharePayload(form) {
  return (form.selectedParticipantIds || []).map(id => ({
    memberId: id,
    ...(form.splitMethod === 'CUSTOM' ? { customAmount: Number(form.splitValues?.[id] || 0) } : {}),
    ...(form.splitMethod === 'PERCENTAGE' ? { customPercentage: Number(form.splitValues?.[id] || 0) } : {})
  }));
}

export const SplitValueInputs = ({ form, setForm, participants }) => {
  if (!['CUSTOM', 'PERCENTAGE'].includes(form.splitMethod)) return null;
  const ids = form.selectedParticipantIds || [];
  const total = ids.reduce((sum, id) => sum + Number(form.splitValues?.[id] || 0), 0);
  return <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
    {ids.map(id => <label key={id}>
      {participants.find(p => String(p._id) === String(id))?.name || 'Member'}
      <input type="number" min="0" step="0.01" required value={form.splitValues?.[id] ?? ''}
        onChange={e => setForm({ ...form, splitValues: { ...form.splitValues, [id]: e.target.value } })} />
    </label>)}
    <small>Total entered · {total.toFixed(2)} {form.splitMethod === 'PERCENTAGE' ? '% of 100%' : 'of ' + Number(form.amount || 0).toFixed(2)}</small>
  </div>;
};
