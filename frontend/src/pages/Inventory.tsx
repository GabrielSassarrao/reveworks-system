import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Package, ClipboardList, Box, Search, Plus, 
  AlertTriangle, Edit2, LogOut, CalendarClock, FileText, Trash2, Users 
} from 'lucide-react';

export default function Inventory() {
  const navigate = useNavigate();
  const location = useLocation();
  const [parts, setParts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<any>(null);

  // Form States
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minQuantity, setMinQuantity] = useState('');

  const fetchParts = async () => {
    try {
      const res = await fetch('http://localhost:3000/parts');
      setParts(await res.json());
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchParts(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingPart ? `http://localhost:3000/parts/${editingPart.id}` : 'http://localhost:3000/parts';
    const method = editingPart ? 'PATCH' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        name, 
        sku, 
        quantity: Number(quantity), 
        minQuantity: Number(minQuantity) 
      })
    });

    setIsModalOpen(false);
    setEditingPart(null);
    setName(''); setSku(''); setQuantity(''); setMinQuantity('');
    fetchParts();
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); 
    if (!confirm("Tem certeza que deseja excluir este item do estoque?")) return;
    
    try {
      await fetch(`http://localhost:3000/parts/${id}`, { method: 'DELETE' });
      fetchParts();
    } catch (error) {
      alert("Erro ao excluir item.");
    }
  };

  const openEdit = (p: any) => {
    setEditingPart(p);
    setName(p.name); setSku(p.sku); setQuantity(p.quantity); setMinQuantity(p.minQuantity);
    setIsModalOpen(true);
  };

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
          
          {/* ABA EQUIPE ADICIONADA */}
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
          <div><h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">Estoque Técnico</h1></div>
          <button onClick={() => { setEditingPart(null); setName(''); setSku(''); setQuantity(''); setMinQuantity(''); setIsModalOpen(true); }} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-blue-600 transition-all shadow-lg"><Plus size={18} /> Adicionar Item</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {parts.map((p: any) => (
            <div key={p.id} onClick={() => openEdit(p)} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm transition-all hover:shadow-md cursor-pointer group relative">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors"><Box size={28}/></div>
                  <div className="flex gap-2">
                    {p.quantity <= p.minQuantity && <AlertTriangle className="text-rose-500 animate-pulse" size={20}/>}
                    <button onClick={(e) => handleDelete(e, p.id)} className="text-slate-300 hover:text-rose-500 transition-colors p-1"><Trash2 size={18}/></button>
                  </div>
                </div>
                <h3 className="font-black text-slate-800 uppercase text-sm leading-tight">{p.name}</h3>
                <p className="text-[10px] text-slate-400 font-mono mt-1 uppercase">REF: {p.sku}</p>
                <div className="mt-8 flex justify-between items-end border-t border-slate-50 pt-6">
                  <div><p className="text-4xl font-black text-slate-900">{p.quantity}</p><p className="text-[8px] font-black uppercase text-slate-300 tracking-widest mt-1">Saldo Atual</p></div>
                  <Edit2 size={14} className="text-slate-200 group-hover:text-blue-500 transition-colors" />
                </div>
            </div>
          ))}
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSave} className="bg-white rounded-[3rem] p-12 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-3xl font-black text-slate-800 uppercase mb-8 tracking-tighter">{editingPart ? 'Editar Peça' : 'Novo Item'}</h2>
            <div className="space-y-5">
              <input required placeholder="Nome da Peça" value={name} onChange={e => setName(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 text-sm border border-transparent focus:bg-white focus:border-blue-100 transition-all" />
              <input required placeholder="Código SKU" disabled={!!editingPart} value={sku} onChange={e => setSku(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 text-sm border border-transparent focus:bg-white focus:border-blue-100 transition-all font-mono" />
              <div className="grid grid-cols-2 gap-5">
                <input required type="number" placeholder="Quantidade" value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 text-sm border border-transparent focus:bg-white focus:border-blue-100 transition-all" />
                <input required type="number" placeholder="Mínimo" value={minQuantity} onChange={e => setMinQuantity(e.target.value)} className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 text-sm border border-transparent focus:bg-white focus:border-blue-100 transition-all" />
              </div>
            </div>
            <div className="flex gap-4 mt-10">
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 font-black text-[10px] uppercase text-slate-400 hover:bg-slate-50 rounded-2xl transition-colors">Cancelar</button>
              <button type="submit" className="bg-blue-600 text-white py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-blue-700 transition-all flex-[2]">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}