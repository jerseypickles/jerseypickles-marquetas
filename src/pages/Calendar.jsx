import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventsAPI } from '../services/api';
import { ChevronLeft, ChevronRight, MapPin, Plus } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Calendar() {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, [currentDate]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;
      const response = await eventsAPI.getByMonth(year, month);
      setEvents(response.data.events || []);
    } catch (error) {
      console.error('Error loading calendar:', error);
    } finally {
      setLoading(false);
    }
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = monthStart.getDay();
  const paddingDays = Array(startDay).fill(null);

  const getEventsForDay = (date) => {
    return events.filter(event => isSameDay(new Date(event.date), date));
  };

  const selectedDayEvents = getEventsForDay(selectedDate);

  const getEventColor = (type) => {
    const colors = {
      farmers_market: 'bg-emerald-500',
      street_fair: 'bg-blue-500',
      festival: 'bg-purple-500'
    };
    return colors[type] || 'bg-gray-400';
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Calendario</h1>
      </div>

      {/* Month Navigation */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="btn-icon"
          >
            <ChevronLeft size={24} className="text-gray-600" />
          </button>
          <h2 className="text-xl font-bold text-gray-900 capitalize">
            {format(currentDate, 'MMMM yyyy', { locale: es })}
          </h2>
          <button
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="btn-icon"
          >
            <ChevronRight size={24} className="text-gray-600" />
          </button>
        </div>

        {/* Days of Week */}
        <div className="grid grid-cols-7 mb-2">
          {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((day, i) => (
            <div key={i} className="text-center text-sm font-semibold text-gray-400 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-pickle-200 border-t-pickle-600 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {paddingDays.map((_, i) => (
              <div key={`pad-${i}`} className="aspect-square" />
            ))}
            {days.map(day => {
              const dayEvents = getEventsForDay(day);
              const isSelected = isSameDay(day, selectedDate);
              const hasEvents = dayEvents.length > 0;
              
              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all ${
                    isSelected
                      ? 'bg-pickle-600 text-white'
                      : isToday(day)
                      ? 'bg-pickle-100 text-pickle-700'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <span className={`text-sm font-semibold ${
                    isSelected ? 'text-white' : isToday(day) ? 'text-pickle-700' : 'text-gray-900'
                  }`}>
                    {format(day, 'd')}
                  </span>
                  {hasEvents && (
                    <div className="flex gap-0.5 mt-1">
                      {dayEvents.slice(0, 3).map((event, i) => (
                        <div
                          key={i}
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-white' : getEventColor(event.type)
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-xs text-gray-500">Farmers</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-xs text-gray-500">Fair</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500" />
            <span className="text-xs text-gray-500">Festival</span>
          </div>
        </div>
      </div>

      {/* Selected Day Events */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">
            {format(selectedDate, "d 'de' MMMM", { locale: es })}
          </h3>
          <span className="badge badge-gray">{selectedDayEvents.length} evento{selectedDayEvents.length !== 1 ? 's' : ''}</span>
        </div>

        {selectedDayEvents.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No hay eventos este día</p>
            <button
              onClick={() => navigate('/events/new')}
              className="btn btn-primary"
            >
              <Plus size={20} />
              Crear evento
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedDayEvents.map(event => (
              <Link
                key={event._id}
                to={`/events/${event._id}`}
                className="card-interactive p-4 flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                  event.type === 'farmers_market' ? 'bg-emerald-100' :
                  event.type === 'street_fair' ? 'bg-blue-100' : 'bg-purple-100'
                }`}>
                  {event.type === 'farmers_market' ? '🥬' :
                   event.type === 'street_fair' ? '🎪' : '🎉'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{event.name}</p>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin size={14} />
                    {event.city || event.address}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{event.startTime}</p>
                  <span className="badge badge-gray text-xs">{event.tents}T</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
