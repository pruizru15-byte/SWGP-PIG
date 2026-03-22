import React, { useState, useEffect } from 'react';
import { MdClose, MdPerson, MdEmail, MdLock, MdBadge, MdPhone, MdAdminPanelSettings } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import { createUser, updateUser } from '../../services/usersService';
import toast from 'react-hot-toast';

const UserFormModal = ({ isOpen, onClose, onSave, user }) => {
  const [formData, setFormData] = useState({
    nombre_usuario: '',
    correo: '',
    contrasena: '',
    nombre: '',
    apellido: '',
    telefono: '',
    rol: 'operador'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        nombre_usuario: user.nombre_usuario || '',
        correo: user.correo || '',
        contrasena: '', // No mostrar contraseña al editar
        nombre: user.nombre || '',
        apellido: user.apellido || '',
        telefono: user.telefono || '',
        rol: user.rol || 'operador'
      });
    } else {
      setFormData({
        nombre_usuario: '',
        correo: '',
        contrasena: '',
        nombre: '',
        apellido: '',
        telefono: '',
        rol: 'operador'
      });
    }
  }, [user, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (user) {
        // Enviar solo la contraseña si el campo no está vacío
        const dataToUpdate = { ...formData };
        if (!dataToUpdate.contrasena) {
          delete dataToUpdate.contrasena;
        }
        await updateUser(user.id, dataToUpdate);
        toast.success('Usuario actualizado exitosamente');
      } else {
        await createUser(formData);
        toast.success('Usuario creado exitosamente');
      }
      onSave();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al guardar el usuario');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true" onClick={onClose}>
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-[32px] text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl w-full border border-slate-100">
          <div className="bg-white px-8 pt-8 pb-4 sm:p-10">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {user ? 'Editar Usuario' : 'Nuevo Usuario'}
                </h3>
                <p className="text-slate-500 font-medium mt-1">
                  Complete los datos del usuario para el sistema
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-2xl p-2.5 transition-all"
              >
                <MdClose className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Nombre de Usuario *</label>
                  <div className="relative">
                    <MdPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      name="nombre_usuario"
                      required
                      value={formData.nombre_usuario}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                      placeholder="ej. jperez"
                    />
                  </div>
                </div>

                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Correo Electrónico *</label>
                  <div className="relative">
                    <MdEmail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="email"
                      name="correo"
                      required
                      value={formData.correo}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                </div>

                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">
                    {user ? 'Nueva Contraseña' : 'Contraseña *'}
                  </label>
                  <div className="relative">
                    <MdLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="password"
                      name="contrasena"
                      required={!user}
                      value={formData.contrasena}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                      placeholder={user ? "Dejar en blanco" : "Mínimo 6 caracteres"}
                      minLength={6}
                    />
                  </div>
                </div>
                
                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Rol *</label>
                  <div className="relative">
                    <MdAdminPanelSettings className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <select
                      name="rol"
                      required
                      value={formData.rol}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm appearance-none"
                    >
                      <option value="operador">Operador</option>
                      <option value="administrador">Administrador</option>
                      <option value="consultor">Consultor</option>
                    </select>
                  </div>
                </div>

                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Nombres</label>
                  <div className="relative">
                    <MdBadge className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                    />
                  </div>
                </div>

                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Apellidos</label>
                  <div className="relative">
                    <MdBadge className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      name="apellido"
                      value={formData.apellido}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Teléfono</label>
                  <div className="relative">
                    <MdPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                    />
                  </div>
                </div>

              </div>

              <div className="pt-8 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all active:scale-95"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                >
                  {loading ? (
                    <BiLoaderAlt className="animate-spin text-xl" />
                  ) : (
                    user ? 'Guardar Cambios' : 'Crear Usuario'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserFormModal;
