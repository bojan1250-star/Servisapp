import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import { Loader2, Eye, EyeOff, UserPlus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { UserRole, Profile } from '@/types/types';

const EMPTY = { username: '', fullName: '', role: 'prodavac' as UserRole, password: '' };

const ROLE_LABEL: Record<string, string> = {
  super_admin: '⭐ Super Admin',
  serviser: '🔧 Serviser',
  prodavac: '🛍️ Prodavac',
};

const RegisterUsersPanel: React.FC<{ currentUserId?: string }> = ({ currentUserId }) => {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [users, setUsers] = useState<Profile[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<Profile | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('*').order('full_name');
    if (data) setUsers(data as Profile[]);
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(form.username)) {
      toast.error('Korisničko ime smije sadržati samo slova, brojeve i _.'); return;
    }
    setLoading(true);
    try {
      const email = `${form.username.trim()}@miaoda.com`;
      const { error } = await supabase.auth.signUp({
        email,
        password: form.password,
        options: { data: { full_name: form.fullName.trim(), role: form.role } },
      });
      if (error) throw error;
      toast.success(`✅ Korisnik "${form.fullName.trim()}" (${form.role}) je uspješno registrovan.`);
      setForm(EMPTY);
      await loadUsers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Greška pri registraciji.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: { userId: confirmDelete.id },
      });
      if (error) {
        // Try to extract message from edge function response body
        const msg = await error.context?.text?.() ?? error.message ?? 'Greška pri brisanju';
        try {
          const parsed = JSON.parse(msg);
          throw new Error(parsed.error ?? msg);
        } catch { throw new Error(msg); }
      }
      if (data?.error) throw new Error(data.error);
      toast.success(`Korisnik "${confirmDelete.full_name}" je obrisan.`);
      setConfirmDelete(null);
      await loadUsers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Greška pri brisanju korisnika.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-4 px-1">
      <div className="bg-yellow-900/20 border border-yellow-700/40 rounded-lg px-4 py-3 flex items-center gap-3">
        <span className="text-yellow-400 text-xl">⭐</span>
        <div>
          <p className="text-yellow-300 text-sm font-bold">Super Admin — Upravljanje korisnicima</p>
          <p className="text-yellow-400/70 text-xs">Kreiraj i briši naloge za Servisere i Prodavce</p>
        </div>
      </div>

      {/* Registration form */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-md">
        <h2 className="text-base font-bold text-gray-200 mb-5 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-emerald-400" />
          Novi korisnik
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-gray-400">Ime i prezime</Label>
              <Input value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                placeholder="npr. Marko Kovačević" required className="bg-gray-700 border-gray-600 text-white focus:border-emerald-500" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-gray-400">Korisničko ime</Label>
              <Input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                placeholder="samo slova, brojevi, _" required className="bg-gray-700 border-gray-600 text-white focus:border-emerald-500" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-gray-400">Uloga</Label>
              <Select value={form.role} onValueChange={(v) => setForm(f => ({ ...f, role: v as UserRole }))}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="prodavac">🛍️ Prodavac</SelectItem>
                  <SelectItem value="serviser">🔧 Serviser</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-gray-400">Lozinka</Label>
              <div className="relative">
                <Input type={showPassword ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="min. 8 znakova" required minLength={8}
                  className="bg-gray-700 border-gray-600 text-white focus:border-emerald-500 pr-10" />
                <button type="button" onClick={() => setShowPassword(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
          <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold mt-2" disabled={loading}>
            {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Registruj korisnika
          </Button>
        </form>
      </div>

      {/* Users list */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-md">
        <h2 className="text-sm font-bold text-gray-300 mb-3">Svi korisnici ({users.length})</h2>
        <div className="space-y-1.5">
          {users.map(u => (
            <div key={u.id} className="flex items-center justify-between bg-gray-700/50 rounded-lg px-3 py-2">
              <div>
                <span className="text-sm font-semibold text-white">{u.full_name || '—'}</span>
                <span className="ml-2 text-[11px] text-gray-400">{ROLE_LABEL[u.role] ?? u.role}</span>
              </div>
              {u.id !== currentUserId && (
                <button onClick={() => setConfirmDelete(u)}
                  className="text-red-500 hover:text-red-400 p-1 rounded hover:bg-red-500/10 transition"
                  title="Obriši korisnika">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Confirm delete modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-red-700/50 rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-base font-bold text-red-400 mb-2">⚠️ Brisanje korisnika</h3>
            <p className="text-sm text-gray-300 mb-1">Sigurno želite obrisati korisnika:</p>
            <p className="text-base font-bold text-white mb-4">{confirmDelete.full_name}</p>
            <p className="text-xs text-red-400/70 mb-5">Ova radnja je trajna i ne može se poništiti. Svi podaci vezani za ovog korisnika ostaju, ali nalog više neće biti aktivan.</p>
            <div className="flex gap-3">
              <Button onClick={() => setConfirmDelete(null)} variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700">
                Odustani
              </Button>
              <Button onClick={handleDelete} disabled={deleting}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold">
                {deleting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Obriši
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisterUsersPanel;
