import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ClipboardList, Box, CalendarClock, Search, Plus, MoreHorizontal, Activity, LogOut } from 'lucide-react';

export default function MachineList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [machines, setMachines] = useState([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [tag, setTag] = useState('');
  const [locationName, setLocationName] = useState('');

  const fetchMachines = async () => {
    try {
      const res = await fetch('http://localhost:3000/machines');
      const data = await res.json();
      setMachines(data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchMachines(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const res = await fetch('http://localhost:3000/machines', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          // CORREÇÃO CRÍTICA: Adicionado lastMaintenance para o backend aceitar
          body: JSON.stringify({ 
              name, 
              type, 
              tag, 
              location: locationName,
              lastMaintenance: new Date().toISOString() 
          })
        });

        if (res.ok) {
            setIsModalOpen(false);
            setName(''); setType(''); setTag(''); setLocationName('');
            fetchMachines();
        } else {
            const err = await res.json();
            alert("Erro ao cadastrar: " + (err.message || "Verifique se a TAG já existe."));
        }
    } catch (error) {
        alert("Erro de conexão com o servidor.");
    }
  };

  const filtered = machines.filter((m: any) => 
    m.name.toLowerCase().includes(search.toLowerCase()) || 
    m.tag.toLowerCase().includes(search.toLowerCase())
  );

  const getMenuClass = (path: string) => 
    location.pathname.includes(path) 
      ? "flex items-center gap-3 w-full p-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase shadow-lg transition-all"
      : "flex items-center gap-3 w-full p-3 text-slate-400 hover:bg-slate-800 rounded-xl font-bold text-xs uppercase text-left transition-all";

  return (
    <div className="flex h-screen bg-[#F8F9FC] font-sans text-slate-900">
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col z-20 shrink-0">
        <div className="h-20 flex items-center px-8 border-b border-slate-800">
           <span className="text-xl font-black italic tracking-tighter">RÊVE<span className="text-blue-500">WORKS</span></span>
        </div>
        <nav className="p-4 space-y-2 flex-1 mt-4">
          <button onClick={() => navigate('/dashboard')} className={getMenuClass('/dashboard')}><LayoutDashboard size={20} /> Visão Geral</button>
          <button onClick={() => navigate('/machines')} className={getMenuClass('/machines')}><Package size={20} /> Ativos</button>
          <button onClick={() => navigate('/work-orders')} className={getMenuClass('/work-orders')}><ClipboardList size={20} /> Ordens</button>
          <button onClick={() => navigate('/maintenance-plans')} className={getMenuClass('/maintenance-plans')}><CalendarClock size={20} /> Planos</button>
          <button onClick={() => navigate('/inventory')} className={getMenuClass('/inventory')}><Box size={20} /> Almoxarifado</button>
        </nav>
        <div className="p-4 border-t border-slate-800">
            <button className="flex items-center gap-3 w-full p-3 text-rose-400 hover:bg-rose-900/20 rounded-xl font-bold text-xs uppercase transition-all"><LogOut size={20} /> Sair</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-10">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">Gestão de Ativos</h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Inventário Técnico</p>
          </div>
          <div className="flex gap-3">
            <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center gap-2 shadow-sm w-64">
                <Search size={18} className="text-slate-400"/>
                <input placeholder="Buscar tag ou nome..." value={search} onChange={e => setSearch(e.target.value)} className="bg-transparent outline-none text-xs font-bold w-full text-slate-700"/>
            </div>
            <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg shadow-blue-200"><Plus size={16}/> Novo Equipamento</button>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden p-2">
            <div className="grid grid-cols-12 gap-4 p-6 border-b border-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                <div className="col-span-5">Equipamento / TAG</div>
                <div className="col-span-4">Status Atual</div>
                <div className="col-span-3 text-right">Ação</div>
            </div>
            <div className="space-y-1">
                {filtered.map((machine: any) => (
                    <div key={machine.id} className="grid grid-cols-12 gap-4 p-6 hover:bg-slate-50 rounded-2xl items-center transition-colors group">
                        <div className="col-span-5">
                            <h3 className="font-bold text-slate-800 text-base">{machine.name}</h3>
                            <p className="text-blue-500 text-xs font-bold font-mono uppercase mt-1">{machine.tag}</p>
                        </div>
                        <div className="col-span-4">
                            <span className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border ${machine.status === 'operational' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                                {machine.status === 'operational' ? '● Operacional' : '● Manutenção'}
                            </span>
                        </div>
                        <div className="col-span-3 text-right">
                            <button onClick={() => navigate(`/machines/${machine.id}`)} className="bg-white border border-slate-200 text-blue-600 px-6 py-3 rounded-xl font-black text-[10px] uppercase hover:bg-blue-50 hover:border-blue-100 transition-all shadow-sm">Detalhes</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <form onSubmit={handleCreate} className="bg-white rounded-[3rem] p-12 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
                <h2 className="text-3xl font-black text-slate-800 mb-8 uppercase tracking-tighter">Novo Equipamento</h2>
                <div className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Nome</label>
                        <input required placeholder="Ex: Fritadeira Industrial" value={name} onChange={e => setName(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 text-sm border border-transparent focus:bg-white focus:border-blue-100 transition-all"/>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Tipo</label>
                        <input required placeholder="Ex: Máquina de Corte" value={type} onChange={e => setType(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 text-sm border border-transparent focus:bg-white focus:border-blue-100 transition-all"/>
                    </div>
                    <div className="flex gap-4">
                        <div className="space-y-2 flex-1">
                            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">TAG</label>
                            <input required placeholder="TAG-001" value={tag} onChange={e => setTag(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 text-sm border border-transparent focus:bg-white focus:border-blue-100 transition-all"/>
                        </div>
                        <div className="space-y-2 flex-1">
                            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Local</label>
                            <input required placeholder="Setor A" value={locationName} onChange={e => setLocationName(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 text-sm border border-transparent focus:bg-white focus:border-blue-100 transition-all"/>
                        </div>
                    </div>
                </div>
                <div className="flex gap-4 mt-10">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 text-slate-400 font-black text-[10px] uppercase hover:bg-slate-50 rounded-2xl transition-colors">Cancelar</button>
                    <button type="submit" className="flex-[2] bg-blue-600 text-white py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all">Cadastrar</button>
                </div>
            </form>
        </div>
      )}
    </div>
  );
}