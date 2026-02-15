import { useEffect, useState } from 'react';
import { 
  LayoutDashboard, Package, ClipboardList, Box, CalendarClock, 
  Activity, AlertTriangle, FileText, LogOut, CheckCircle, Users
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [machines, setMachines] = useState<any[]>([]); 
  const [metrics, setMetrics] = useState<any>({
    totalAssets: 0, operational: 0, maintenance: 0, globalHealth: 0, avgMtbf: 0, avgMttr: 0
  });

  const handleLogout = () => {
    localStorage.removeItem('reveworks_token');
    navigate('/login');
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const headers = { 'Content-Type': 'application/json' };

        const [mRes, mtRes] = await Promise.all([
            fetch('http://localhost:3000/machines', { headers }),
            fetch('http://localhost:3000/metrics/fleet/summary?days=30', { headers })
        ]);

        const dataMachines = await mRes.json();
        const dataMetrics = await mtRes.json();

        setMachines(Array.isArray(dataMachines) ? dataMachines : []);
        if (dataMetrics) setMetrics(dataMetrics);

      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };
    loadData();
  }, []);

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
            <button onClick={handleLogout} className="flex items-center gap-3 w-full p-3 text-rose-400 hover:bg-rose-900/20 rounded-xl font-bold text-xs uppercase transition-all"><LogOut size={20} /> Sair</button>
        </div>
      </aside>

      {/* DASHBOARD */}
      <main className="flex-1 overflow-y-auto p-10">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter leading-none">Visão Geral</h1>
          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">Indicadores de Performance (30 Dias)</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Total Ativos</p>
                <h3 className="text-4xl font-black text-slate-800 mt-2">{metrics.totalAssets}</h3>
            </div>
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Operacional</p>
                <h3 className="text-4xl font-black text-emerald-600 mt-2">{metrics.operational}</h3>
            </div>
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 relative overflow-hidden group">
                <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Activity size={60}/></div>
                <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">MTBF Médio (Horas)</p>
                <h3 className="text-4xl font-black text-blue-600 mt-2">{metrics.avgMtbf}h</h3>
                <p className="text-xs text-slate-400 mt-1 font-bold uppercase">Confiabilidade</p>
            </div>
            
            {/* CARD MTTR COM DECIMAL */}
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 relative overflow-hidden group">
                <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><AlertTriangle size={60}/></div>
                <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">MTTR Médio (Minutos)</p>
                {/* Mostra 1 casa decimal para ver pequenas mudanças */}
                <h3 className="text-4xl font-black text-amber-50">{(metrics.avgMttr * 60).toFixed(1)} min</h3>
                <p className="text-xs text-slate-400 mt-1 font-bold uppercase">Tempo de Reparo</p>
            </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2"><Package size={20} className="text-slate-400"/> Status Recente</h2>
                {machines.length > 0 ? (
                    <div className="space-y-4">
                        {machines.slice(0, 5).map((machine: any) => (
                        <div key={machine.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className={`w-3 h-3 rounded-full ${machine.status === 'operational' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                                <div>
                                  <h4 className="font-bold text-slate-700">{machine.name}</h4>
                                  <p className="text-xs text-slate-400 uppercase tracking-wider">{machine.tag}</p>
                                </div>
                            </div>
                            <span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full ${machine.status === 'operational' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                              {machine.status === 'operational' ? 'Operacional' : 'Manutenção'}
                            </span>
                        </div>
                        ))}
                    </div>
                ) : <p className="text-center text-slate-400 py-4 font-bold text-xs uppercase">Nenhum equipamento cadastrado.</p>}
            </div>
        </div>
      </main>
    </div>
  );
}