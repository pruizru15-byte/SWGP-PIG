import React, { useState, useEffect } from 'react';
import { MdAddCircle, MdEdit, MdCheckCircle, MdCancel, MdPerson, MdEmail, MdAdminPanelSettings, MdVisibility, MdSupervisedUserCircle } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import { getUsers, toggleUserStatus } from '../../services/usersService';
import toast from 'react-hot-toast';
import UserFormModal from './UserFormModal';
import UserDetailModal from '../../components/auth/UserDetailModal';

const UsersAdminPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      toast.error('Error al cargar la lista de usuarios');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (user = null) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const handleSave = () => {
    fetchUsers();
    handleCloseModal();
  };

  const handleToggleStatus = async (user) => {
    if (user.id === 1) {
       toast.error('No se puede cambiar el estado del administrador principal');
       return;
    }

    try {
      await toggleUserStatus(user.id);
      toast.success(`Usuario ${user.activo ? 'desactivado' : 'activado'} correctamente`);
      fetchUsers();
    } catch (error) {
       toast.error(error.response?.data?.error || 'Error al cambiar el estado del usuario');
    }
  };

  if (loading) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen flex flex-col justify-center items-center gap-4">
        <BiLoaderAlt className="w-12 h-12 text-indigo-600 animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] p-4 md:p-10 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
              <MdSupervisedUserCircle className="text-indigo-600" />
              Usuarios
            </h1>
            <p className="text-slate-500 font-medium mt-1">Gestión de usuarios y accesos al sistema</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
          >
            <MdAddCircle className="w-5 h-5" />
            Nuevo Usuario
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-premium border border-slate-100 overflow-hidden transition-all duration-300">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-8 py-5">Usuario y Contacto</th>
                  <th className="px-8 py-5">Nombre Completo</th>
                  <th className="px-8 py-5">Rol de Acceso</th>
                  <th className="px-8 py-5">Estado</th>
                  <th className="px-8 py-5">Último Acceso</th>
                  <th className="px-8 py-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-8 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <MdPerson className="text-slate-200 text-5xl" />
                        <p className="text-slate-400 font-medium">No hay usuarios registrados</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm">
                            {user.nombre_usuario.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{user.nombre_usuario}</div>
                            <div className="text-slate-400 text-xs flex items-center gap-1">
                              <MdEmail className="text-[10px]" />
                              {user.correo}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 font-semibold text-slate-600">
                        {user.nombre} {user.apellido}
                      </td>
                      <td className="px-8 py-5">
                        <span className={`inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                          user.rol === 'administrador' ? 'bg-indigo-50 text-indigo-600' : 
                          user.rol === 'consultor' ? 'bg-amber-50 text-amber-600' :
                          'bg-blue-50 text-blue-600'
                        }`}>
                          {user.rol === 'administrador' && <MdAdminPanelSettings className="mr-1 text-xs" />}
                          {user.rol}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          user.activo 
                            ? 'bg-emerald-50 text-emerald-600' 
                            : 'bg-red-50 text-red-600'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-2 ${user.activo ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`}></span>
                          {user.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-xs font-medium text-slate-500">
                        {user.ultimo_acceso ? new Date(user.ultimo_acceso).toLocaleString() : 'Sin actividad'}
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button
                             onClick={() => { setSelectedUser(user); setIsDetailOpen(true); }}
                             className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:shadow-sm rounded-xl transition-all"
                             title="Ver Perfil"
                           >
                             <MdVisibility className="w-4 h-4" />
                           </button>
                           <button
                             onClick={() => handleOpenModal(user)}
                             className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:shadow-sm rounded-xl transition-all"
                             title="Editar"
                           >
                            <MdEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(user)}
                            disabled={user.id === 1}
                            className={`p-2.5 rounded-xl transition-all ${
                              user.id === 1 ? 'opacity-30 cursor-not-allowed text-slate-300' :
                              user.activo 
                                ? 'bg-white border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-100 hover:bg-red-50' 
                                : 'bg-white border border-slate-200 text-slate-400 hover:text-emerald-500 hover:border-emerald-100 hover:bg-emerald-50'
                            }`}
                            title={user.activo ? 'Desactivar' : 'Activar'}
                          >
                            {user.activo ? <MdCancel className="w-4 h-4" /> : <MdCheckCircle className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <UserFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        user={editingUser}
      />

      <UserDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        user={selectedUser}
      />
    </div>
  );
};

export default UsersAdminPage;
