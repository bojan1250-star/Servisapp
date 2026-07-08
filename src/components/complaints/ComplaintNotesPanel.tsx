import React, { useState, useEffect, useCallback } from 'react';
import type { ComplaintNote, Profile } from '@/types/types';
import { fetchComplaintNotes, addComplaintNote, deleteComplaintNote, notifyParticipants } from '@/db/complaintNotes';
import { formatDate } from '@/lib/print';

interface Props {
  complaintId: string;
  complaintOrderId: string;
  userId: string;
  profilesMap: Record<string, Profile>;
}

const ComplaintNotesPanel: React.FC<Props> = ({ complaintId, complaintOrderId, userId, profilesMap }) => {
  const [notes, setNotes] = useState<ComplaintNote[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchComplaintNotes(complaintId);
    setNotes(data);
    setLoading(false);
  }, [complaintId]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSaving(true);
    const created = await addComplaintNote(complaintId, text, userId);
    if (created) {
      setNotes(prev => [...prev, created]);
      setText('');
      const senderName = profilesMap[userId]?.full_name ?? 'Nepoznat';
      notifyParticipants(complaintId, created.id, userId, senderName, complaintOrderId);
    }
    setSaving(false);
  };

  const handleDelete = async (noteId: string) => {
    const ok = await deleteComplaintNote(noteId);
    if (ok) setNotes(prev => prev.filter(n => n.id !== noteId));
  };

  return (
    <div className="mt-3 bg-gray-900/60 border border-orange-700/30 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[11px] font-bold uppercase text-orange-400 tracking-wider">📝 Tok Reklamacije</span>
        <span className="text-[10px] text-gray-500">({notes.length} unosa)</span>
      </div>

      {/* Notes list */}
      {loading ? (
        <div className="text-[11px] text-gray-500 py-2">Učitavanje...</div>
      ) : notes.length === 0 ? (
        <div className="text-[11px] text-gray-600 italic py-1">Nema unosa. Dodajte prvi status o toku reklamacije.</div>
      ) : (
        <div className="space-y-1.5 mb-3 max-h-40 overflow-y-auto pr-1">
          {notes.map(n => {
            const authorName = n.created_by ? (profilesMap[n.created_by]?.full_name ?? 'Nepoznat') : 'Nepoznat';
            const isOwn = n.created_by === userId;
            return (
              <div key={n.id} className="flex items-start gap-2 bg-gray-800/70 rounded px-2 py-1.5 group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[10px] font-bold text-orange-400">{authorName}</span>
                    {isOwn && <span className="text-[9px] text-gray-600">(ja)</span>}
                    <span className="text-[9px] text-gray-600">·</span>
                    <span className="text-[10px] text-gray-500 font-mono">{formatDate(n.created_at)}</span>
                  </div>
                  <p className="text-[12px] text-gray-200 whitespace-pre-wrap break-words">{n.note}</p>
                </div>
                {isOwn && (
                  <button
                    onClick={() => handleDelete(n.id)}
                    className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-400 text-[10px] shrink-0 transition-opacity"
                    title="Obriši unos"
                  >🗑️</button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add note form */}
      <form onSubmit={handleAdd} className="flex gap-2 items-end">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          rows={2}
          placeholder="Unesite status ili napomenu o toku reklamacije..."
          className="flex-1 min-w-0 bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-[12px] text-white focus:outline-none focus:border-orange-500 resize-none"
        />
        <button
          type="submit"
          disabled={saving || !text.trim()}
          className="shrink-0 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-bold px-3 py-1.5 rounded text-[11px] transition"
        >
          {saving ? '...' : '+ Dodaj'}
        </button>
      </form>
    </div>
  );
};

export default ComplaintNotesPanel;
