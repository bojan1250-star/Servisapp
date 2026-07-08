import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import { Wrench, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername || !loginPassword) return;
    setLoading(true);
    try {
      const email = `${loginUsername.trim()}@miaoda.com`;
      const { error } = await supabase.auth.signInWithPassword({ email, password: loginPassword });
      if (error) throw error;
      navigate('/');
    } catch {
      toast.error('Pogrešno korisničko ime ili lozinka.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-indigo-600/20 border border-indigo-500/30">
            <Wrench className="w-7 h-7 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-100">PC Control 2.0</h1>
          <p className="text-sm text-gray-400">Sistem upravljanja servisom gaming uređaja</p>
        </div>
        <Card className="bg-gray-800 border-gray-700 shadow-2xl">
          <div className="border-b border-gray-700 px-5 pt-4 pb-3">
            <h2 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Prijava</h2>
          </div>
          <CardContent className="pt-5 pb-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase text-gray-400">Korisničko ime</Label>
                <Input
                  value={loginUsername}
                  onChange={e => setLoginUsername(e.target.value)}
                  placeholder="npr. marko_k"
                  required
                  className="bg-gray-700 border-gray-600 text-white focus:border-indigo-500"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase text-gray-400">Lozinka</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="bg-gray-700 border-gray-600 text-white focus:border-indigo-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Prijavi se
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
