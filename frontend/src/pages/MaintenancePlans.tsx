import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Package, ClipboardList, Box, CalendarClock, 
  Plus, Play, Power, X, LogOut, FileText, Trash2, Users 
} from 'lucide-react';

export default function MaintenancePlans() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // --- ESTADOS ---
  const [plans, setPlans] = useState([]);
  const [machines, setMachines] = useState([]);
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- FORMULÁRIO ---
  const [name, setName] = useState('');
  const [assetId, setAssetId] = useState('');
  const [freq, setFreq] = useState('weekly');
  const [techId, setTechId] = useState('');
  const [checklist, setChecklist] = useState('');

  // --- CARREGAR DADOS ---
  const fetchData = async () => {
    try {
        const [pRes, mRes, uRes] = await Promise.all([
          fetch('http://localhost:3000/maintenance-plans'), 
          fetch('http://localhost:3000/machines'), 
          fetch('http://localhost:3000/users')
        ]);
        setPlans(await pRes.json());
        setMachines(await mRes.json());
        setUsers(await uRes.json());
    } catch(e) { console.error(e); }
  };

  useEffect(() => { fetchData(); }, []);

  // --- AÇÕES ---
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('http://localhost:3000/maintenance-plans', { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ 
        name, 
        assetId, 
        frequency: freq, 
        technicianId: techId, 
        checklist: checklist.split('\n') 
      }) 
    });
    setIsModalOpen(false); 
    // Limpar form
    setName(''); setAssetId(''); setChecklist('');
    fetchData();
  };

  const handleRunNow = async () => {
    if(confirm("Deseja rodar a verificação manual agora? Isso vai gerar Ordens de Serviço para planos vencidos.")) {
        await fetch('http://localhost:3000/maintenance-plans/run-scheduler', { method: 'POST' }); 
        alert("Verificação concluída!"); 
        fetchData();
    }
  };

  const togglePlan = async (id: string) => { 
    await fetch(`http://localhost:3000/maintenance-plans/${id}/toggle`, { method: 'PATCH' }); 
    fetchData(); 
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este plano de manutenção?")) return;
    try {
        await fetch(`http://localhost:3000/maintenance-plans/${id}`, { method: 'DELETE' });
        fetchData();
    } catch (e) { alert("Erro ao excluir plano."); }
  };

  // --- HELPERS ---
  const translateFreq = (f: string) => { 
      const map: any = { daily: 'Diário', weekly: 'Semanal', monthly: 'Mensal', quarterly: 'Trimestral', yearly: 'Anual' }; 
      return map[f] || f; 
  };
  
  const getMenuClass = (path: string) => 
    location.pathname.includes(path) 
      ? "flex items-center gap-3 w-full p-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase shadow-lg transition-all" 
      : "flex items-center gap-3 w-full p-3 text-slate-400 hover:bg-slate-800 rounded-xl font-bold text-xs uppercase text-left transition-all";

  return (
    <div className="flex h-screen bg-[#F8F9FC] font-sans text-slate-900">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col z-20 shrink-0">
        <div className="h-20 flex items-center px-8 border-b border-slate-800">
           <span className="text-xl font-black italic tracking-tighter">RÊVE<span className="text-blue-500">WORKS</span></span>
        </div>
        <nav className="p-4 space-y-2 flex-1 mt-4">
          <button onClick={() => navigate('/dashboard')} className={getMenuClass('/dashboard')}><LayoutDashboard size={20} /> Visão Geral</button>
          
          {/* NOVA ABA EQUIPE ADICIONADA AQUI */}
          <button onClick={() => navigate('/users')} className={getMenuClass('/users')}><Users size={20} /> Equipe</button>
          
          <button onClick={() => navigate('/machines')} className={getMenuClass('/machines')}><Package size={20} /> Ativos</button>
          <button onClick={() => navigate('/work-orders')} className={getMenuClass('/work-orders')}><ClipboardList size={20} /> Ordens</button>
          <button onClick={() => navigate('/maintenance-plans')} className={getMenuClass('/maintenance-plans')}><CalendarClock size={20} /> Planos</button>
          <button onClick={() => navigate('/inventory')} className={getMenuClass('/inventory')}><Box size={20} /> Almoxarifado</button>
          <button onClick={() => navigate('/reports')} className={getMenuClass('/reports')}><FileText size={20} /> Relatórios</button>
        </nav>
        <div className="p-4 border-t border-slate-800">
            <button onClick={() => { localStorage.removeItem('reveworks_token'); navigate('/login'); }} className="flex items-center gap-3 w-full p-3 text-rose-400 hover:bg-rose-900/20 rounded-xl font-bold text-xs uppercase transition-all"><LogOut size={20} /> Sair</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">Planos Preventivos</h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Automação de Manutenção</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleRunNow} className="bg-slate-200 text-slate-700 px-6 py-3 rounded-xl font-black text-[10px] uppercase hover:bg-slate-300 flex items-center gap-2">
              <Play size={16}/> Rodar Verificação
            </button>
            <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase hover:bg-blue-700 flex items-center gap-2 shadow-lg">
              <Plus size={16}/> Novo Plano
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
            {plans.map((plan: any) => (
                <div key={plan.id} className={`p-6 rounded-3xl border border-slate-100 flex justify-between items-center ${plan.isActive ? 'bg-white' : 'bg-slate-50 opacity-75'}`}>
                    <div className="flex items-center gap-6">
                        <div className={`p-4 rounded-2xl ${plan.isActive ? 'bg-blue-50 text-blue-500' : 'bg-slate-200 text-slate-400'}`}>
                          <CalendarClock size={24}/>
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-800 text-lg">{plan.name}</h3>
                          <div className="flex gap-3 mt-1">
                            <span className="text-[10px] bg-slate-100 px-2 py-1 rounded font-bold uppercase text-slate-500">{plan.assetName}</span>
                            <span className="text-[10px] bg-amber-50 text-amber-600 border border-amber-100 px-2 py-1 rounded font-bold uppercase">{translateFreq(plan.frequency)}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-2">Próxima Execução: {new Date(plan.nextRun).toLocaleDateString('pt-BR')}</p>
                        </div>
                    </div>
                    
                    <div className="flex gap-2">
                        <button onClick={() => handleDelete(plan.id)} className="p-3 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors" title="Excluir Plano">
                            <Trash2 size={20}/>
                        </button>
                        <button onClick={() => togglePlan(plan.id)} className={`p-3 rounded-xl transition-colors ${plan.isActive ? 'text-emerald-500 hover:bg-emerald-50' : 'text-slate-400 hover:text-slate-600'}`} title={plan.isActive ? "Desativar Plano" : "Ativar Plano"}>
                            <Power size={20}/>
                        </button>
                    </div>
                </div>
            ))}
        </div>
      </main>

      {/* MODAL CRIAR PLANO */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <form onSubmit={handleCreate} className="bg-white rounded-[3rem] p-10 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black text-slate-900 uppercase">Novo Plano</h2>
                  <button type="button" onClick={() => setIsModalOpen(false)}><X className="text-slate-400"/></button>
                </div>
                <div className="space-y-4">
                    <input required placeholder="Nome do Plano" value={name} onChange={e => setName(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 border border-slate-100"/>
                    <select required value={assetId} onChange={e => setAssetId(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 border border-slate-100">
                      <option value="">Selecione Máquina...</option>
                      {machines.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                    <div className="flex gap-2">
                        <select required value={freq} onChange={e => setFreq(e.target.value)} className="flex-1 p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 border border-slate-100">
                          <option value="daily">Diário</option>
                          <option value="weekly">Semanal</option>
                          <option value="monthly">Mensal</option>
                        </select>
                        <select value={techId} onChange={e => setTechId(e.target.value)} className="flex-1 p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 border border-slate-100">
                          <option value="">Técnico...</option>
                          {users.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </div>
                    <textarea placeholder="Checklist (um item por linha)..." value={checklist} onChange={e => setChecklist(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none h-32 font-bold text-slate-700 resize-none border border-slate-100"/>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest mt-6 hover:bg-blue-700 shadow-xl">Criar Plano</button>
            </form>
        </div>
      )}
    </div>
  );
}