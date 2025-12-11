import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventsAPI, assignmentsAPI, staffAPI, vehiclesAPI } from '../services/api';
import { 
  ArrowLeft, 
  Edit, 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign,
  Truck,
  Users,
  Plus,
  Trash2,
  CheckCircle,
  Circle,
  MoreVertical,
  Copy,
  ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const DocumentCheckbox = ({ label, icon, checked, onChange }) => (
  <button
    onClick={onChange}
    className={checked ? 'toggle-check-active' : 'toggle-check-inactive'}
  >
    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
      checked ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'
    }`}>
      {checked ? <CheckCircle size={20} /> : <Circle size={20} />}
    </div>
    <div className="flex-1">
      <p className={`font-semibold ${checked ? 'text-emerald-700' : 'text-gray-700'}`}>
        {label}
      </p>
      <p className="text-sm text-gray-500">
        {checked ? 'Enviado ✓' : 'Pendiente de enviar'}
      </p>
    </div>
    <span className="text-2xl">{icon}</span>
  </button>
);

const InfoCard = ({ icon: Icon, label, value, color }) => (
  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
    <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center`}>
      <Icon size={20} className="text-white" />
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-semibold text-gray-900">{value}</p>
    </div>
  </div>
);

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [allStaff, setAllStaff] = useState([]);
  const [allVehicles, setAllVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [assignForm, setAssignForm] = useState({ vehicle: '', staff: [] });

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [eventRes, staffRes, vehiclesRes] = await Promise.all([
        eventsAPI.getOne(id),
        staffAPI.getAll({ isActive: true }),
        vehiclesAPI.getAll()
      ]);
      
      setEvent(eventRes.data.data);
      setAssignment(eventRes.data.assignment);
      setAllStaff(staffRes.data.data);
      setAllVehicles(vehiclesRes.data.data);
    } catch (error) {
      console.error('Error loading event:', error);
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentToggle = async (docType) => {
    const currentValue = event.documents?.[docType]?.sent || false;
    try {
      await eventsAPI.updateDocument(id, docType, !currentValue);
      setEvent(prev => ({
        ...prev,
        documents: {
          ...prev.documents,
          [docType]: { sent: !currentValue, sentDate: !currentValue ? new Date() : null }
        }
      }));
    } catch (error) {
      console.error('Error updating document:', error);
    }
  };

  const handleCreateAssignment = async () => {
    try {
      await assignmentsAPI.create({
        event: id,
        vehicle: assignForm.vehicle || null,
        staff: assignForm.staff
      });
      setShowAssignModal(false);
      loadData();
    } catch (error) {
      console.error('Error creating assignment:', error);
      alert(error.response?.data?.error || 'Error al crear asignación');
    }
  };

  const handleDeleteAssignment = async () => {
    if (!confirm('¿Eliminar asignación?')) return;
    try {
      await assignmentsAPI.delete(assignment._id);
      setAssignment(null);
    } catch (error) {
      console.error('Error deleting assignment:', error);
    }
  };

  const handleDelete = async () => {
    if (!confirm('¿Estás seguro de eliminar este evento?')) return;
    try {
      await eventsAPI.delete(id);
      navigate('/events');
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  const handleDuplicate = async () => {
    try {
      await eventsAPI.duplicate(id);
      navigate('/events');
    } catch (error) {
      console.error('Error duplicating event:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-pickle-200 border-t-pickle-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!event) return null;

  const typeConfig = {
    farmers_market: { emoji: '🥬', label: 'Farmers Market', color: 'bg-emerald-500' },
    street_fair: { emoji: '🎪', label: 'Street Fair', color: 'bg-blue-500' },
    festival: { emoji: '🎉', label: 'Festival', color: 'bg-purple-500' }
  };
  const eventType = typeConfig[event.type] || { emoji: '📅', label: event.type, color: 'bg-gray-500' };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="btn-icon">
          <ArrowLeft size={24} className="text-gray-600" />
        </button>
        <div className="flex items-center gap-2">
          <Link to={`/events/${id}/edit`} className="btn-icon">
            <Edit size={20} className="text-gray-600" />
          </Link>
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="btn-icon">
              <MoreVertical size={20} className="text-gray-600" />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 z-20 overflow-hidden">
                  <button
                    onClick={() => { handleDuplicate(); setShowMenu(false); }}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3"
                  >
                    <Copy size={18} className="text-gray-500" />
                    Duplicar evento
                  </button>
                  <button
                    onClick={() => { handleDelete(); setShowMenu(false); }}
                    className="w-full px-4 py-3 text-left hover:bg-red-50 text-red-600 flex items-center gap-3"
                  >
                    <Trash2 size={18} />
                    Eliminar evento
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Event Header Card */}
      <div className="card">
        <div className="flex items-start gap-4">
          <div className={`w-16 h-16 ${eventType.color} rounded-2xl flex items-center justify-center text-3xl`}>
            {eventType.emoji}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-500">{eventType.label}</p>
            <h1 className="text-2xl font-bold text-gray-900">{event.name}</h1>
            <div className="flex items-center gap-4 mt-2">
              <span className="badge badge-gray">{event.tents} tent{event.tents > 1 ? 's' : ''}</span>
              <span className={`badge ${
                event.payment?.status === 'paid' ? 'badge-green' : 
                event.payment?.status === 'pending' ? 'badge-yellow' : 'badge-gray'
              }`}>
                {event.payment?.status === 'paid' ? 'Pagado' : 
                 event.payment?.status === 'pending' ? 'Pago pendiente' : 'Pago N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Info */}
      <div className="grid grid-cols-2 gap-3">
        <InfoCard
          icon={Calendar}
          label="Fecha"
          value={format(new Date(event.date), "d MMM yyyy", { locale: es })}
          color="bg-blue-500"
        />
        <InfoCard
          icon={Clock}
          label="Horario"
          value={`${event.startTime} - ${event.endTime}`}
          color="bg-purple-500"
        />
        <InfoCard
          icon={MapPin}
          label="Ciudad"
          value={event.city || 'Sin especificar'}
          color="bg-amber-500"
        />
        <InfoCard
          icon={DollarSign}
          label="Pago"
          value={`$${event.payment?.amount || 0}`}
          color="bg-emerald-500"
        />
      </div>

      {/* Address */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-3">📍 Dirección</h3>
        <p className="text-gray-700">{event.address}</p>
        <p className="text-gray-500">{[event.city, event.state, event.zipCode].filter(Boolean).join(', ')}</p>
        {event.coordinates?.lat && (
          <a
            href={`https://www.google.com/maps?q=${event.coordinates.lat},${event.coordinates.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary mt-3 w-full"
          >
            <ExternalLink size={18} />
            Ver en Google Maps
          </a>
        )}
      </div>

      {/* Documents */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">📄 Documentos</h3>
        <div className="space-y-3">
          <DocumentCheckbox
            label="Health Department"
            icon="🏥"
            checked={event.documents?.healthDepartment?.sent}
            onChange={() => handleDocumentToggle('healthDepartment')}
          />
          <DocumentCheckbox
            label="Certificate of Insurance"
            icon="📋"
            checked={event.documents?.certificateOfInsurance?.sent}
            onChange={() => handleDocumentToggle('certificateOfInsurance')}
          />
          <DocumentCheckbox
            label="Vendor Application"
            icon="📝"
            checked={event.documents?.vendorApplication?.sent}
            onChange={() => handleDocumentToggle('vendorApplication')}
          />
        </div>
      </div>

      {/* Assignment */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">🚐 Asignación</h3>
        
        {assignment ? (
          <div className="space-y-4">
            {assignment.vehicle && (
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                <Truck className="text-blue-600" size={24} />
                <div>
                  <p className="font-semibold text-gray-900">{assignment.vehicle.name}</p>
                  <p className="text-sm text-gray-500">{assignment.vehicle.plate}</p>
                </div>
              </div>
            )}
            
            {assignment.staff?.length > 0 && (
              <div className="space-y-2">
                {assignment.staff.map(person => (
                  <div key={person._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-pickle-100 rounded-full flex items-center justify-center">
                      <span className="text-pickle-700 font-bold">{person.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{person.name}</p>
                      <p className="text-sm text-gray-500">{person.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button onClick={handleDeleteAssignment} className="btn btn-danger w-full">
              <Trash2 size={18} />
              Eliminar Asignación
            </button>
          </div>
        ) : (
          <button onClick={() => setShowAssignModal(true)} className="btn btn-primary w-full">
            <Plus size={20} />
            Asignar Van y Personal
          </button>
        )}
      </div>

      {/* Contact */}
      {event.organizerContact?.name && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-3">👤 Contacto</h3>
          <p className="font-medium text-gray-900">{event.organizerContact.name}</p>
          {event.organizerContact.phone && (
            <a href={`tel:${event.organizerContact.phone}`} className="text-pickle-600">
              {event.organizerContact.phone}
            </a>
          )}
          {event.organizerContact.email && (
            <p className="text-gray-500">{event.organizerContact.email}</p>
          )}
        </div>
      )}

      {/* Notes */}
      {event.notes && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-3">📝 Notas</h3>
          <p className="text-gray-700 whitespace-pre-wrap">{event.notes}</p>
        </div>
      )}

      {/* Assignment Modal */}
      {showAssignModal && (
        <div className="modal-backdrop" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Asignar Van y Personal</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Van</label>
                  <select
                    value={assignForm.vehicle}
                    onChange={(e) => setAssignForm(prev => ({ ...prev, vehicle: e.target.value }))}
                    className="input"
                  >
                    <option value="">Seleccionar van...</option>
                    {allVehicles.filter(v => v.status !== 'maintenance').map(v => (
                      <option key={v._id} value={v._id}>{v.name} ({v.plate})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Personal</label>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {allStaff.map(person => (
                      <label 
                        key={person._id} 
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                          assignForm.staff.includes(person._id)
                            ? 'bg-pickle-50 border-2 border-pickle-500'
                            : 'bg-gray-50 border-2 border-transparent'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={assignForm.staff.includes(person._id)}
                          onChange={(e) => {
                            setAssignForm(prev => ({
                              ...prev,
                              staff: e.target.checked
                                ? [...prev.staff, person._id]
                                : prev.staff.filter(id => id !== person._id)
                            }));
                          }}
                          className="sr-only"
                        />
                        <div className="w-10 h-10 bg-pickle-100 rounded-full flex items-center justify-center">
                          <span className="text-pickle-700 font-bold">{person.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{person.name}</p>
                          <p className="text-sm text-gray-500">{person.role}</p>
                        </div>
                        {assignForm.staff.includes(person._id) && (
                          <CheckCircle className="ml-auto text-pickle-600" size={24} />
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowAssignModal(false)} className="btn btn-secondary flex-1">
                  Cancelar
                </button>
                <button onClick={handleCreateAssignment} className="btn btn-primary flex-1">
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
