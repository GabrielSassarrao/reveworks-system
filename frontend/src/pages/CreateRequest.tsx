import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Camera, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function CreateRequest() {
  const navigate = useNavigate();
  const [machines, setMachines] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assetId: '',
    priority: 'medium', // Sugestão do operador
  });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch('http://localhost:3000/machines').then(r => r.json()).then(setMachines);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assetId) return alert("Selecione um equipamento!");

    try {
      const res = await fetch('http://localhost:3000/work-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          status: 'requested', // Importante: Status inicial
          type: 'request'
        })
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
            setSuccess(false);
            setFormData({ title: '', description: '', assetId: '', priority: 'medium' });
            navigate('/dashboard'); // Ou volta pro dashboard
        }, 2000);
      }
    } catch (error) {
      alert("Erro ao enviar solicitação.");
    }
  };

  if (success) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-emerald-500 text-white p-8">
        <CheckCircle2 size={100} className="mb-6 animate-bounce" />
        <h1 className="text-4xl font-black uppercase text-center">Solicitação Enviada!</h1>
        <p className="text-emerald-100 font-bold mt-2">A equipe de manutenção foi notificada.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] font-sans text-slate-900 p-6 flex flex-col items-center">
      <div className="w-full max-w-lg">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-slate-400 font-bold uppercase text-xs mb-6 hover:text-slate-600"><ArrowLeft size={16}/> Voltar</button>
        
        <h1 className="text-3xl font-black text-slate-800 mb-2 uppercase tracking-tighter">Abrir Chamado</h1>
        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-8">Relate um problema para a manutenção</p>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 space-y-6">
          
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 ml-2">Equipamento com Defeito</label>
            <select 
              required 
              value={formData.assetId} 
              onChange={e => setFormData({...formData, assetId: e.target.value})}
              className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none border-r-8 border-transparent focus:bg-blue-50 transition-colors"
            >
              <option value="">Selecione...</option>
              {machines.map((m: any) => <option key={m.id} value={m.id}>{m.name} - {m.tag}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 ml-2">O que aconteceu? (Título)</label>
            <input 
              required 
              placeholder="Ex: Correia partida, Vazamento de óleo..." 
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none focus:bg-blue-50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 ml-2">Detalhes do Problema</label>
            <textarea 
              required 
              placeholder="Descreva o problema com detalhes..." 
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none h-32 resize-none focus:bg-blue-50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 ml-2">Gravidade Sugerida</label>
            <div className="grid grid-cols-3 gap-3">
                {['low', 'medium', 'high'].map((p) => (
                    <button 
                        type="button"
                        key={p}
                        onClick={() => setFormData({...formData, priority: p})}
                        className={`py-3 rounded-xl font-bold text-xs uppercase border-2 transition-all ${
                            formData.priority === p 
                            ? 'border-blue-500 bg-blue-50 text-blue-600' 
                            : 'border-slate-100 text-slate-400 hover:bg-slate-50'
                        }`}
                    >
                        {p === 'low' ? 'Baixa' : p === 'medium' ? 'Média' : 'Alta'}
                    </button>
                ))}
            </div>
          </div>

          {/* Botão Fake de Foto (para MVP) */}
          <button type="button" className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold text-xs uppercase flex items-center justify-center gap-2 hover:bg-slate-50 hover:border-slate-300 transition-all">
            <Camera size={18}/> Anexar Foto (Opcional)
          </button>

          <button type="submit" className="w-full bg-rose-500 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-rose-600 shadow-lg shadow-rose-200 transition-all flex items-center justify-center gap-2">
            <AlertCircle size={20}/> Enviar Solicitação
          </button>

        </form>
      </div>
    </div>
  );
}