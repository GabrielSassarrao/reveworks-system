import { ArrowRight, Settings, Activity, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col font-sans bg-background text-text">
      <header className="bg-surface border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-primary w-8 h-8 rounded flex items-center justify-center text-white font-bold shadow-sm">R</div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">Rêve<span className="text-primary">Works</span></span>
        </div>
        <button 
          onClick={() => navigate('/login')} 
          className="bg-primary hover:bg-blue-600 text-white px-5 py-2 rounded-lg font-medium transition-all shadow-sm hover:shadow flex items-center gap-2 text-sm cursor-pointer"
        >
          Acessar Sistema <ArrowRight size={16} />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 bg-background">
        <span className="text-secondary font-semibold bg-emerald-50 border border-emerald-100 px-4 py-1.5 rounded-full text-xs uppercase tracking-wide mb-8">
          Sistema de Gestão de Manutenção v1.0
        </span>
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 max-w-4xl leading-tight">
          Controle Total da sua <br/> 
          <span className="text-primary">Linha de Produção</span>
        </h1>
        <p className="text-lg text-gray-600 mb-12 max-w-2xl leading-relaxed">
          Otimize a operação da fábrica com gestão de ativos, manutenção preventiva e cálculo automático de indicadores MTBF/MTTR.
        </p>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl w-full text-left">
          <Card 
            icon={<Settings className="text-primary" size={24} />}
            title="Ativos & Máquinas"
            desc="Rastreamento completo do ciclo de vida dos equipamentos e histórico de manutenção."
          />
          <Card 
            icon={<ShieldAlert className="text-accent" size={24} />}
            title="Ordens de Serviço"
            desc="Gestão de solicitações, prioridades e execução de tarefas corretivas e preventivas."
          />
          <Card 
            icon={<Activity className="text-secondary" size={24} />}
            title="Indicadores (KPIs)"
            desc="Monitoramento em tempo real de confiabilidade (MTBF) e eficiência da equipe (MTTR)."
          />
        </div>
      </main>

      <footer className="py-6 text-center text-gray-400 text-sm border-t border-gray-200 bg-surface">
        © 2026 RêveWorks Industrial Solutions. Todos os direitos reservados.
      </footer>
    </div>
  );
}

function Card({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="bg-surface p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-100 transition-all group cursor-default">
      <div className="mb-4 bg-gray-50 w-12 h-12 rounded-lg flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
        {icon}
      </div>
      <h3 className="font-bold text-lg mb-2 text-gray-900">{title}</h3>
      <p className="text-gray-500 leading-relaxed text-sm">{desc}</p>
    </div>
  )
}