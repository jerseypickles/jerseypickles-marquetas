import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { eventsAPI } from '../services/api';
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  MapPin, 
  Calendar,
  DollarSign,
  User,
  X
} from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Tipo', icon: '📋' },
  { id: 2, title: 'Fecha', icon: '📅' },
  { id: 3, title: 'Ubicación', icon: '📍' },
  { id: 4, title: 'Detalles', icon: '✅' },
];

const EventTypeCard = ({ type, emoji, label, selected, onClick }) => (
  <button
    onClick={onClick}
    className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${
      selected 
        ? 'border-pickle-500 bg-pickle-50 scale-105' 
        : 'border-gray-200 hover:border-gray-300 bg-white'
    }`}
  >
    <span className="text-5xl">{emoji}</span>
    <span className={`font-semibold ${selected ? 'text-pickle-700' : 'text-gray-700'}`}>
      {label}
    </span>
  </button>
);

const TentSelector = ({ value, onChange }) => (
  <div className="flex gap-4">
    {[1, 2].map((num) => (
      <button
        key={num}
        onClick={() => onChange(num)}
        className={`flex-1 p-6 rounded-2xl border-2 transition-all ${
          value === num 
            ? 'border-pickle-500 bg-pickle-50' 
            : 'border-gray-200 hover:border-gray-300'
        }`}
      >
        <div className="text-4xl mb-2">🎪{num === 2 && '🎪'}</div>
        <p className={`font-semibold ${value === num ? 'text-pickle-700' : 'text-gray-700'}`}>
          {num} Tent{num > 1 ? 's' : ''}
        </p>
      </button>
    ))}
  </div>
);

export default function EventWizard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    date: '',
    startTime: '8:00 AM',
    endTime: '3:00 PM',
    address: '',
    city: '',
    state: 'NJ',
    zipCode: '',
    coordinates: { lat: '', lng: '' },
    tents: 1,
    payment: {
      amount: 0,
      status: 'pending',
      dueDate: ''
    },
    organizerContact: {
      name: '',
      phone: '',
      email: ''
    },
    isRecurring: false,
    recurringDay: null,
    notes: ''
  });

  useEffect(() => {
    if (isEdit) {
      loadEvent();
    }
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const response = await eventsAPI.getOne(id);
      const event = response.data.data;
      setFormData({
        ...event,
        date: event.date ? event.date.split('T')[0] : '',
        payment: {
          ...event.payment,
          dueDate: event.payment?.dueDate ? event.payment.dueDate.split('T')[0] : ''
        },
        coordinates: event.coordinates || { lat: '', lng: '' },
        organizerContact: event.organizerContact || { name: '', phone: '', email: '' },
        recurringDay: event.recurringDay || null
      });
    } catch (error) {
      console.error('Error loading event:', error);
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const updateForm = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1: return formData.type !== '';
      case 2: return formData.date !== '' && formData.name !== '';
      case 3: return formData.address !== '';
      case 4: return true;
      default: return false;
    }
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const payload = {
        ...formData,
        coordinates: {
          lat: parseFloat(formData.coordinates.lat) || null,
          lng: parseFloat(formData.coordinates.lng) || null
        },
        recurringDay: formData.recurringDay || null
      };

      if (isEdit) {
        await eventsAPI.update(id, payload);
      } else {
        await eventsAPI.create(payload);
      }
      navigate('/events');
    } catch (error) {
      console.error('Error saving event:', error);
      alert(error.response?.data?.error || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-pickle-200 border-t-pickle-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="btn-icon">
          <X size={24} className="text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">
            {isEdit ? 'Editar Evento' : 'Nuevo Evento'}
          </h1>
          <p className="text-sm text-gray-500">Paso {step} de {STEPS.length}</p>
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex-1 flex items-center">
            <div className={`w-full h-2 rounded-full ${
              s.id <= step ? 'bg-pickle-500' : 'bg-gray-200'
            }`} />
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="min-h-[400px]">
        {/* Step 1: Event Type */}
        {step === 1 && (
          <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">¿Qué tipo de evento es?</h2>
              <p className="text-gray-500 mt-2">Selecciona el tipo de evento</p>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <EventTypeCard
                type="farmers_market"
                emoji="🥬"
                label="Farmers Market"
                selected={formData.type === 'farmers_market'}
                onClick={() => updateForm('type', 'farmers_market')}
              />
              <EventTypeCard
                type="street_fair"
                emoji="🎪"
                label="Street Fair"
                selected={formData.type === 'street_fair'}
                onClick={() => updateForm('type', 'street_fair')}
              />
              <EventTypeCard
                type="festival"
                emoji="🎉"
                label="Festival"
                selected={formData.type === 'festival'}
                onClick={() => updateForm('type', 'festival')}
              />
            </div>

            <div className="pt-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                ¿Cuántos tents necesitas?
              </label>
              <TentSelector value={formData.tents} onChange={(v) => updateForm('tents', v)} />
            </div>
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === 2 && (
          <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">¿Cuándo es el evento?</h2>
              <p className="text-gray-500 mt-2">Fecha y horario</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nombre del evento *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => updateForm('name', e.target.value)}
                className="input-lg"
                placeholder="ej: Hoboken Farmers Market"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Fecha *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => updateForm('date', e.target.value)}
                className="input-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hora inicio
                </label>
                <input
                  type="text"
                  value={formData.startTime}
                  onChange={(e) => updateForm('startTime', e.target.value)}
                  className="input"
                  placeholder="8:00 AM"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hora fin
                </label>
                <input
                  type="text"
                  value={formData.endTime}
                  onChange={(e) => updateForm('endTime', e.target.value)}
                  className="input"
                  placeholder="3:00 PM"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Location */}
        {step === 3 && (
          <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">¿Dónde es el evento?</h2>
              <p className="text-gray-500 mt-2">Dirección del evento</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Dirección *
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => updateForm('address', e.target.value)}
                className="input-lg"
                placeholder="123 Main Street"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ciudad
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => updateForm('city', e.target.value)}
                  className="input"
                  placeholder="Hoboken"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Zip Code
                </label>
                <input
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => updateForm('zipCode', e.target.value)}
                  className="input"
                  placeholder="07030"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Latitud (opcional)
                </label>
                <input
                  type="text"
                  value={formData.coordinates.lat}
                  onChange={(e) => updateForm('coordinates.lat', e.target.value)}
                  className="input"
                  placeholder="40.7439"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Longitud (opcional)
                </label>
                <input
                  type="text"
                  value={formData.coordinates.lng}
                  onChange={(e) => updateForm('coordinates.lng', e.target.value)}
                  className="input"
                  placeholder="-74.0323"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Payment & Contact */}
        {step === 4 && (
          <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Detalles finales</h2>
              <p className="text-gray-500 mt-2">Pago y contacto</p>
            </div>

            <div className="card bg-amber-50 border-amber-200">
              <h3 className="font-semibold text-amber-800 flex items-center gap-2 mb-4">
                <DollarSign size={20} />
                Información de Pago
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                  <input
                    type="number"
                    value={formData.payment.amount}
                    onChange={(e) => updateForm('payment.amount', parseFloat(e.target.value) || 0)}
                    className="input"
                    placeholder="150"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                  <select
                    value={formData.payment.status}
                    onChange={(e) => updateForm('payment.status', e.target.value)}
                    className="input"
                  >
                    <option value="pending">Pendiente</option>
                    <option value="paid">Pagado</option>
                    <option value="not_required">No Requerido</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
                <User size={20} />
                Contacto Organizador
              </h3>
              <div className="space-y-3">
                <input
                  type="text"
                  value={formData.organizerContact.name}
                  onChange={(e) => updateForm('organizerContact.name', e.target.value)}
                  className="input"
                  placeholder="Nombre"
                />
                <input
                  type="text"
                  value={formData.organizerContact.phone}
                  onChange={(e) => updateForm('organizerContact.phone', e.target.value)}
                  className="input"
                  placeholder="Teléfono"
                />
                <input
                  type="email"
                  value={formData.organizerContact.email}
                  onChange={(e) => updateForm('organizerContact.email', e.target.value)}
                  className="input"
                  placeholder="Email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Notas</label>
              <textarea
                value={formData.notes}
                onChange={(e) => updateForm('notes', e.target.value)}
                className="input"
                rows={3}
                placeholder="Notas adicionales..."
              />
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200">
        {step > 1 && (
          <button
            onClick={() => setStep(step - 1)}
            className="btn btn-secondary flex-1"
          >
            <ArrowLeft size={20} />
            Atrás
          </button>
        )}
        
        {step < STEPS.length ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={!canProceed()}
            className="btn btn-primary flex-1"
          >
            Siguiente
            <ArrowRight size={20} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="btn btn-success flex-1"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Check size={20} />
            )}
            {isEdit ? 'Guardar Cambios' : 'Crear Evento'}
          </button>
        )}
      </div>
    </div>
  );
}
