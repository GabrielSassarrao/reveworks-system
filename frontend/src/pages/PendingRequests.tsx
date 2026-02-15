import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, Clock, User, ArrowLeft, LayoutDashboard } from 'lucide-react';

export default function PendingRequests() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estado para Modal de Aprovação
  const [selectedReq, setSelectedReq] = useState<any>(null);
  const [assignTech, setAssignTech] = useState('');
  const [assignPriority, setAssignPriority] = useState('medium');

  const fetchData = async () => {
    try {
        const [rRes, uRes] = await Promise.all([
            fetch('http://localhost:3000/work-orders/requests/pending'),
            fetch('http://localhost:3000/users')
        ]);
        setRequests(await rRes.json());
        setUsers(await uRes.json());
        setLoading(false);
    } catch(e) { console.error(e); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleApprove = async () => {
    if (!assignTech) return alert("Selecione um técnico para assumir a OS!");
    
    await fetch(`http://localhost:3000/work-orders/${selectedReq.id}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ technicianId: assignTech, priority: assignPriority })
    });
    
    setSelectedReq(null);
    fetchData();
  };

  const handleReject = async (id: string) => {
    const reason = prompt("Motivo da rejeição:");
    if (!reason) return;

    await fetch(`http://localhost:3000/work-orders/${id}/reject`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
    });
    fetchData();
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] font-sans text-slate-900 p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl">
        <header className="flex justify-between items-center mb-10">
            <div>
                <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-slate-400 font-bold uppercase text-xs mb-2 hover:text-slate-600"><ArrowLeft size={16}/> Voltar</button>
                <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">Aprovações Pendentes</h1>
                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Gerencie as solicitações da operação</p>
            </div>
            <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
                <span className="text-2xl font-black text-rose-500 block text-center leading-none">{requests.length}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pendentes</span>
            </div>
        </header>

        {loading ? <p className="text-center text-slate-400 font-bold">Carregando...</p> : (
            <div className="grid gap-4">
                {requests.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100">
                        <Check size={48} className="mx-auto text-emerald-200 mb-4"/>
                        <p className="text-slate-300 font-black uppercase text-sm">Tudo limpo! Nenhuma pendência.</p>
                    </div>
                )}

                {requests.map((req: any) => (
                    <div key={req.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="bg-purple-50 text-purple-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">Solicitação</span>
                                <span className="text-slate-400 text-[10px] font-bold uppercase flex items-center gap-1"><Clock size={12}/> {new Date(req.openedAt).toLocaleString('pt-BR')}</span>
                            </div>
                            <h3 className="text-lg font-black text-slate-800">{req.title}</h3>
                            <p className="text-slate-500 text-sm mt-1 mb-3">{req.description}</p>
                            <div className="flex items-center gap-4">
                                <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100 uppercase">{req.assetName || 'Ativo Geral'}</span>
                                <span className="text-xs font-bold text-slate-400 flex items-center gap-1"><User size={12}/> Solicitante: {req.requester || 'Operador'}</span>
                            </div>
                        </div>

                        <div className="flex gap-3 w-full md:w-auto">
                            <button onClick={() => handleReject(req.id)} className="flex-1 md:flex-none border-2 border-slate-100 hover:border-rose-100 hover:bg-rose-50 hover:text-rose-600 text-slate-400 font-black text-[10px] uppercase px-6 py-3 rounded-xl transition-all">Rejeitar</button>
                            <button 
                                onClick={() => { setSelectedReq(req); setAssignPriority(req.priority || 'medium'); }} 
                                className="flex-1 md:flex-none bg-slate-900 hover:bg-blue-600 text-white font-black text-[10px] uppercase px-8 py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                            >
                                <Check size={16}/> Aprovar
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>

      {/* Modal de Aprovação */}
      {selectedReq && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white w-full max-w-md p-8 rounded-[2.5rem] shadow-2xl animate-in zoom-in-95">
                <h2 className="text-2xl font-black text-slate-800 mb-6 uppercase">Aprovar Solicitação</h2>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 ml-2">Definir Técnico Responsável</label>
                        <select value={assignTech} onChange={e => setAssignTech(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none border-r-8 border-transparent">
                            <option value="">Selecione...</option>
                            {users.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 ml-2">Confirmar Prioridade</label>
                        <select value={assignPriority} onChange={e => setAssignPriority(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none border-r-8 border-transparent">
                            <option value="low">Baixa</option>
                            <option value="medium">Média</option>
                            <option value="high">Alta</option>
                            <option value="urgent">Urgente</option>
                        </select>
                    </div>
                </div>

                <div className="flex gap-4 mt-8">
                    <button onClick={() => setSelectedReq(null)} className="flex-1 text-slate-400 font-bold text-xs uppercase hover:bg-slate-50 rounded-xl">Cancelar</button>
                    <button onClick={handleApprove} className="flex-[2] bg-emerald-500 text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 shadow-lg shadow-emerald-200">Confirmar OS</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}