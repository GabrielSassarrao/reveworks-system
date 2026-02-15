import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Package, ClipboardList, Box, CalendarClock, 
  Search, Filter, X, Plus, Save, Trash2, AlertCircle, Printer, 
  CheckCircle2, MoreHorizontal, Wrench, ArrowUpDown, User, 
  AlertTriangle, LogOut, FileText, Clock, Check, Eye, Users
} from 'lucide-react';

export default function WorkOrders() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // --- DADOS ---
  const [orders, setOrders] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [machinesList, setMachinesList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // --- FILTROS ---
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterTech, setFilterTech] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [searchTerm, setSearchTerm] = useState('');

  // --- MODAIS ---
  const [isNewOSModalOpen, setIsNewOSModalOpen] = useState(false);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  
  const [activeOS, setActiveOS] = useState<any>(null);
  
  // Dados Nova OS
  const [newOsTitle, setNewOsTitle] = useState('');
  const [newOsDesc, setNewOsDesc] = useState('');
  const [newOsTech, setNewOsTech] = useState('');
  const [newOsAsset, setNewOsAsset] = useState('');
  const [newOsPriority, setNewOsPriority] = useState('medium');

  // Dados Gestão/Aprovação
  const [selectedTechId, setSelectedTechId] = useState('');
  const [usedPartsList, setUsedPartsList] = useState<{ partId: string, quantity: number }[]>([]);
  
  // Fluxo de Aprovação
  const [approveStep, setApproveStep] = useState<'review' | 'assign'>('review');
  const [approvePriority, setApprovePriority] = useState('medium');

  // --- CARREGAMENTO ---
  const fetchData = async () => {
    try {
      const [oRes, pRes, uRes, mRes] = await Promise.all([
        fetch('http://localhost:3000/work-orders'),
        fetch('http://localhost:3000/parts'),
        fetch('http://localhost:3000/users'),
        fetch('http://localhost:3000/machines')
      ]);

      const dataOrders = await oRes.json();
      setOrders(Array.isArray(dataOrders) ? dataOrders : []); 

      const dataParts = await pRes.json();
      setInventory(Array.isArray(dataParts) ? dataParts : []);

      const dataUsers = await uRes.json();
      setUsersList(Array.isArray(dataUsers) ? dataUsers : []);

      const dataMachines = await mRes.json();
      setMachinesList(Array.isArray(dataMachines) ? dataMachines : []);

    } catch (error) { 
        console.error("Erro ao carregar dados:", error); 
    } finally { 
        setLoading(false); 
    }
  };

  useEffect(() => { fetchData(); }, []);

  // --- FUNÇÕES AUXILIARES ---
  const downloadReport = async (url: string, filename: string) => {
    try {
      const token = localStorage.getItem('reveworks_token');
      const response = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
      if (!response.ok) throw new Error('Erro');
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) { alert('Erro ao gerar relatório.'); }
  };

  const handleDeleteOS = async (id: string) => {
    if (!confirm("ATENÇÃO: Deseja realmente excluir esta Ordem?")) return;
    await fetch(`http://localhost:3000/work-orders/${id}`, { method: 'DELETE' });
    fetchData();
  };

  // --- FILTRAGEM ---
  const filteredOrders = orders
    .filter((os: any) => {
        if (!os) return false;
        if (filterStatus === 'completed' && os.status !== 'completed') return false;
        if (filterStatus === 'pending' && os.status === 'completed') return false;
        if (filterTech !== 'all' && os.technicianId !== Number(filterTech)) return false;
        if (filterPriority !== 'all' && os.priority !== filterPriority) return false;
        
        const searchLower = searchTerm.toLowerCase();
        const title = (os.title || '').toLowerCase();
        const number = (os.orderNumber || '').toLowerCase();
        const tech = (os.technician || '').toLowerCase();
        return title.includes(searchLower) || number.includes(searchLower) || tech.includes(searchLower);
    })
    .sort((a: any, b: any) => {
        const dateA = new Date(a.openedAt || 0).getTime();
        const dateB = new Date(b.openedAt || 0).getTime();
        return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  // --- CRIAR OS ---
  const handleCreateOS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOsAsset) return alert("ERRO: Selecione um equipamento!");
    if (!newOsTitle) return alert("ERRO: Digite um título!");

    try {
        await fetch('http://localhost:3000/work-orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
              assetId: newOsAsset, 
              title: newOsTitle, 
              description: newOsDesc, 
              technicianId: newOsTech, 
              priority: newOsPriority, 
              type: 'corrective',
              status: 'open', 
              startedAt: new Date()
          })
        });
        setIsNewOSModalOpen(false);
        setNewOsTitle(''); setNewOsDesc(''); setNewOsTech(''); setNewOsAsset(''); setNewOsPriority('medium');
        fetchData();
    } catch (error) { alert("Erro ao criar OS"); }
  };

  // --- APROVAÇÃO ---
  const openVerifyModal = (os: any) => {
      setActiveOS(os);
      setSelectedTechId(''); 
      setApprovePriority(os.priority || 'medium');
      setApproveStep('review'); 
      setIsApproveModalOpen(true);
  };

  const handleReject = async () => {
      const reason = prompt("Motivo da rejeição:");
      if (!reason) return;
      await fetch(`http://localhost:3000/work-orders/${activeOS.id}/reject`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason })
      });
      setIsApproveModalOpen(false);
      fetchData();
  };

  const handleApproveConfirm = async () => {
      if (!selectedTechId) return alert("Selecione um técnico!");
      await fetch(`http://localhost:3000/work-orders/${activeOS.id}/approve`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ technicianId: selectedTechId, priority: approvePriority })
      });
      setIsApproveModalOpen(false);
      fetchData();
  };

  // --- GESTÃO E PEÇAS ---
  const openManageModal = (os: any) => {
    setActiveOS(os);
    setSelectedTechId(os.technicianId || '');
    // Recupera peças usadas ou inicia vazio
    setUsedPartsList(os.parts?.map((p: any) => ({ partId: p.partId, quantity: p.quantity })) || []); 
    setIsManageModalOpen(true);
  };

  const handleFinishOS = async () => {
    if (selectedTechId !== String(activeOS.technicianId)) {
        await fetch(`http://localhost:3000/work-orders/${activeOS.id}`, { 
            method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ technicianId: selectedTechId }) 
        });
    }
    await fetch(`http://localhost:3000/work-orders/${activeOS.id}/complete`, { 
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ usedParts: usedPartsList }) 
    });
    setIsManageModalOpen(false);
    fetchData();
  };

  const handleSaveEdit = async () => {
    await fetch(`http://localhost:3000/work-orders/${activeOS.id}`, { 
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ technicianId: selectedTechId, usedParts: usedPartsList }) 
    });
    setIsManageModalOpen(false);
    fetchData();
  };

  const addPartRow = () => setUsedPartsList([...usedPartsList, { partId: '', quantity: 1 }]);
  const removePartRow = (index: number) => { const l = [...usedPartsList]; l.splice(index, 1); setUsedPartsList(l); };
  const updatePartRow = (index: number, f: string, v: any) => { const l = [...usedPartsList]; l[index][f] = v; setUsedPartsList(l); };

  const getMenuClass = (path: string) => location.pathname.includes(path) ? "flex items-center gap-3 w-full p-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase shadow-lg transition-all" : "flex items-center gap-3 w-full p-3 text-slate-400 hover:bg-slate-800 rounded-xl font-bold text-xs uppercase text-left transition-all";

  return (
    <div className="flex h-screen bg-[#F8F9FC] font-sans text-slate-900 print:bg-white">
      {/* SIDEBAR COM MENU COMPLETO */}
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col z-20 shrink-0 print:hidden">
        <div className="h-20 flex items-center px-8 border-b border-slate-800"><span className="text-xl font-black italic tracking-tighter">RÊVE<span className="text-blue-500">WORKS</span></span></div>
        <nav className="p-4 space-y-2 flex-1 mt-4">
          <button onClick={() => navigate('/dashboard')} className={getMenuClass('/dashboard')}><LayoutDashboard size={20} /> Visão Geral</button>
          
          {/* BOTÃO EQUIPE INCLUÍDO AQUI */}
          <button onClick={() => navigate('/users')} className={getMenuClass('/users')}><Users size={20} /> Equipe</button>
          
          <button onClick={() => navigate('/machines')} className={getMenuClass('/machines')}><Package size={20} /> Ativos</button>
          <button onClick={() => navigate('/work-orders')} className={getMenuClass('/work-orders')}><ClipboardList size={20} /> Ordens</button>
          <button onClick={() => navigate('/maintenance-plans')} className={getMenuClass('/maintenance-plans')}><CalendarClock size={20} /> Planos</button>
          <button onClick={() => navigate('/inventory')} className={getMenuClass('/inventory')}><Box size={20} /> Almoxarifado</button>
          <button onClick={() => navigate('/reports')} className={getMenuClass('/reports')}><FileText size={20} /> Relatórios</button>
        </nav>
        <div className="p-4 border-t border-slate-800"><button onClick={() => { localStorage.removeItem('reveworks_token'); navigate('/login'); }} className="flex items-center gap-3 w-full p-3 text-rose-400 hover:bg-rose-900/20 rounded-xl font-bold text-xs uppercase transition-all"><LogOut size={20} /> Sair</button></div>
      </aside>

      <main className="flex-1 overflow-y-auto p-10 print:p-0 print:overflow-visible">
        
        {/* HEADER */}
        <div className="flex flex-col gap-6 mb-8 print:hidden">
          <div className="flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">Ordens de Serviço</h1>
                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Gerenciamento e Histórico</p>
            </div>
            <div className="flex gap-2">
                <button onClick={() => setIsNewOSModalOpen(true)} className="bg-rose-500 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase hover:bg-rose-600 shadow-lg shadow-rose-200 transition-colors flex items-center gap-2"><Plus size={16}/> Nova OS</button>
            </div>
          </div>
          
          {/* FILTROS */}
          <div className="flex flex-wrap gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm items-center">
             <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 w-48">
                <Search size={16} className="text-slate-400"/>
                <input placeholder="Buscar..." className="bg-transparent outline-none text-xs font-bold w-full text-slate-700" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <User size={16} className="text-slate-400"/>
                <select className="bg-transparent outline-none text-xs font-bold text-slate-700 cursor-pointer w-32" value={filterTech} onChange={e => setFilterTech(e.target.value)}>
                    <option value="all">Resp: Todos</option>
                    {usersList.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <Filter size={16} className="text-slate-400"/>
                <select className="bg-transparent outline-none text-xs font-bold text-slate-700 cursor-pointer" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                    <option value="all">Todos</option>
                    <option value="pending">Pendentes / Ativas</option>
                    <option value="completed">Concluídas</option>
                </select>
            </div>
          </div>
        </div>

        {/* LISTA DE ORDENS */}
        {loading ? <p className="text-center text-slate-400 font-bold py-10">Carregando...</p> : (
        <div className="space-y-4">
            {filteredOrders.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 print:border-none"><p className="text-slate-300 font-black uppercase text-sm">Nenhuma ordem encontrada</p></div>
            ) : (
                filteredOrders.map((os: any) => (
                    <div key={os.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center justify-between group print:shadow-none print:border-b print:rounded-none print:p-4">
                        <div className="flex items-center gap-6">
                            <div className={`p-4 rounded-2xl ${
                                os.status === 'completed' ? 'bg-emerald-50 text-emerald-500' : 
                                os.status === 'requested' ? 'bg-purple-50 text-purple-500 animate-pulse' : 
                                'bg-blue-50 text-blue-500'
                            } print:hidden`}>
                                {os.status === 'completed' ? <CheckCircle2 size={24}/> : os.status === 'requested' ? <AlertTriangle size={24}/> : <Clock size={24}/>}
                            </div>
                            
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="font-bold text-slate-800 text-lg">{os.title}</h3>
                                    <span className={`text-[9px] px-2 py-1 rounded border font-bold uppercase tracking-wider ${
                                        os.priority === 'urgent' ? 'bg-red-50 text-red-600 border-red-100' : 
                                        'bg-blue-50 text-blue-600 border-blue-100' 
                                    }`}>
                                        {os.priority}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                                    <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{os.orderNumber}</span>
                                    <span className="flex items-center gap-1"><Wrench size={12}/> {os.technician || 'Sem Técnico'}</span>
                                    <span>•</span>
                                    <span>{os.openedAt ? new Date(os.openedAt).toLocaleDateString('pt-BR') : '-'}</span>
                                    {os.status === 'requested' && <span className="text-purple-500 font-black text-[10px] ml-2 uppercase tracking-wider">(Aguardando Aprovação)</span>}
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex gap-2 print:hidden">
                            <button onClick={() => handleDeleteOS(os.id)} className="bg-slate-50 hover:bg-rose-50 hover:text-rose-600 text-slate-500 p-3 rounded-xl transition-colors border border-slate-100"><Trash2 size={20}/></button>
                            <button onClick={() => downloadReport(`http://localhost:3000/reports/work-orders/${os.id}`, `OS-${os.orderNumber}.pdf`)} className="bg-slate-50 hover:bg-blue-50 hover:text-blue-600 text-slate-500 p-3 rounded-xl transition-colors border border-slate-100"><Printer size={20}/></button>
                            
                            {os.status === 'requested' ? (
                                <button onClick={() => openVerifyModal(os)} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-xl font-bold text-[10px] uppercase shadow-lg shadow-purple-200 flex items-center gap-2 transition-all">
                                    <Eye size={16}/> Verificar
                                </button>
                            ) : (
                                <button onClick={() => openManageModal(os)} className="bg-slate-50 hover:bg-slate-100 text-slate-600 p-3 rounded-xl transition-colors border border-slate-100"><MoreHorizontal size={20}/></button>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>
        )}
      </main>

      {/* MODAL 1: NOVA OS */}
      {isNewOSModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 p-4 print:hidden">
          <form onSubmit={handleCreateOS} className="bg-white rounded-[3rem] p-10 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-black text-slate-900 mb-6 uppercase tracking-tighter">Nova Ocorrência</h2>
            <div className="space-y-4">
              <input required placeholder="Título" value={newOsTitle} onChange={e => setNewOsTitle(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 border border-slate-100" />
              <select required value={newOsAsset} onChange={e => setNewOsAsset(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 border border-slate-100"><option value="">Selecione o Ativo...</option>{machinesList.map((m: any) => <option key={m.id} value={m.id}>{m.name} - {m.tag}</option>)}</select>
              <select value={newOsPriority} onChange={e => setNewOsPriority(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 border border-slate-100"><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option><option value="urgent">Urgente</option></select>
              <textarea required placeholder="Descrição..." value={newOsDesc} onChange={e => setNewOsDesc(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none h-24 font-bold text-slate-700 resize-none border border-slate-100" />
              <select value={newOsTech} onChange={e => setNewOsTech(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700 border border-slate-100"><option value="">Técnico (Opcional)...</option>{usersList.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
            </div>
            <div className="flex gap-4 mt-8">
              <button type="button" onClick={() => setIsNewOSModalOpen(false)} className="flex-1 text-slate-400 font-black text-[10px] uppercase">Cancelar</button>
              <button type="submit" className="flex-[2] bg-rose-500 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-600 shadow-xl">Lançar Chamado</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: VERIFICAÇÃO / APROVAÇÃO */}
      {isApproveModalOpen && activeOS && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center z-50 p-4 print:hidden">
            <div className="bg-white rounded-[3rem] p-10 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
                <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase">{approveStep === 'review' ? 'Verificar' : 'Atribuir'}</h2>
                <p className="text-slate-400 text-xs font-bold mb-6 uppercase tracking-widest">{approveStep === 'review' ? 'Revise os detalhes' : 'Defina o técnico'}</p>
                
                {approveStep === 'review' && (
                    <div className="space-y-4 animate-in fade-in">
                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                            <div><span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Problema</span><p className="font-bold text-slate-800 text-lg mt-1">{activeOS.title}</p></div>
                            <div><span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Descrição</span><p className="text-slate-600 text-sm mt-1 leading-relaxed">{activeOS.description}</p></div>
                            <div><span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Máquina</span><span className="ml-2 bg-white px-3 py-1 rounded border border-slate-200 text-xs font-bold">{activeOS.assetName}</span></div>
                        </div>
                    </div>
                )}

                {approveStep === 'assign' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                        <div>
                            <label className="text-[10px] font-black uppercase text-purple-600 mb-2 block ml-2">Quem vai atender?</label>
                            <select value={selectedTechId} onChange={e => setSelectedTechId(e.target.value)} className="w-full p-4 bg-purple-50 border-2 border-purple-100 rounded-2xl font-bold text-slate-700 outline-none focus:border-purple-500"><option value="">Selecione um Técnico...</option>{usersList.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
                        </div>
                        <div>
                            <label className="text-[10px] font-black uppercase text-purple-600 mb-2 block ml-2">Prioridade</label>
                            <select value={approvePriority} onChange={e => setApprovePriority(e.target.value)} className="w-full p-4 bg-purple-50 border-2 border-purple-100 rounded-2xl font-bold text-slate-700 outline-none focus:border-purple-500"><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option><option value="urgent">Urgente</option></select>
                        </div>
                    </div>
                )}

                <div className="flex gap-3 mt-8">
                    {approveStep === 'review' ? (
                        <>
                            <button onClick={handleReject} className="flex-1 border-2 border-slate-100 hover:bg-rose-50 hover:border-rose-100 hover:text-rose-600 text-slate-400 font-bold text-xs uppercase py-4 rounded-2xl">Rejeitar</button>
                            <button onClick={() => setApproveStep('assign')} className="flex-[2] bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 shadow-xl">Aceitar e Atribuir</button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => setApproveStep('review')} className="flex-1 text-slate-400 font-bold text-xs uppercase hover:bg-slate-50 rounded-2xl">Voltar</button>
                            <button onClick={handleApproveConfirm} className="flex-[2] bg-purple-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-purple-700 shadow-xl shadow-purple-200">Confirmar</button>
                        </>
                    )}
                </div>
                <button onClick={() => setIsApproveModalOpen(false)} className="w-full mt-4 text-slate-300 font-bold text-[10px] uppercase hover:text-slate-500">Fechar</button>
            </div>
        </div>
      )}

      {/* MODAL 3: GESTÃO E PEÇAS (COMPLETO) */}
      {isManageModalOpen && activeOS && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center z-50 p-4 print:hidden">
            <div className="bg-white rounded-[3rem] p-10 w-full max-w-xl shadow-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-black text-slate-900 uppercase">{activeOS.status === 'completed' ? 'Editar OS Fechada' : 'Resolver OS'}</h2>
                    <button onClick={() => setIsManageModalOpen(false)}><X className="text-slate-400 hover:text-rose-500"/></button>
                </div>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-6"><p className="text-[10px] font-black uppercase text-slate-400 mb-2 tracking-widest">Descrição</p><p className="text-slate-700 font-medium text-sm leading-relaxed">{activeOS.description}</p></div>
                <div className="mb-6"><label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">Técnico Responsável</label><select value={selectedTechId} onChange={e => setSelectedTechId(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl font-bold text-slate-700 outline-none border border-slate-100"><option value="">Selecione...</option>{usersList.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
                
                {/* GESTÃO DE PEÇAS INCLUÍDA */}
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-2"><label className="text-[10px] font-black uppercase text-slate-400">Peças Utilizadas</label><button onClick={addPartRow} className="text-[10px] font-black uppercase text-blue-600 flex items-center gap-1 hover:underline"><Plus size={12}/> Adicionar</button></div>
                    <div className="space-y-3">
                        {usedPartsList.map((item, index) => (
                            <div key={index} className="flex gap-2 items-center">
                                <select value={item.partId} onChange={e => updatePartRow(index, 'partId', e.target.value)} className="flex-1 p-3 bg-slate-50 rounded-xl text-sm font-bold text-slate-700 outline-none border border-slate-100"><option value="">Escolha a Peça...</option>{inventory.map((p: any) => <option key={p.id} value={p.id}>{p.name} (Estoque: {p.quantity})</option>)}</select>
                                <input type="number" min="1" placeholder="Qtd" value={item.quantity} onChange={e => updatePartRow(index, 'quantity', Number(e.target.value))} className="w-20 p-3 bg-slate-50 rounded-xl text-center font-bold text-blue-600 outline-none border border-slate-100" />
                                <button onClick={() => removePartRow(index)} className="p-3 text-rose-400 hover:bg-rose-50 rounded-xl"><Trash2 size={18}/></button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex gap-3 pt-6 border-t border-slate-100">
                    {activeOS.status === 'completed' ? (
                        <button onClick={handleSaveEdit} className="w-full bg-slate-900 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 flex items-center justify-center gap-2"><Save size={16}/> Salvar Alterações</button>
                    ) : (
                        <button onClick={handleFinishOS} className="w-full bg-emerald-500 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-600 shadow-lg shadow-emerald-100">Concluir e Baixar Estoque</button>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
}