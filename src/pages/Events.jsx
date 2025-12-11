import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventsAPI } from '../services/api';
import { 
  Search, 
  MapPin,
  Calendar,
  ChevronRight,
  Filter,
  X,
  CheckCircle,
  AlertCircle,
  DollarSign
} from 'lucide-react';
import { format, parseISO, isToday, isTomorrow, isPast } from 'date-fns';
import { es } from 'date-fns/locale';

const EventTypeIcon = ({ type }) => {
  const config = {
    farmers_market: { emoji: '🥬', bg: 'bg-emerald-100' },
    street_fair: { emoji: '🎪', bg: 'bg-blue-100' },
    festival: { emoji: '🎉', bg: 'bg-purple-100' }
  };
  const { emoji, bg } = config[type] || { emoji: '📅', bg: 'bg-gray-100' };
  return (
    <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center text-xl flex-shrink-0`}>
      {emoji}
    </div>
  );
};

const FilterChip = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
      active 
        ? 'bg-pickle-600 text-white' 
        : 'bg-white border border-gray-200 text-gray-600 hover:border-pickle-300'
    }`}
  >
    {label}
  </button>
);

export default function Events() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadEvents();
  }, [typeFilter]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (typeFilter) params.type = typeFilter;
      const response = await eventsAPI.getAll(params);
      setEvents(response.data.data);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(event =>
    event.name.toLowerCase().includes(search.toLowerCase()) ||
    event.address?.toLowerCase().includes(search.toLowerCase()) ||
    event.city?.toLowerCase().includes(search.toLowerCase())
  );

  // Group events by date
  const groupedEvents = filteredEvents.reduce((groups, event) => {
    const date = event.date.split('T')[0];
    if (!groups[date]) groups[date] = [];
    groups[date].push(event);
    return groups;
  }, {});

  const formatGroupDate = (date) => {
    const parsed = parseISO(date);
    if (isToday(parsed)) return 'Hoy';
    if (isTomorrow(parsed)) return 'Mañana';
    return format(parsed, "EEEE, d 'de' MMMM", { locale: es });
  };

  const getDocStatus = (docs) => {
    let sent = 0;
    if (docs?.healthDepartment?.sent) sent++;
    if (docs?.certificateOfInsurance?.sent) sent++;
    if (docs?.vendorApplication?.sent) sent++;
    return { sent, total: 3 };
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Eventos</h1>
        <span className="badge badge-gray">{filteredEvents.length} eventos</span>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Buscar eventos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-12 pr-12"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
        <FilterChip 
          label="Todos" 
          active={typeFilter === ''} 
          onClick={() => setTypeFilter('')} 
        />
        <FilterChip 
          label="🥬 Farmers Market" 
          active={typeFilter === 'farmers_market'} 
          onClick={() => setTypeFilter('farmers_market')} 
        />
        <FilterChip 
          label="🎪 Street Fair" 
          active={typeFilter === 'street_fair'} 
          onClick={() => setTypeFilter('street_fair')} 
        />
        <FilterChip 
          label="🎉 Festival" 
          active={typeFilter === 'festival'} 
          onClick={() => setTypeFilter('festival')} 
        />
      </div>

      {/* Events List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-pickle-200 border-t-pickle-600 rounded-full animate-spin" />
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Calendar size={40} className="text-gray-400" />
          </div>
          <p className="text-gray-500 mb-2">No se encontraron eventos</p>
          <p className="text-sm text-gray-400 mb-6">Crea tu primer evento para empezar</p>
          <button onClick={() => navigate('/events/new')} className="btn btn-primary mx-auto">
            Crear Evento
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedEvents).map(([date, dateEvents]) => (
            <div key={date}>
              {/* Date Header */}
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-2 h-2 rounded-full ${
                  isToday(parseISO(date)) ? 'bg-pickle-500' : 
                  isPast(parseISO(date)) ? 'bg-gray-300' : 'bg-blue-500'
                }`} />
                <h2 className="font-semibold text-gray-700 capitalize">
                  {formatGroupDate(date)}
                </h2>
                <span className="text-sm text-gray-400">{dateEvents.length} evento{dateEvents.length > 1 ? 's' : ''}</span>
              </div>

              {/* Events for this date */}
              <div className="space-y-2">
                {dateEvents.map((event) => {
                  const docStatus = getDocStatus(event.documents);
                  const isPaid = event.payment?.status === 'paid';
                  
                  return (
                    <Link
                      key={event._id}
                      to={`/events/${event._id}`}
                      className="card-interactive p-4 flex items-center gap-4"
                    >
                      <EventTypeIcon type={event.type} />
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{event.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-sm text-gray-500 flex items-center gap-1">
                            <MapPin size={14} />
                            <span className="truncate">{event.city || event.address}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {/* Tents */}
                        <span className="badge badge-gray">
                          {event.tents}T
                        </span>
                        
                        {/* Payment Status */}
                        <span className={`badge ${isPaid ? 'badge-green' : 'badge-yellow'}`}>
                          <DollarSign size={12} />
                        </span>
                        
                        {/* Docs Status */}
                        <span className={`badge ${docStatus.sent === 3 ? 'badge-green' : 'badge-yellow'}`}>
                          {docStatus.sent === 3 ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
                          {docStatus.sent}/3
                        </span>
                      </div>

                      <ChevronRight size={20} className="text-gray-400 flex-shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
