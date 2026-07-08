import { supabase } from './supabase';
import type { ComplaintNote } from '@/types/types';

export async function fetchComplaintNotes(complaintId: string): Promise<ComplaintNote[]> {
  const { data, error } = await supabase
    .from('complaint_notes')
    .select('*')
    .eq('complaint_id', complaintId)
    .order('created_at', { ascending: true })
    .limit(100);
  if (error) { console.error('fetchComplaintNotes', error); return []; }
  return Array.isArray(data) ? data : [];
}

export async function addComplaintNote(
  complaintId: string,
  note: string,
  createdBy: string
): Promise<ComplaintNote | null> {
  const { data, error } = await supabase
    .from('complaint_notes')
    .insert({ complaint_id: complaintId, note: note.trim(), created_by: createdBy })
    .select()
    .maybeSingle();
  if (error) { console.error('addComplaintNote', error); return null; }
  return data;
}

export async function deleteComplaintNote(noteId: string): Promise<boolean> {
  const { error } = await supabase
    .from('complaint_notes')
    .delete()
    .eq('id', noteId);
  if (error) { console.error('deleteComplaintNote', error); return false; }
  return true;
}

export async function notifyParticipants(
  complaintId: string,
  noteId: string,
  senderUserId: string,
  senderName: string,
  complaintOrderId: string
): Promise<void> {
  // Get all distinct participants (excluding sender)
  const { data, error } = await supabase
    .from('complaint_notes')
    .select('created_by')
    .eq('complaint_id', complaintId)
    .neq('created_by', senderUserId);
  if (error) { console.error('notifyParticipants fetch', error); return; }

  const uniqueUserIds = [...new Set(
    (Array.isArray(data) ? data : [])
      .map(r => r.created_by)
      .filter((id): id is string => !!id)
  )];

  if (uniqueUserIds.length === 0) return;

  const insertPayload = uniqueUserIds.map(uid => ({
    user_id: uid,
    complaint_id: complaintId,
    note_id: noteId,
    sender_name: senderName,
    complaint_order_id: complaintOrderId,
    is_read: false,
  }));

  const { error: insertErr } = await supabase.from('note_notifications').insert(insertPayload);
  if (insertErr) console.error('notifyParticipants insert', insertErr);
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  await supabase.from('note_notifications').update({ is_read: true }).eq('id', notificationId);
}
