import { useState, useEffect } from 'react';
import { vehiclesAPI } from '../services/api';
import { Truck, Edit, X, Wrench, CheckCircle, AlertCircle } from 'lucide-react';

const VanCard = ({ vehicle, onStatusChange, onEdit }) => {
  const statusConfig = {
    available: { 
      bg: 'bg-gradient-to-br from-emerald-400 to-green-600', 
      icon: CheckCircle,
      label: 'Disponible',
      iconBg: 'bg-emerald-500'
    },
    in_use: { 
      bg: 'bg-gradient-to-br from-blue-400 to-indigo-600', 
      icon: Truck,
      label: 'En Uso',
      iconBg: 'bg-blue-500'
    },
    maintenance: { 
      bg: 'bg-gradient-to-br from-red-400 to-rose-600', 
      icon: Wrench,
      label: 'Mantenimiento',
      iconBg: 'bg-red-500'
    }
  };

  const config = statusConfig[vehicle.status] || statusConfig.available;
  const StatusIcon = config.icon;

  return (
    <div className={`card overflow-hidden ${vehicle.status === 'maintenance' ? 'ring-2 ring-red-300' : ''}`}>
      {/* Top Banner */}
      <div className={`${config.bg} -m-5 mb-4 p-4 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <Truck size={28} className="text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white text-lg">{vehicle.name}</h3>
            <p className="text-white/80 text-sm">{vehicle.plate || 'Sin placa'}</p>
          </div>
        </div>
        <button onClick={() => onEdit(vehicle)} className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 transition-colors">
          <Edit size={18} className="text-white" />
        </button>
      </div>

      {/* Status & Capacity */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 ${config.iconBg} rounded-lg flex items-center justify-center`}>
            <StatusIcon size={16} className="text-white" />
          </div>
          <span className="font-medium text-gray-700">{config.label}</span>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Capacidad</p>
          <p className="font-bold text-gray-900">{vehicle.tentCapacity} tents</p>
        </div>
      </div>

      {/* Quick Status Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => onStatusChange(vehicle._id, 'available')}
          className={`py-3 rounded-xl font-medium transition-all ${
            vehicle.status === 'available'
              ? 'bg-emerald-600 text-white'
              : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
          }`}
        >
          ✓ Disponible
        </button>
        <button
          onClick={() => onStatusChange(vehicle._id, 'maintenance')}
          className={`py-3 rounded-xl font-medium transition-all ${
            vehicle.status === 'maintenance'
              ? 'bg-red-600 text-white'
              : 'bg-red-100 text-red-700 hover:bg-red-200'
          }`}
        >
          🔧 Mant.
        </button>
      </div>
    </div>
  );
};

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [formData, setFormData] = useState({
    name: '', plate: '', tentCapacity: 2, status: 'available', notes: ''
  });

  useEffect(() => { loadVehicles(); }, []);

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const response = await vehiclesAPI.getAll();
      setVehicles(response.data.data);
    } catch (error) {
      console.error('Error loading vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await vehiclesAPI.update(id, { status: newStatus });
      loadVehicles();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({
      name: vehicle.name,
      plate: vehicle.plate || '',
      tentCapacity: vehicle.tentCapacity,
      status: vehicle.status,
      notes: vehicle.notes || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await vehiclesAPI.update(editingVehicle._id, formData);
      setShowModal(false);
      loadVehicles();
    } catch (error) {
      alert(error.response?.data?.error || 'Error al guardar');
    }
  };

  const stats = {
    total: vehicles.length,
    available: vehicles.filter(v => v.status === 'available').length,
    inUse: vehicles.filter(v => v.status === 'in_use').length,
    maintenance: vehicles.filter(v => v.status === 'maintenance').length
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Vehículos</h1>
        <p className="text-gray-500">Flota de {stats.total} vans</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card bg-emerald-50 border-emerald-200 text-center py-4">
          <p className="text-3xl font-bold text-emerald-700">{stats.available}</p>
          <p className="text-sm text-emerald-600 font-medium">Disponibles</p>
        </div>
        <div className="card bg-blue-50 border-blue-200 text-center py-4">
          <p className="text-3xl font-bold text-blue-700">{stats.inUse}</p>
          <p className="text-sm text-blue-600 font-medium">En Uso</p>
        </div>
        <div className="card bg-red-50 border-red-200 text-center py-4">
          <p className="text-3xl font-bold text-red-700">{stats.maintenance}</p>
          <p className="text-sm text-red-600 font-medium">Mant.</p>
        </div>
      </div>

      {/* Vehicles Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-pickle-200 border-t-pickle-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {vehicles.map((vehicle) => (
            <VanCard
              key={vehicle._id}
              vehicle={vehicle}
              onStatusChange={handleStatusChange}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Editar Vehículo</h3>
                <button onClick={() => setShowModal(false)} className="btn-icon">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="input"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Placa</label>
                  <input
                    type="text"
                    value={formData.plate}
                    onChange={(e) => setFormData(prev => ({ ...prev, plate: e.target.value }))}
                    className="input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Estado</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'available', label: '✓ Disponible', color: 'emerald' },
                      { value: 'in_use', label: '🚗 En Uso', color: 'blue' },
                      { value: 'maintenance', label: '🔧 Mant.', color: 'red' }
                    ].map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, status: opt.value }))}
                        className={`p-3 rounded-xl border-2 transition-all text-sm font-medium ${
                          formData.status === opt.value
                            ? `border-${opt.color}-500 bg-${opt.color}-50 text-${opt.color}-700`
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Notas</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    className="input"
                    rows={2}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary flex-1">
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
