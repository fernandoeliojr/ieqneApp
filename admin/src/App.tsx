import React, { useEffect, useState, useTransition } from 'react';
import DevocionaisAdmin from './DevocionaisAdmin';
import { supabase, isSupabaseConfigured } from './supabase';
import {
  filterAndSortEvents,
  getDashboardStats,
  getEventStatus,
  type AdminEvent,
  type AttendanceRecord,
} from './adminUtils';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'future' | 'past'>('all');
  const [loadingData, setLoadingData] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<AdminEvent | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().slice(0, 10),
    time: '09:00',
    location: 'Templo Principal',
    description: '',
    image_url: '',
    group: 'Todos',
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'events' | 'attendees' | 'devocionais'>('dashboard');
  const [, startTransition] = useTransition();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      void loadAdminData();
    }
  }, [session]);

  async function loadAdminData() {
    setLoadingData(true);
    try {
      const [eventsRes, attendeesRes] = await Promise.all([
        supabase.from('events').select('*').order('date', { ascending: true }),
        supabase.from('attendees').select('event_id, attending'),
      ]);

      if (eventsRes.error) {
        console.warn('Erro ao carregar eventos', eventsRes.error.message);
      } else {
        setEvents(eventsRes.data ?? []);
      }

      if (attendeesRes.error) {
        console.warn('Erro ao carregar presenças', attendeesRes.error.message);
      } else {
        setAttendance(attendeesRes.data ?? []);
      }
    } finally {
      setLoadingData(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setLoadingAuth(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password: authPassword,
      });

      if (error) {
        setAuthError(error.message);
      }
    } catch (err: any) {
      setAuthError(err.message ?? 'Erro ao entrar');
    } finally {
      setLoadingAuth(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setSession(null);
  }

  function openCreateModal() {
    setEditingEvent(null);
    setFormData({
      title: '',
      date: new Date().toISOString().slice(0, 10),
      time: '09:00',
      location: 'Templo Principal',
      description: '',
      image_url: '',
      group: 'Todos',
    });
    setIsModalOpen(true);
  }

  function openEditModal(event: AdminEvent) {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      date: event.date,
      time: event.time,
      location: event.location,
      description: event.description,
      image_url: event.image_url,
      group: event.group || 'Todos',
    });
    setIsModalOpen(true);
  }

  async function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();

    if (editingEvent) {
      const { error } = await supabase
        .from('events')
        .update(formData)
        .eq('id', editingEvent.id);

      if (error) {
        alert(`Erro ao atualizar: ${error.message}`);
        return;
      }
    } else {
      const { error } = await supabase.from('events').insert([formData]);

      if (error) {
        alert(`Erro ao criar: ${error.message}`);
        return;
      }
    }

    setIsModalOpen(false);
    void loadAdminData();
  }

  async function handleDeleteEvent(id: string) {
    if (!confirm('Deseja realmente excluir este evento?')) return;

    const { error } = await supabase.from('events').delete().eq('id', id);

    if (error) {
      alert(`Erro ao excluir: ${error.message}`);
      return;
    }

    void loadAdminData();
  }

  const now = new Date();
  const filteredEvents = filterAndSortEvents(
    events,
    { query: searchQuery, status: statusFilter },
    now
  );
  const stats = getDashboardStats(events, attendance, now);

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-800 rounded-xl shadow-2xl p-8 border border-slate-700">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Painel Administrativo</h1>
            <p className="text-slate-400 text-sm">Entre com sua conta de administrador</p>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-6 p-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs rounded-lg">
              ⚠️ Supabase não configurado. Defina as variáveis de ambiente em <code className="font-mono">admin/.env</code> para conectar ao backend.
            </div>
          )}

          {authError && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm rounded-lg">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">E-mail</label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={e => setAuthEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                placeholder="admin@igreja.com"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Senha</label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loadingAuth}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg text-sm transition-colors disabled:opacity-50"
            >
              {loadingAuth ? 'Entrando...' : 'Entrar no Painel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white tracking-wide">Igreja Admin</h2>
          <p className="text-xs text-slate-400 mt-0.5 truncate">{session.user.email}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => startTransition(() => setActiveTab('dashboard'))}
            className={`w-full flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            📊 Dashboard
          </button>
          <button
            onClick={() => startTransition(() => setActiveTab('events'))}
            className={`w-full flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'events'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            📅 Gerenciar Eventos
          </button>
          <button
            onClick={() => startTransition(() => setActiveTab('attendees'))}
            className={`w-full flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'attendees'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            👥 Participações ("Vou ir")
          </button>
          <button
            onClick={() => startTransition(() => setActiveTab('devocionais'))}
            className={`w-full flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'devocionais'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            📖 Devocionais
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2 border border-slate-700 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Sair da Conta
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen">
        <header className="h-16 bg-slate-900 border-b border-slate-800 px-8 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-white">
            {activeTab === 'dashboard' && 'Visão Geral'}
            {activeTab === 'events' && 'Gerenciamento de Eventos'}
            {activeTab === 'attendees' && 'Resumo de Presenças'}
            {activeTab === 'devocionais' && 'Gestão de Devocionais'}
          </h1>
          <button
            onClick={() => void loadAdminData()}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg border border-slate-700 transition-colors"
          >
            {loadingData ? 'Atualizando...' : 'Atualizar Dados'}
          </button>
        </header>

        <div className="p-8 flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Eventos este Mês</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.eventsThisMonth}</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Participações "Vou ir"</p>
                  <p className="text-3xl font-bold text-indigo-400 mt-2">{stats.totalAttendees}</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Próximos Eventos</p>
                  <p className="text-3xl font-bold text-emerald-400 mt-2">{stats.upcomingEvents}</p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h2 className="text-base font-semibold text-white mb-4">Próximos Eventos Cadastrados</h2>
                <div className="space-y-3">
                  {events
                    .filter(event => getEventStatus(event, now) === 'future')
                    .slice(0, 5)
                    .map(event => (
                      <div
                        key={event.id}
                        className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800"
                      >
                        <div>
                          <h3 className="text-sm font-medium text-white">{event.title}</h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            📅 {event.date} às {event.time} — 📍 {event.location}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs rounded-full">
                          {event.group || 'Geral'}
                        </span>
                      </div>
                    ))}
                  {events.filter(event => getEventStatus(event, now) === 'future').length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-6">Nenhum evento futuro cadastrado.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 w-full sm:w-auto flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Buscar por título, local ou grupo..."
                    className="w-full sm:w-80 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as any)}
                    className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="all">Todos os Status</option>
                    <option value="future">Futuros</option>
                    <option value="past">Passados</option>
                  </select>
                </div>

                <button
                  onClick={openCreateModal}
                  className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg text-sm transition-colors shadow-sm"
                >
                  + Novo Evento
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 text-xs uppercase tracking-wider">
                      <th className="py-3 px-6">Evento</th>
                      <th className="py-3 px-6">Data e Hora</th>
                      <th className="py-3 px-6">Local</th>
                      <th className="py-3 px-6">Grupo</th>
                      <th className="py-3 px-6 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    {filteredEvents.map(event => {
                      return (
                        <tr key={event.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-4 px-6">
                            <div className="font-medium text-white">{event.title}</div>
                            <div className="text-xs text-slate-400 truncate max-w-xs">{event.description}</div>
                          </td>
                          <td className="py-4 px-6 text-slate-300">
                            {event.date} às {event.time}
                          </td>
                          <td className="py-4 px-6 text-slate-300">{event.location}</td>
                          <td className="py-4 px-6">
                            <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-xs rounded-md">
                              {event.group || 'Geral'}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right space-x-2">
                            <button
                              onClick={() => openEditModal(event)}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-md transition-colors"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => void handleDeleteEvent(event.id)}
                              className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs rounded-md transition-colors"
                            >
                              Excluir
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredEvents.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-500 text-sm">
                          Nenhum evento encontrado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'attendees' && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h2 className="text-base font-semibold text-white mb-2">Resumo de Confirmações "Vou ir"</h2>
                <p className="text-xs text-slate-400 mb-6">Contagem de participantes confirmados por cada evento cadastrado.</p>

                <div className="space-y-3">
                  {events.map(event => {
                    const count = attendance.filter(r => r.event_id === event.id && r.attending).length;
                    return (
                      <div
                        key={event.id}
                        className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800"
                      >
                        <div>
                          <h3 className="text-sm font-medium text-white">{event.title}</h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            📅 {event.date} às {event.time} — 📍 {event.location}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-indigo-400">{count}</span>
                          <p className="text-[10px] text-slate-400 uppercase">confirmados</p>
                        </div>
                      </div>
                    );
                  })}
                  {events.length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-6">Nenhum evento cadastrado.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'devocionais' && <DevocionaisAdmin />}
        </div>
      </main>

      {/* Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4">
              {editingEvent ? 'Editar Evento' : 'Novo Evento'}
            </h2>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Título do Evento</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Ex: Culto de Celebração"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Data</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Horário</label>
                  <input
                    type="time"
                    required
                    value={formData.time}
                    onChange={e => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Local</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Ex: Templo Principal"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Grupo / Categoria</label>
                  <select
                    value={formData.group}
                    onChange={e => setFormData({ ...formData, group: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Todos">Todos</option>
                    <option value="Homens">Homens</option>
                    <option value="Mulheres">Mulheres</option>
                    <option value="Jovens">Jovens</option>
                    <option value="Crianças">Crianças</option>
                    <option value="Missões">Missões</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">URL da Imagem</label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={e => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Descrição</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder="Detalhes sobre o evento..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg text-sm transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg text-sm transition-colors"
                >
                  {editingEvent ? 'Salvar Alterações' : 'Criar Evento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
