import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowLeft, LayoutDashboard, Package, ClipboardList, Box, CalendarClock, 
  FileText, LogOut, Wrench, Clock, Activity, Plus, X, Users, ShieldCheck, 
  AlertCircle, Printer, MoreHorizontal, Save, Trash2, ChevronDown
} from 'lucide-react';

export default function MachineDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // --- DADOS DO SISTEMA ---
  const [machine, setMachine] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // --- CONTROLE DE MODAIS ---
  const [isNewOSModalOpen, setIsNewOSModalOpen] = useState(false);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [activeOS, setActiveOS] = useState<any>(null);

  // --- ESTADOS DE FORMULÁRIO ---
  const [newOrder, setNewOrder] = useState({ title: '', description: '', priority: 'medium', technicianId: '' });
  const [selectedTechId, setSelectedTechId] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [usedPartsList, setUsedPartsList] = useState<{ partId: string, quantity: number }[]>([]);

  // Carregamento de dados
  const fetchData = async () => {
    try {
      const [mRes, hRes, pRes, uRes] = await Promise.all([
        fetch(`http://localhost:3000/machines/${id}`),
        fetch(`http://localhost:3000/work-orders/asset/${id}`),
        fetch('http://localhost:3000/parts'),
        fetch('http://localhost:3000/users')
      ]);
      setMachine(await mRes.json());
      setHistory(await hRes.json());
      setInventory(await pRes.json());
      setUsersList(await uRes.json());
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  // --- FUNÇÕES DE GESTÃO ---
  const handleDownloadPDF = async (osId: number, osNum: string) => {
    try {
      const response = await fetch(`http://localhost:3000/reports/work-orders/${osId}`);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `OS-${osNum}.pdf`;
      link.click();
    } catch (e) { alert("Erro ao gerar relatório."); }
  };

  const openManageModal = (os: any) => {
    setActiveOS(os);
    setSelectedTechId(os.technicianId || '');
    setEditDescription(os.description || '');
    // Inicia com as peças já vinculadas ou vazio
    setUsedPartsList(os.parts?.map((p: any) => ({ partId: p.partId, quantity: p.quantity })) || []);
    setIsManageModalOpen(true);
  };

  const addPartRow = () => setUsedPartsList([...usedPartsList, { partId: '', quantity: 1 }]);
  const removePartRow = (index: number) => {
    const list = [...usedPartsList];
    list.splice(index, 1);
    setUsedPartsList(list);
  };
  const updatePartRow = (index: number, field: string, value: any) => {
    const list = [...usedPartsList];
    (list[index] as any)[field] = value;
    setUsedPartsList(list);
  };

  const handleFinishOS = async () => {
    try {
      // 1. Atualiza dados básicos (Técnico/Descrição)
      await fetch(`http://localhost:3000/work-orders/${activeOS.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ technicianId: selectedTechId, description: editDescription })
      });

      // 2. Conclui a ordem e baixa estoque
      const res = await fetch(`http://localhost:3000/work-orders/${activeOS.id}/complete`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usedParts: usedPartsList })
      });

      if (res.ok) {
        setIsManageModalOpen(false);
        fetchData();
      }
    } catch (e) { alert("Erro ao finalizar ordem."); }
  };

  const getMenuClass = (path: string) => location.pathname.includes(path) ? "flex items-center gap-3 w-full p-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase shadow-lg transition-all" : "flex items-center gap-3 w-full p-4 text-slate-400 hover:bg-slate-800 rounded-2xl font-bold text-xs uppercase text-left transition-all";

  if (loading || !machine) return <div className="h-screen flex items-center justify-center font-black text-slate-400 uppercase tracking-widest">Sincronizando...</div>;

  return (
    <div className="flex h-screen bg-[#F8F9FC] font-sans text-slate-900">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col z-20 shrink-0">
        <div className="h-20 flex items-center px-8 border-b border-slate-800"><span className="text-xl font-black italic tracking-tighter">RÊVE<span className="text-blue-500">WORKS</span></span></div>
        <nav className="p-4 space-y-2 flex-1 mt-4">
          <button onClick={() => navigate('/dashboard')} className={getMenuClass('/dashboard')}><LayoutDashboard size={20} /> Visão Geral</button>
          <button onClick={() => navigate('/users')} className={getMenuClass('/users')}><Users size={20} /> Equipe</button>
          <button onClick={() => navigate('/machines')} className={getMenuClass('/machines')}><Package size={20} /> Ativos</button>
          <button onClick={() => navigate('/work-orders')} className={getMenuClass('/work-orders')}><ClipboardList size={20} /> Ordens</button>
          <button onClick={() => navigate('/maintenance-plans')} className={getMenuClass('/maintenance-plans')}><CalendarClock size={20} /> Planos</button>
          <button onClick={() => navigate('/inventory')} className={getMenuClass('/inventory')}><Box size={20} /> Almoxarifado</button>
        </nav>
        <div className="p-4 border-t border-slate-800"><button onClick={() => navigate('/login')} className="flex items-center gap-3 w-full p-3 text-rose-400 hover:bg-rose-900/20 rounded-xl font-bold text-xs uppercase transition-all"><LogOut size={20} /> Sair</button></div>
      </aside>

      <main className="flex-1 overflow-y-auto p-12">
        <header className="flex flex-col lg:flex-row justify-between items-start gap-8 mb-10">
          <div>
            <button onClick={() => navigate('/machines')} className="flex items-center gap-2 text-slate-400 font-black uppercase text-[10px] mb-4 hover:text-blue-600 transition-all"><ArrowLeft size={14}/> Voltar</button>
            <h1 className="text-5xl font-black text-slate-800 uppercase tracking-tighter leading-none">{machine.name}</h1>
            <div className="flex gap-3 mt-3">
              <span className="px-4 py-1 bg-slate-100 rounded-xl text-[10px] font-black text-slate-500 uppercase border border-slate-200">TAG: {machine.tag}</span>
              <span className={`px-4 py-1 rounded-xl text-[10px] font-black uppercase border-2 ${machine.status === 'operational' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse'}`}>● {machine.status === 'operational' ? 'Operando' : 'Manutenção'}</span>
            </div>
          </div>
          <button onClick={() => setIsNewOSModalOpen(true)} className="bg-[#FF1F57] text-white px-10 py-5 rounded-[1.8rem] font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-105 transition-all flex items-center gap-3"><Plus size={20}/> Abrir Chamado Rápido</button>
        </header>

        {/* LISTA HISTÓRICO COM BOTÕES DA IMAGEM */}
        <div className="bg-white rounded-[3.5rem] p-10 shadow-sm border border-slate-100">
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter mb-8">Linha do Tempo / Histórico</h2>
          <div className="space-y-4">
            {history.map((h: any) => (
              <div key={h.id} className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-slate-50/50 rounded-[2.5rem] border border-slate-100 hover:bg-white hover:shadow-xl transition-all group">
                <div className="flex items-center gap-6">
                  <div className={`p-4 rounded-2xl ${h.status === 'completed' ? 'bg-emerald-50 text-emerald-500' : 'bg-blue-50 text-blue-500'}`}><Wrench size={24}/></div>
                  <div>
                    <h4 className="font-black text-slate-800 text-lg uppercase tracking-tight">{h.title}</h4>
                    <div className="flex flex-wrap gap-4 mt-1 text-[10px] font-bold text-slate-400 uppercase">
                      <span className="bg-white px-2 py-0.5 rounded border border-slate-200">{h.orderNumber}</span>
                      <span>•</span><span>{new Date(h.openedAt).toLocaleDateString('pt-BR')}</span>
                      <span>•</span><span>{h.technician || 'S/ Técnico'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-4 md:mt-0">
                  <button onClick={() => handleDownloadPDF(h.id, h.orderNumber)} className="p-3 bg-white text-slate-400 hover:text-blue-600 rounded-xl border border-slate-200 transition-colors shadow-sm"><Printer size={18}/></button>
                  {h.status !== 'completed' && (
                    <button onClick={() => openManageModal(h)} className="p-3 bg-white text-slate-400 hover:text-slate-800 rounded-xl border border-slate-200 shadow-sm"><MoreHorizontal size={18}/></button>
                  )}
                  <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border-2 ${h.status === 'completed' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-blue-500 border-blue-500'}`}>{h.status === 'completed' ? 'Finalizada' : 'Em Aberto'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* MODAL RESOLVER OS (IDÊNTICO À IMAGEM image_c4527c.png) */}
      {isManageModalOpen && activeOS && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white p-12 rounded-[3.5rem] w-full max-w-xl shadow-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-slate-900 uppercase">Resolver OS</h2>
                <button onClick={() => setIsManageModalOpen(false)}><X className="text-slate-400 hover:text-rose-500"/></button>
            </div>
            
            <div className="space-y-6">
                <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-2">Descrição</label>
                    <textarea 
                        className="w-full p-5 bg-slate-50 border-none rounded-2xl outline-none font-bold text-slate-700 h-24 resize-none" 
                        value={editDescription} 
                        onChange={e => setEditDescription(e.target.value)}
                    />
                </div>

                <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-2">Técnico Responsável</label>
                    <div className="relative">
                        <select 
                            value={selectedTechId} 
                            onChange={e => setSelectedTechId(e.target.value)} 
                            className="w-full p-5 bg-slate-50 border-none rounded-2xl outline-none font-bold text-slate-700 appearance-none cursor-pointer"
                        >
                            <option value="">Selecione...</option>
                            {usersList.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                        <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-4 px-2">
                        <label className="text-[10px] font-black uppercase text-slate-400">Peças Utilizadas</label>
                        <button onClick={addPartRow} className="text-[10px] font-black uppercase text-blue-600 flex items-center gap-1 hover:underline">
                            <Plus size={12}/> Adicionar
                        </button>
                    </div>
                    
                    <div className="space-y-3">
                        {usedPartsList.map((item, index) => (
                            <div key={index} className="flex gap-2 items-center animate-in slide-in-from-top-1">
                                <div className="relative flex-1">
                                    <select 
                                        value={item.partId} 
                                        onChange={e => updatePartRow(index, 'partId', e.target.value)} 
                                        className="w-full p-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-700 outline-none border border-slate-100 appearance-none"
                                    >
                                        <option value="">Escolha a Peça...</option>
                                        {inventory.map(p => <option key={p.id} value={p.id}>{p.name} (Saldo: {p.quantity})</option>)}
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 size-4 pointer-events-none"/>
                                </div>
                                <input 
                                    type="number" 
                                    value={item.quantity} 
                                    onChange={e => updatePartRow(index, 'quantity', Number(e.target.value))} 
                                    className="w-20 p-4 bg-slate-50 rounded-2xl font-bold text-center text-blue-600 outline-none border border-slate-100"
                                />
                                <button onClick={() => removePartRow(index)} className="p-3 text-rose-300 hover:text-rose-500 transition-colors"><Trash2 size={20}/></button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <button 
                onClick={handleFinishOS} 
                className="w-full bg-[#00C87E] text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-emerald-600 transition-all mt-10"
            >
                Concluir e Baixar Estoque
            </button>
          </div>
        </div>
      )}
    </div>
  );
}