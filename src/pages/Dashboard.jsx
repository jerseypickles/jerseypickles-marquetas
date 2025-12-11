import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dashboardAPI, eventsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, 
  DollarSign, 
  FileText, 
  Truck,
  ChevronRight,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle,
  Plus,
  Sparkles
} from 'lucide-react';
import { format, isToday, isTomorrow, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

const EventTypeIcon = ({ type }) => {
  const config = {
    farmers_market: { emoji: '🥬', bg: 'bg-emerald-100', color: 'text-emerald-600' },
    street_fair: { emoji: '🎪', bg: 'bg-blue-100', color: 'text-blue-600' },
    festival: { emoji: '🎉', bg: 'bg-purple-100', color: 'text-purple-600' }
  };
  const { emoji, bg } = config[type] || { emoji: '📅', bg: 'bg-gray-100' };
  return (
    <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center text-xl`}>
      {emoji}
    </div>
  );
};

const QuickStatCard = ({ icon: Icon, value, label, color, onClick }) => (
  <div 
    onClick={onClick}
    className={`card-interactive p-4 ${onClick ? 'cursor-pointer' : ''}`}
  >
    <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
      <Icon size={20} className="text-white" />
    </div>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    <p className="text-sm text-gray-500">{label}</p>
  </div>
);

const TodayEventCard = ({ event, onDocClick }) => {
  const pendingDocs = event.pendingDocuments || [];
  const allDocsSent = pendingDocs.length === 0;
  
  return (
    <div className="card-interactive p-4">
      <div className="flex items-start gap-3">
        <EventTypeIcon type={event.type} />
        <div className="flex-1 min-w-0">
          <Link to={`/events/${event._id}`} className="font-semibold text-gray-900 hover:text-pickle-600 block truncate">
            {event.name}
          </Link>
          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
            <Clock size={14} />
            <span>{event.startTime} - {event.endTime}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
            <MapPin size={14} />
            <span className="truncate">{event.city || event.address}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="badge badge-gray">{event.tents} tent{event.tents > 1 ? 's' : ''}</span>
          {allDocsSent ? (
            <span className="badge badge-green">
              <CheckCircle size={12} />
              Docs ✓
            </span>
          ) : (
            <button 
              onClick={(e) => { e.preventDefault(); onDocClick(event); }}
              className="badge badge-yellow animate-pulse"
            >
              <AlertTriangle size={12} />
              {pendingDocs.length} docs
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [todayEvents, setTodayEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, upcomingRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getUpcoming(10)
      ]);
      
      setStats(statsRes.data.stats);
      
      // Separate today's events from upcoming
      const allEvents = upcomingRes.data.data || [];
      const today = allEvents.filter(e => isToday(parseISO(e.date)));
      const upcoming = allEvents.filter(e => !isToday(parseISO(e.date)));
      
      setTodayEvents(today);
      setUpcomingEvents(upcoming.slice(0, 5));
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  const formatEventDate = (date) => {
    const parsed = parseISO(date);
    if (isToday(parsed)) return 'Hoy';
    if (isTomorrow(parsed)) return 'Mañana';
    return format(parsed, "EEE d MMM", { locale: es });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-pickle-200 border-t-pickle-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {getGreeting()}! 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {format(new Date(), "EEEE, d 'de' MMMM", { locale: es })}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div 
          onClick={() => navigate('/events/new')}
          className="quick-action from-pickle-500 to-emerald-600 text-white"
        >
          <Plus size={28} className="mb-2" />
          <span className="font-semibold">Nuevo Evento</span>
        </div>
        <div 
          onClick={() => navigate('/calendar')}
          className="quick-action from-blue-500 to-indigo-600 text-white"
        >
          <Calendar size={28} className="mb-2" />
          <span className="font-semibold">Calendario</span>
        </div>
        <div 
          onClick={() => navigate('/staff')}
          className="quick-action from-purple-500 to-pink-600 text-white"
        >
          <Sparkles size={28} className="mb-2" />
          <span className="font-semibold">Personal</span>
        </div>
        <div 
          onClick={() => navigate('/vehicles')}
          className="quick-action from-amber-500 to-orange-600 text-white"
        >
          <Truck size={28} className="mb-2" />
          <span className="font-semibold">Vans</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <QuickStatCard
          icon={Calendar}
          value={stats?.events?.upcoming || 0}
          label="Próximos eventos"
          color="bg-pickle-600"
          onClick={() => navigate('/events')}
        />
        <QuickStatCard
          icon={DollarSign}
          value={stats?.payments?.pending || 0}
          label="Pagos pendientes"
          color="bg-amber-500"
          onClick={() => navigate('/events?filter=pending')}
        />
        <QuickStatCard
          icon={FileText}
          value={stats?.documents?.eventsPendingDocs || 0}
          label="Docs pendientes"
          color="bg-red-500"
        />
        <QuickStatCard
          icon={Truck}
          value={`${stats?.vehicles?.available || 0}/${stats?.vehicles?.total || 0}`}
          label="Vans disponibles"
          color="bg-blue-500"
          onClick={() => navigate('/vehicles')}
        />
      </div>

      {/* Today's Events */}
      {todayEvents.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 bg-pickle-500 rounded-full animate-pulse" />
            <h2 className="text-lg font-bold text-gray-900">Eventos de Hoy</h2>
            <span className="badge badge-green">{todayEvents.length}</span>
          </div>
          <div className="space-y-3">
            {todayEvents.map((event) => (
              <TodayEventCard 
                key={event._id} 
                event={event} 
                onDocClick={(e) => navigate(`/events/${e._id}`)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Events */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Próximos Eventos</h2>
          <Link to="/events" className="text-pickle-600 font-semibold text-sm flex items-center gap-1">
            Ver todos <ChevronRight size={16} />
          </Link>
        </div>
        
        {upcomingEvents.length === 0 ? (
          <div className="card text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Calendar size={32} className="text-gray-400" />
            </div>
            <p className="text-gray-500 mb-4">No hay eventos próximos</p>
            <button 
              onClick={() => navigate('/events/new')}
              className="btn btn-primary"
            >
              <Plus size={20} />
              Crear primer evento
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {upcomingEvents.map((event) => (
              <Link
                key={event._id}
                to={`/events/${event._id}`}
                className="card-interactive p-4 flex items-center gap-4"
              >
                <EventTypeIcon type={event.type} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{event.name}</p>
                  <p className="text-sm text-gray-500 truncate">
                    {event.city || event.address}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatEventDate(event.date)}</p>
                  <p className="text-sm text-gray-500">{event.startTime}</p>
                </div>
                <ChevronRight size={20} className="text-gray-400" />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Event Types Legend */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-3">Tipos de Eventos</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">🥬</div>
            <span className="text-sm text-gray-600">Farmers Market</span>
            <span className="text-xs text-gray-400">({stats?.events?.byType?.farmers_market || 0})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">🎪</div>
            <span className="text-sm text-gray-600">Street Fair</span>
            <span className="text-xs text-gray-400">({stats?.events?.byType?.street_fair || 0})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">🎉</div>
            <span className="text-sm text-gray-600">Festival</span>
            <span className="text-xs text-gray-400">({stats?.events?.byType?.festival || 0})</span>
          </div>
        </div>
      </div>
    </div>
  );
}
