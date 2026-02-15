import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Activity, AlertCircle } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
        // CONEXÃO REAL COM O BACKEND
        const response = await fetch('http://localhost:3000/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Falha na autenticação');
        }

        // Salva o Token JWT Real
        localStorage.setItem('reveworks_token', data.access_token);
        localStorage.setItem('reveworks_user', JSON.stringify(data.user));
        
        navigate('/dashboard');
        
    } catch (err: any) {
        setError(err.message || 'Erro ao conectar com servidor');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0F172A] font-sans text-slate-900">
      <div className="hidden lg:flex w-1/2 bg-blue-600 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-900 opacity-90"></div>
        <div className="relative z-10 text-center text-white p-10">
            <div className="bg-white/10 p-6 rounded-3xl w-24 h-24 flex items-center justify-center mx-auto mb-8 backdrop-blur-md shadow-2xl">
                <Activity size={48} className="text-white"/>
            </div>
            <h1 className="text-5xl font-black mb-4 tracking-tighter">RÊVE<span className="text-blue-200">WORKS</span></h1>
            <p className="text-blue-100 text-lg font-medium max-w-md mx-auto">Gestão Inteligente de Ativos Industriais.</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-[#F8F9FC]">
        <div className="w-full max-w-md bg-white p-10 rounded-[3rem] shadow-2xl">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">Bem-vindo</h2>
                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">Acesse sua conta</p>
            </div>

            {error && (
                <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl flex items-center gap-3 mb-6 text-sm font-bold animate-pulse">
                    <AlertCircle size={20}/>
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Email</label>
                    <div className="flex items-center bg-slate-50 border-2 border-transparent focus-within:border-blue-500 rounded-2xl p-4 transition-all">
                        <Mail className="text-slate-400 mr-3" size={20}/>
                        <input type="email" required placeholder="admin@reveworks.com" value={email} onChange={e => setEmail(e.target.value)} className="bg-transparent outline-none flex-1 font-bold text-slate-700"/>
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Senha</label>
                    <div className="flex items-center bg-slate-50 border-2 border-transparent focus-within:border-blue-500 rounded-2xl p-4 transition-all">
                        <Lock className="text-slate-400 mr-3" size={20}/>
                        <input type="password" required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="bg-transparent outline-none flex-1 font-bold text-slate-700"/>
                    </div>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 shadow-xl flex items-center justify-center gap-2 group transition-all disabled:opacity-50">
                    {loading ? 'Validando...' : 'Acessar Painel'} {!loading && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform"/>}
                </button>
            </form>
        </div>
      </div>
    </div>
  );
}