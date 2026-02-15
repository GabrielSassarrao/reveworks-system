import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Package, ClipboardList, CalendarClock, Box, FileText, 
  LogOut, Plus, Users as UsersIcon, Trash2, Mail, Edit2, X 
} from 'lucide-react'; 

export default function Users() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [users, setUsers] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'operator'
  });

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:3000/users');
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao buscar usuários", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Payload otimizado para evitar erros de processamento
    const payload: any = {
      name: formData.name,
      email: formData.email,
      role: formData.role
    };

    // Só envia a senha se houver algo digitado (evita erro de PATCH/PUT)
    if (formData.password && formData.password.trim() !== "") {
      payload.password = formData.password;
    }

    const url = editingUserId 
      ? `http://localhost:3000/users/${editingUserId}` 
      : 'http://localhost:3000/users';
    
    const method = editingUserId ? 'PATCH' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEditingUserId(null);
        setFormData({ name: '', email: '', password: '', role: 'operator' });
        fetchUsers();
      } else {
        const errorData = await res.json();
        // Trata erro de e-mail já existente exibido na imagem
        alert(errorData.message || "Erro ao processar solicitação. Verifique se o e-mail já existe.");
      }
    } catch (error) {
      alert("Erro de conexão com o servidor.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza? Usuários com vínculos ativos não podem ser excluídos.")) return;
    try {
      const res = await fetch(`http://localhost:3000/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchUsers();
      } else {
        // Alerta específico para o erro de vínculos ativos da imagem
        alert("Erro ao excluir: Usuário possui vínculos ativos (Ordens de Serviço ou Ativos).");
      }
    } catch (error) {
      alert("Erro de conexão.");
    }
  };

  const getMenuClass = (path: string) => location.pathname === path 
    ? "flex items-center gap-3 w-full p-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase shadow-lg" 
    : "flex items-center gap-3 w-full p-3 text-slate-400 hover:bg-slate-800 rounded-xl font-bold text-xs uppercase text-left";

  return (
    <div className="flex h-screen bg-[#F8F9FC] font-sans text-slate-900">
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col z-20 shrink-0">
        <div className="h-20 flex items-center px-8 border-b border-slate-800">
          <span className="text-xl font-black italic tracking-tighter">RÊVE<span className="text-blue-500">WORKS</span></span>
        </div>
        <nav className="p-4 space-y-2 flex-1 mt-4">
          <button onClick={() => navigate('/dashboard')} className={getMenuClass('/dashboard')}><LayoutDashboard size={20} /> Visão Geral</button>
          <button onClick={() => navigate('/users')} className={getMenuClass('/users')}><UsersIcon size={20} /> Equipe</button> 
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
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-black text-slate-800 uppercase italic">Gestão de Equipe</h1>
          <button onClick={() => { setEditingUserId(null); setFormData({name:'', email:'', password:'', role:'operator'}); setIsModalOpen(true); }} className="bg-blue-600 text-white px-6 py-4 rounded-xl font-black text-[10px] uppercase shadow-lg shadow-blue-200"><Plus size={18}/> Novo Colaborador</button>
        </div>

        {loading ? <p className="text-center font-bold text-slate-400">Carregando...</p> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map((user) => (
              <div key={user.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col gap-4 group relative">
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingUserId(user.id); setFormData({name: user.name, email: user.email, password: '', role: user.role}); setIsModalOpen(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 size={16}/></button>
                  <button onClick={() => handleDelete(user.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 size={16}/></button>
                </div>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg uppercase ${user.role === 'admin' ? 'bg-purple-500' : 'bg-blue-500'}`}>{user.name.charAt(0)}</div>
                  <div>
                    <h3 className="font-bold text-slate-800">{user.name}</h3>
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded border bg-purple-50 text-purple-600 border-purple-100">{user.role}</span>
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-50">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><Mail size={14} className="text-slate-400"/> {user.email}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal de Edição Padronizado conforme imagens */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSave} className="bg-white rounded-[3rem] p-10 w-full max-w-md shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-slate-900 uppercase">{editingUserId ? 'Editar Colaborador' : 'Novo Cadastro'}</h2>
              <button type="button" onClick={() => setIsModalOpen(false)}><X className="text-slate-400"/></button>
            </div>
            <div className="space-y-4">
              <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700" placeholder="Nome Completo" />
              <input required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700" placeholder="E-mail Corporativo" />
              <div className="grid grid-cols-2 gap-4">
                <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700">
                  <option value="operator">Operador</option>
                  <option value="technician">Técnico</option>
                  <option value="admin">Admin</option>
                </select>
                <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700" placeholder={editingUserId ? "Nova senha (opcional)" : "Senha"} />
              </div>
            </div>
            <div className="flex gap-4 mt-8">
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 text-slate-400 font-bold text-xs uppercase">Cancelar</button>
              <button type="submit" className="flex-[2] bg-blue-600 text-white py-4 rounded-xl font-black text-xs uppercase shadow-lg">Salvar Alterações</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}