import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Package, ClipboardList, Box, CalendarClock, 
  FileText, Printer, Filter, Download, LogOut, Users 
} from 'lucide-react';

export default function Reports() {
  const navigate = useNavigate();
  const location = useLocation();

  // Dados para os selects
  const [users, setUsers] = useState([]);
  const [machines, setMachines] = useState([]);
  
  // Filtros Selecionados
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterTech, setFilterTech] = useState('all');
  const [filterMachine, setFilterMachine] = useState('all');
  
  // Inputs individuais
  const [individualOS, setIndividualOS] = useState('');

  useEffect(() => {
    const fetchData = async () => {
        const [u, m] = await Promise.all([
            fetch('http://localhost:3000/users').then(r => r.json()),
            fetch('http://localhost:3000/machines').then(r => r.json())
        ]);
        setUsers(u);
        setMachines(m);
    };
    fetchData();
  }, []);

  // FUNÇÃO MÁGICA DE DOWNLOAD
  const downloadReport = async (url: string, filename: string) => {
    try {
      const token = localStorage.getItem('reveworks_token');
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Erro ao baixar');
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Erro ao gerar relatório. Verifique os filtros.');
    }
  };

  const generateGeneral = () => {
    let url = `http://localhost:3000/reports/general?`;
    if (filterPriority !== 'all') url += `&priority=${filterPriority}`;
    if (filterTech !== 'all') url += `&technicianId=${filterTech}`;
    if (filterMachine !== 'all') url += `&assetId=${filterMachine}`;
    
    downloadReport(url, 'Relatorio-Geral.pdf');
  };

  const generateMachineHistory = () => {
      if (filterMachine === 'all') return alert('Selecione uma máquina primeiro!');
      downloadReport(`http://localhost:3000/reports/machine/${filterMachine}`, `Historico-Maquina.pdf`);
  };

  const generateIndividual = () => {
      if (!individualOS) return alert('Digite o ID da OS!');
      downloadReport(`http://localhost:3000/reports/work-orders/${individualOS}`, `OS-${individualOS}.pdf`);
  };

  // Menu Lateral Padronizado
  const getMenuClass = (path: string) => location.pathname.includes(path) ? "flex items-center gap-3 w-full p-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase shadow-lg transition-all" : "flex items-center gap-3 w-full p-3 text-slate-400 hover:bg-slate-800 rounded-xl font-bold text-xs uppercase text-left transition-all";

  return (
    <div className="flex h-screen bg-[#F8F9FC] font-sans text-slate-900">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col z-20 shrink-0">
        <div className="h-20 flex items-center px-8 border-b border-slate-800"><span className="text-xl font-black italic tracking-tighter">RÊVE<span className="text-blue-500">WORKS</span></span></div>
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
        <div className="p-4 border-t border-slate-800"><button onClick={() => { localStorage.removeItem('reveworks_token'); navigate('/login'); }} className="flex items-center gap-3 w-full p-3 text-rose-400 hover:bg-rose-900/20 rounded-xl font-bold text-xs uppercase transition-all"><LogOut size={20} /> Sair</button></div>
      </aside>

      <main className="flex-1 overflow-y-auto p-10">
        <h1 className="text-3xl font-black text-slate-800 mb-2 uppercase tracking-tighter">Central de Relatórios</h1>
        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-10">Exportação e Análise de Dados</p>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            
            {/* CARD 1: RELATÓRIO GERAL / FILTRADO */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-blue-100 flex flex-col">
                <div className="mb-6 p-4 bg-blue-50 w-fit rounded-2xl text-blue-600"><Filter size={32}/></div>
                <h2 className="text-xl font-black text-slate-800 uppercase mb-4">Relatório Geral</h2>
                <p className="text-slate-400 text-xs font-bold mb-6">Exporte uma lista de ordens de serviço filtrada por gravidade, técnico ou equipamento.</p>
                
                <div className="space-y-4 flex-1">
                    <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Gravidade / Prioridade</label>
                        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none border-r-8 border-transparent">
                            <option value="all">Todas</option>
                            <option value="urgent">Urgente (Grave)</option>
                            <option value="high">Alta</option>
                            <option value="medium">Média</option>
                            <option value="low">Baixa</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Por Técnico</label>
                        <select value={filterTech} onChange={e => setFilterTech(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none border-r-8 border-transparent">
                            <option value="all">Todos</option>
                            {users.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Por Máquina</label>
                        <select value={filterMachine} onChange={e => setFilterMachine(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none border-r-8 border-transparent">
                            <option value="all">Todas</option>
                            {machines.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                    </div>
                </div>

                <button onClick={generateGeneral} className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition-all">
                    <Download size={18}/> Baixar Relatório
                </button>
            </div>

            {/* CARD 2: HISTÓRICO DE MÁQUINA */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col">
                <div className="mb-6 p-4 bg-emerald-50 w-fit rounded-2xl text-emerald-600"><Package size={32}/></div>
                <h2 className="text-xl font-black text-slate-800 uppercase mb-4">Histórico do Ativo</h2>
                <p className="text-slate-400 text-xs font-bold mb-6">Relatório completo de todas as intervenções realizadas em uma máquina específica.</p>
                
                <div className="flex-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Selecione o Equipamento</label>
                    <select value={filterMachine} onChange={e => setFilterMachine(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none border-r-8 border-transparent">
                        <option value="all">Selecione...</option>
                        {machines.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                </div>

                <button onClick={generateMachineHistory} className="mt-8 w-full bg-slate-800 hover:bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
                    <Printer size={18}/> Imprimir Ficha
                </button>
            </div>

            {/* CARD 3: OS INDIVIDUAL */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col">
                <div className="mb-6 p-4 bg-amber-50 w-fit rounded-2xl text-amber-600"><FileText size={32}/></div>
                <h2 className="text-xl font-black text-slate-800 uppercase mb-4">Reimpressão de OS</h2>
                <p className="text-slate-400 text-xs font-bold mb-6">Precisa de uma via física? Digite o ID da Ordem de Serviço para baixar o PDF individual.</p>
                
                <div className="flex-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">ID da Ordem</label>
                    <input 
                        type="number" 
                        placeholder="Ex: 7546" 
                        value={individualOS} 
                        onChange={e => setIndividualOS(e.target.value)}
                        className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 outline-none"
                    />
                </div>

                <button onClick={generateIndividual} className="mt-8 w-full bg-slate-200 hover:bg-slate-300 text-slate-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
                    <Printer size={18}/> Baixar Cópia
                </button>
            </div>

        </div>
      </main>
    </div>
  );
}