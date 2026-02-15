import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Package, ClipboardList, Box, CalendarClock, 
  FileText, LogOut, Plus, Trash2, Users 
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Machines() {
  const navigate = useNavigate();
  const location = useLocation();
  const [machines, setMachines] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Estados do formulário
  const [newName, setNewName] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newType, setNewType] = useState('');
  const [newLoc, setNewLoc] = useState('');

  const fetchMachines = async () => {
    try {
        const res = await fetch('http://localhost:3000/machines');
        const data = await res.json();
        setMachines(Array.isArray(data) ? data : []);
    } catch(e) { console.error("Erro ao buscar máquinas", e); }
  };

  useEffect(() => { fetchMachines(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newTag) return alert("Nome e TAG são obrigatórios!");

    try {
        const res = await fetch('http://localhost:3000/machines', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            name: newName, 
            type: newType, 
            tag: newTag, 
            location: newLoc, 
            // IMPORTANTE: Mantendo a correção de data para não quebrar o banco
            lastMaintenance: new Date(), 
            status: 'operational',
          })
        });

        if (res.ok) {
          setIsModalOpen(false);
          setNewName(''); setNewTag(''); setNewType(''); setNewLoc('');
          fetchMachines();
        } else {
            const err = await res.json();
            alert("Erro ao cadastrar: " + (err.message || "Verifique se a TAG já existe."));
        }
    } catch (error) {
        alert("Erro de conexão ao salvar máquina.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ATENÇÃO: Deseja realmente excluir esta máquina?")) return;
    try {
        await fetch(`http://localhost:3000/machines/${id}`, { method: 'DELETE' });
        fetchMachines(); 
    } catch (e) { alert("Erro ao excluir. Verifique se há ordens vinculadas."); }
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
          
          {/* --- NOVO BOTÃO ADICIONADO AQUI --- */}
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
        <div className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tighter uppercase leading-none">Gestão de Ativos</h1>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Inventário Técnico e Manutenção</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-2xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95">
            <Plus size={18} /> Novo Equipamento
          </button>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-gray-100">
              <tr>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Equipamento / TAG</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status Atual</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {machines.map((m: any) => (
                <tr key={m.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="p-6">
                    <p className="font-bold text-slate-800 text-sm leading-none">{m.name}</p>
                    <p className="text-[10px] text-blue-600 font-mono mt-1">{m.tag}</p>
                  </td>
                  <td className="p-6">
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      m.status === 'operational' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                    }`}>
                      ● {m.status === 'operational' ? 'Operando' : 'Manutenção'}
                    </span>
                  </td>
                  <td className="p-6 text-right flex justify-end gap-2">
                    <button onClick={() => navigate(`/machines/${m.id}`)} className="text-blue-600 font-black text-[10px] uppercase tracking-widest border-2 border-blue-50 px-5 py-2.5 rounded-xl hover:bg-blue-600 hover:text-white transition-all">Detalhes</button>
                    <button onClick={() => handleDelete(m.id)} className="bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white p-3 rounded-xl transition-all border border-rose-100 shadow-sm"><Trash2 size={18}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <form onSubmit={handleCreate} className="bg-white rounded-[3rem] p-10 w-full max-w-lg shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">Registrar Ativo</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-rose-500 transition-colors"><Plus className="rotate-45" size={24} /></button>
            </div>
            <div className="space-y-4">
              <input required value={newName} onChange={e => setNewName(e.target.value)} className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-slate-700" placeholder="Nome (Ex: Motor Principal)" />
              <div className="grid grid-cols-2 gap-4">
                <input required value={newTag} onChange={e => setNewTag(e.target.value)} className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-mono text-blue-600 font-bold" placeholder="TAG (Ex: MTR-01)" />
                <input required value={newType} onChange={e => setNewType(e.target.value)} className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-slate-700" placeholder="Tipo (Ex: Mecânico)" />
              </div>
              <input required value={newLoc} onChange={e => setNewLoc(e.target.value)} className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-slate-700" placeholder="Local (Ex: Setor A)" />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white py-6 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] mt-8 hover:bg-blue-700 shadow-2xl shadow-blue-100 transition-all">Salvar Equipamento</button>
          </form>
        </div>
      )}
    </div>
  );
}