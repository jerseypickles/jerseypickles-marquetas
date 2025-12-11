import { useState, useEffect } from 'react';
import { staffAPI } from '../services/api';
import { Plus, Search, Edit, Trash2, Phone, Mail, X, User } from 'lucide-react';

const RoleBadge = ({ role }) => {
  const config = {
    driver: { text: '🚗 Driver', class: 'badge-blue' },
    seller: { text: '🛒 Vendedor', class: 'badge-green' },
    both: { text: '🚗🛒 Ambos', class: 'badge-purple' }
  };
  const { text, class: className } = config[role] || { text: role, class: 'badge-gray' };
  return <span className={`badge ${className}`}>{text}</span>;
};

const StaffCard = ({ person, onEdit, onDelete }) => (
  <div className={`card ${!person.isActive ? 'opacity-60' : ''}`}>
    <div className="flex items-start gap-4">
      <div className="w-14 h-14 bg-gradient-to-br from-pickle-400 to-emerald-600 rounded-2xl flex items-center justify-center">
        <span className="text-white font-bold text-xl">
          {person.name.charAt(0).toUpperCase()}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-gray-900 truncate">{person.name}</h3>
          {!person.isActive && <span className="badge badge-red text-xs">Inactivo</span>}
        </div>
        <RoleBadge role={person.role} />
        
        <div className="mt-3 space-y-1">
          {person.phone && (
            <a href={`tel:${person.phone}`} className="text-sm text-gray-600 flex items-center gap-2 hover:text-pickle-600">
              <Phone size={14} />
              {person.phone}
            </a>
          )}
          {person.email && (
            <a href={`mailto:${person.email}`} className="text-sm text-gray-600 flex items-center gap-2 hover:text-pickle-600 truncate">
              <Mail size={14} />
              {person.email}
            </a>
          )}
        </div>
      </div>
    </div>
    
    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
      <button onClick={() => onEdit(person)} className="btn btn-secondary flex-1 py-2">
        <Edit size={16} />
        Editar
      </button>
      <button onClick={() => onDelete(person._id)} className="btn btn-ghost text-red-500 px-3">
        <Trash2 size={16} />
      </button>
    </div>
  </div>
);

export default function Staff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', role: 'both', isActive: true, notes: ''
  });

  useEffect(() => { loadStaff(); }, []);

  const loadStaff = async () => {
    try {
      setLoading(true);
      const response = await staffAPI.getAll();
      setStaff(response.data.data);
    } catch (error) {
      console.error('Error loading staff:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStaff) {
        await staffAPI.update(editingStaff._id, formData);
      } else {
        await staffAPI.create(formData);
      }
      setShowModal(false);
      resetForm();
      loadStaff();
    } catch (error) {
      alert(error.response?.data?.error || 'Error al guardar');
    }
  };

  const handleEdit = (person) => {
    setEditingStaff(person);
    setFormData({
      name: person.name, phone: person.phone || '', email: person.email || '',
      role: person.role, isActive: person.isActive, notes: person.notes || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este miembro?')) return;
    try {
      await staffAPI.delete(id);
      loadStaff();
    } catch (error) {
      alert(error.response?.data?.error || 'Error al eliminar');
    }
  };

  const resetForm = () => {
    setEditingStaff(null);
    setFormData({ name: '', phone: '', email: '', role: 'both', isActive: true, notes: '' });
  };

  const filteredStaff = staff.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = staff.filter(p => p.isActive).length;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Personal</h1>
          <p className="text-gray-500">{activeCount} activos de {staff.length} total</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn btn-primary">
          <Plus size={20} />
          Agregar
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Buscar personal..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-12"
        />
      </div>

      {/* Staff List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-pickle-200 border-t-pickle-600 rounded-full animate-spin" />
        </div>
      ) : filteredStaff.length === 0 ? (
        <div className="card text-center py-12">
          <User size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-4">No hay personal registrado</p>
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={20} /> Agregar personal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStaff.map((person) => (
            <StaffCard key={person._id} person={person} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingStaff ? 'Editar Personal' : 'Nuevo Personal'}
                </h3>
                <button onClick={() => setShowModal(false)} className="btn-icon">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="input"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Teléfono</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Rol</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'driver', label: '🚗 Driver' },
                      { value: 'seller', label: '🛒 Vendedor' },
                      { value: 'both', label: '🚗🛒 Ambos' }
                    ].map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, role: opt.value }))}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          formData.role === opt.value
                            ? 'border-pickle-500 bg-pickle-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="w-5 h-5 text-pickle-600 rounded"
                  />
                  <span className="font-medium text-gray-700">Activo</span>
                </label>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary flex-1">
                    {editingStaff ? 'Guardar' : 'Crear'}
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
