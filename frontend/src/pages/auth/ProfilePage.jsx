import React, { useState, useEffect } from 'react';
import { getProfile, updateProfile, uploadProfilePhoto, getNotes, createNote, updateNote, deleteNote } from '../../services/profileService';
import toast from 'react-hot-toast';
import { MdPerson, MdSettings, MdNoteAlt, MdCameraAlt, MdAdd, MdEdit, MdDelete, MdClose, MdCheck } from 'react-icons/md';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('perfil'); // perfil, preferencias, notas
  const [profile, setProfile] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Formularios
  const [profileForm, setProfileForm] = useState({ nombre: '', apellido: '', telefono: '', contrasena: '', confirmContrasena: '' });
  const [prefsForm, setPrefsForm] = useState({ tema: 'claro', nombre_sistema: 'SWGP' });
  const [isPhotoUploading, setIsPhotoUploading] = useState(false);

  // UI Notas
  const [editingNote, setEditingNote] = useState(null);
  const [noteForm, setNoteForm] = useState({ titulo: '', contenido: '', color_tarjeta: 'bg-white' });
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);

  const colors = [
    { value: 'bg-white', label: 'Blanco' },
    { value: 'bg-amber-50', label: 'Crema' },
    { value: 'bg-blue-50', label: 'Cielo' },
    { value: 'bg-emerald-50', label: 'Menta' },
    { value: 'bg-rose-50', label: 'Rosa' },
    { value: 'bg-indigo-50', label: 'Lavanda' }
  ];

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const data = await getProfile();
      setProfile(data);
      setProfileForm(prev => ({ ...prev, nombre: data.nombre || '', apellido: data.apellido || '', telefono: data.telefono || '' }));
      setPrefsForm({ tema: data.tema || 'claro', nombre_sistema: data.nombre_sistema || 'SWGP' });

      const notesData = await getNotes();
      setNotes(notesData);

      const lsUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...lsUser, ...data }));
    } catch (error) {
      toast.error('Error al cargar datos del perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (profileForm.contrasena && profileForm.contrasena !== profileForm.confirmContrasena) {
      return toast.error('Las contraseñas no coinciden');
    }

    try {
      const dataToSave = {
        nombre: profileForm.nombre,
        apellido: profileForm.apellido,
        telefono: profileForm.telefono,
        tema: prefsForm.tema,
        nombre_sistema: prefsForm.nombre_sistema,
      };
      if (profileForm.contrasena) {
        dataToSave.contrasena = profileForm.contrasena;
      }
      
      const res = await updateProfile(dataToSave);
      toast.success('Perfil actualizado correctamente');
      setProfile(prev => ({ ...prev, ...res.user }));
      setProfileForm(prev => ({ ...prev, contrasena: '', confirmContrasena: '' }));
      fetchProfileData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al actualizar perfil');
    }
  };

  const handlePrefsSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSave = {
        nombre: profile?.nombre,
        apellido: profile?.apellido,
        telefono: profile?.telefono,
        tema: prefsForm.tema,
        nombre_sistema: prefsForm.nombre_sistema,
      };
      await updateProfile(dataToSave);
      toast.success('Preferencias guardadas exitosamente');
      fetchProfileData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al guardar preferencias');
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      return toast.error('La imagen no debe superar los 5MB');
    }

    const formData = new FormData();
    formData.append('foto', file);

    try {
      setIsPhotoUploading(true);
      await uploadProfilePhoto(formData);
      toast.success('Foto de perfil actualizada');
      fetchProfileData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al subir foto');
    } finally {
      setIsPhotoUploading(false);
    }
  };

  const handleOpenNoteModal = (note = null) => {
    if (note) {
      setEditingNote(note);
      setNoteForm({ titulo: note.titulo, contenido: note.contenido, color_tarjeta: note.color_tarjeta });
    } else {
      setEditingNote(null);
      setNoteForm({ titulo: '', contenido: '', color_tarjeta: 'bg-white' });
    }
    setIsNoteModalOpen(true);
  };

  const handleCloseNoteModal = () => {
    setIsNoteModalOpen(false);
    setEditingNote(null);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    try {
      if (editingNote) {
        await updateNote(editingNote.id, noteForm);
        toast.success('Nota editada');
      } else {
        await createNote(noteForm);
        toast.success('Nota guardada');
      }
      handleCloseNoteModal();
      const notesData = await getNotes();
      setNotes(notesData);
    } catch (error) {
       toast.error(error.response?.data?.error || 'Error al guardar nota');
    }
  };

  const handleDeleteNote = async (id) => {
    if(!window.confirm('¿Estás seguro de eliminar esta nota?')) return;
    try {
      await deleteNote(id);
      toast.success('Nota eliminada');
      const notesData = await getNotes();
      setNotes(notesData);
    } catch (error) {
      toast.error('Error al eliminar nota');
    }
  };

  if (loading) {
     return (
       <div className="h-[80vh] flex flex-col items-center justify-center">
         <div className="relative">
           <div className="h-16 w-16 border-4 border-slate-100 rounded-full animate-pulse"></div>
           <div className="absolute inset-0 h-16 w-16 border-t-4 border-indigo-600 rounded-full animate-spin"></div>
         </div>
         <p className="mt-4 text-slate-400 font-bold tracking-widest uppercase text-[10px]">Cargando tu espacio...</p>
       </div>
     );
  }

  const userAvatarUrl = profile?.foto_perfil ? `http://localhost:4000${profile.foto_perfil}` : null;

  return (
    <div className="min-h-screen bg-[#F1F5F9] pb-20">
      {/* Premium Hero Header */}
      <div className="bg-indigo-900 h-64 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
           <div className="absolute -left-20 -top-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
           <div className="absolute right-0 bottom-0 w-80 h-80 bg-indigo-500 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-6xl mx-auto px-6 h-full flex items-end pb-12 relative z-10">
           <div className="flex flex-col md:flex-row items-center gap-8 w-full">
              <div className="relative group">
                <div className="w-40 h-40 rounded-3xl overflow-hidden border-4 border-white shadow-2xl bg-slate-800 flex items-center justify-center transition-transform hover:scale-105 duration-500">
                  {userAvatarUrl ? (
                    <img src={userAvatarUrl} alt="Perfil" className="w-full h-full object-cover" />
                  ) : (
                     <MdPerson className="w-20 h-20 text-slate-600" />
                  )}
                </div>
                <label className="absolute -bottom-2 -right-2 w-12 h-12 bg-white text-indigo-600 rounded-2xl flex items-center justify-center cursor-pointer shadow-xl hover:bg-slate-50 transition-all hover:rotate-12">
                  <MdCameraAlt className="w-6 h-6" />
                  <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} disabled={isPhotoUploading} />
                </label>
                {isPhotoUploading && (
                   <div className="absolute inset-0 bg-indigo-900/40 rounded-3xl flex items-center justify-center backdrop-blur-sm">
                     <div className="animate-spin w-8 h-8 border-t-2 border-white rounded-full"></div>
                   </div>
                )}
              </div>
              
              <div className="text-center md:text-left">
                <h1 className="text-4xl font-black text-white tracking-tight">{profile?.nombre} {profile?.apellido}</h1>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-2">
                   <div className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-lg text-indigo-100 text-xs font-bold uppercase tracking-wider border border-white/10">@{profile?.nombre_usuario}</div>
                   <div className="px-3 py-1 bg-emerald-400 text-emerald-900 rounded-lg text-xs font-black uppercase tracking-wider">{profile?.rol}</div>
                   <div className="text-indigo-200 text-sm font-medium ml-1">{profile?.correo}</div>
                </div>
              </div>
              
              <div className="hidden lg:flex flex-1 justify-end gap-3">
                 <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center min-w-[120px]">
                    <p className="text-2xl font-black text-white">{notes.length}</p>
                    <p className="text-[10px] font-bold text-indigo-300 uppercase">Notas Guardadas</p>
                 </div>
                 <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center min-w-[120px]">
                    <p className="text-2xl font-black text-white">100%</p>
                    <p className="text-[10px] font-bold text-indigo-300 uppercase">Perfil Completo</p>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-8 relative z-20">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Vertical Menu */}
          <div className="w-full lg:w-72 shrink-0">
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-4 border border-slate-100 sticky top-8">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 pl-4">Menú de Usuario</p>
              <div className="space-y-2">
                <button
                  onClick={() => setActiveTab('perfil')}
                  className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all font-bold text-sm ${activeTab === 'perfil' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  <MdPerson className="w-5 h-5" /> Información Personal
                </button>
                <button
                  onClick={() => setActiveTab('preferencias')}
                  className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all font-bold text-sm ${activeTab === 'preferencias' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  <MdSettings className="w-5 h-5" /> Configuración
                </button>
                <button
                  onClick={() => setActiveTab('notas')}
                  className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all font-bold text-sm ${activeTab === 'notas' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  <MdNoteAlt className="w-5 h-5" /> Pizarra de Notas
                </button>
              </div>
              
              <div className="mt-8 pt-8 border-t border-slate-50">
                 <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                       Sincronizado con: <br/><span className="text-slate-800">{prefsForm.nombre_sistema}</span>
                    </p>
                 </div>
              </div>
            </div>
          </div>

          {/* Content Pane */}
          <div className="flex-1 min-w-0">
            
            {/* INFORMATION TAB */}
            {activeTab === 'perfil' && (
              <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 p-8 md:p-12 border border-slate-100 animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="mb-10">
                   <h2 className="text-2xl font-black text-slate-800">Detalles de Identidad</h2>
                   <p className="text-slate-400 font-medium text-sm mt-1">Actualiza tu información de contacto y credenciales de acceso.</p>
                </div>
                
                <form onSubmit={handleProfileSubmit} className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Nombres del Usuario</label>
                      <input type="text" value={profileForm.nombre} onChange={e => setProfileForm(p => ({...p, nombre: e.target.value}))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all font-semibold text-slate-700" placeholder="Ej. Juan Carlos" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Apellidos Completos</label>
                      <input type="text" value={profileForm.apellido} onChange={e => setProfileForm(p => ({...p, apellido: e.target.value}))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all font-semibold text-slate-700" placeholder="Ej. Pérez Gómez" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Número de Contacto</label>
                      <input type="text" value={profileForm.telefono} onChange={e => setProfileForm(p => ({...p, telefono: e.target.value}))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all font-semibold text-slate-700" placeholder="+51 900 000 000" />
                    </div>
                  </div>

                  <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100 space-y-8">
                    <div className="flex items-center gap-3">
                       <div className="size-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-200 shadow-sm"><MdSettings /></div>
                       <h3 className="text-lg font-bold text-slate-800">Cambiar Contraseña</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nuevo Password</label>
                        <input type="password" value={profileForm.contrasena} onChange={e => setProfileForm(p => ({...p, contrasena: e.target.value}))} className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all" placeholder="••••••••" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Repetir Password</label>
                        <input type="password" value={profileForm.confirmContrasena} onChange={e => setProfileForm(p => ({...p, confirmContrasena: e.target.value}))} className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all" placeholder="••••••••" />
                      </div>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 flex items-center gap-2 italic">
                       * Dejar ambos campos vacíos si no deseas actualizar la clave actual.
                    </p>
                  </div>

                  <div className="flex justify-end pt-4">
                     <button type="submit" className="px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 uppercase text-xs tracking-[0.2em]">
                       Guardar Perfil
                     </button>
                  </div>
                </form>
              </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'preferencias' && (
              <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 p-8 md:p-12 border border-slate-100 animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="mb-10">
                   <h2 className="text-2xl font-black text-slate-800">Personalización Digital</h2>
                   <p className="text-slate-400 font-medium text-sm mt-1">Adapta la interfaz visual a tu flujo de trabajo diario.</p>
                </div>
                
                <form onSubmit={handlePrefsSubmit} className="space-y-12">
                  <div className="p-8 bg-slate-900 rounded-[2rem] text-white overflow-hidden relative group">
                    <div className="relative z-10">
                      <label className="text-xs font-black text-indigo-400 uppercase tracking-[0.3em] mb-4 block">Nombre del Ecosistema</label>
                      <input type="text" maxLength={30} value={prefsForm.nombre_sistema} onChange={e => setPrefsForm(p => ({...p, nombre_sistema: e.target.value}))} required className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-2xl font-black outline-none focus:bg-white/10 focus:border-indigo-400 transition-all" placeholder="SWGP Porcino" />
                      <p className="text-[10px] text-slate-500 mt-4 font-bold tracking-widest uppercase italic">Este nombre aparecerá en la barra lateral global.</p>
                    </div>
                    <div className="absolute -right-10 -bottom-10 opacity-5 group-hover:scale-110 transition-transform duration-700">
                       <MdSettings size={280} />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                       <div className="h-4 w-1 bg-indigo-600 rounded-full"></div> Experiencia Visual
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <label className={`cursor-pointer border-4 rounded-[2rem] p-8 flex flex-col items-center gap-4 transition-all ${prefsForm.tema === 'claro' ? 'border-indigo-600 bg-indigo-50/50 scale-[1.02] shadow-lg shadow-indigo-50' : 'border-slate-100 hover:border-slate-200'}`}>
                         <input type="radio" value="claro" checked={prefsForm.tema === 'claro'} onChange={(e) => setPrefsForm(p => ({...p, tema: e.target.value}))} className="hidden" />
                         <div className="w-full h-24 bg-white border border-slate-200 rounded-2xl shadow-sm relative overflow-hidden">
                            <div className="absolute top-4 left-4 flex gap-2"><div className="w-3 h-3 rounded-full bg-slate-200"></div><div className="w-12 h-3 rounded-full bg-slate-100"></div></div>
                            <div className="absolute bottom-4 left-4 w-20 h-2 bg-indigo-100 rounded-full"></div>
                         </div>
                         <div className="flex flex-col items-center text-center">
                            <span className="font-black text-slate-800 uppercase text-xs tracking-widest">Modo Claro</span>
                            <span className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-tighter italic">Luz de día suave</span>
                         </div>
                      </label>

                      <label className={`cursor-pointer border-4 rounded-[2rem] p-8 flex flex-col items-center gap-4 transition-all opacity-60 grayscale hover:grayscale-0 grayscale-transition ${prefsForm.tema === 'oscuro' ? 'border-amber-400 bg-slate-900 border-opacity-100' : 'border-slate-100'}`}>
                         <div className="w-full h-24 bg-slate-800 border border-slate-700 rounded-2xl shadow-inner relative overflow-hidden">
                            <div className="absolute top-4 left-4 flex gap-2"><div className="w-3 h-3 rounded-full bg-slate-700"></div><div className="w-12 h-3 rounded-full bg-slate-900"></div></div>
                            <div className="absolute bottom-4 left-4 w-20 h-2 bg-slate-900 rounded-full"></div>
                         </div>
                         <div className="flex flex-col items-center text-center">
                            <span className="font-black text-slate-500 uppercase text-xs tracking-widest">Modo Sombrío</span>
                            <span className="text-[10px] text-slate-500 font-bold mt-1 uppercase tracking-tighter italic">Próxima Edición</span>
                         </div>
                      </label>
                    </div>
                  </div>

                  <div className="pt-8 flex justify-end">
                     <button type="submit" className="px-10 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200 active:scale-95 uppercase text-xs tracking-[0.2em]">
                       Guardar Preferencias
                     </button>
                  </div>
                </form>
              </div>
            )}

            {/* NOTES TAB */}
            {activeTab === 'notas' && (
               <div className="animate-in fade-in slide-in-from-right-8 duration-500 space-y-8">
                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-8 bg-white/50 backdrop-blur-md rounded-3xl border border-white/80 shadow-sm gap-4">
                   <div>
                     <h2 className="text-2xl font-black text-slate-800">Mi Pizarra</h2>
                     <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Anotaciones rápidas y recordatorios</p>
                   </div>
                   <button onClick={() => handleOpenNoteModal()} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-100 active:scale-95">
                     <MdAdd size={20} /> Crear Nota
                   </button>
                 </div>

                 {notes.length === 0 ? (
                   <div className="bg-white/50 border-4 border-white border-dashed rounded-[3rem] p-20 flex flex-col items-center justify-center text-center shadow-inner">
                      <div className="size-24 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-center mb-6"><MdNoteAlt className="w-12 h-12 text-slate-200" /></div>
                      <h3 className="text-xl font-black text-slate-700 uppercase tracking-tighter">Espacio Vacío</h3>
                      <p className="text-slate-400 mt-3 max-w-sm text-sm font-medium leading-relaxed">Organiza tus ideas sobre la gestión de la granja en un solo lugar seguro y privado.</p>
                      <button onClick={() => handleOpenNoteModal()} className="mt-8 text-indigo-600 font-black text-[10px] uppercase tracking-[0.3em] hover:tracking-[0.4em] transition-all">Empezar Ahora</button>
                   </div>
                 ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-10">
                      {notes.map(note => (
                        <div key={note.id} className={`group relative rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/40 border border-white overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl ${note.color_tarjeta}`}>
                          <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                            <button onClick={() => handleOpenNoteModal(note)} className="size-10 bg-white/60 hover:bg-white backdrop-blur-sm rounded-xl text-slate-800 flex items-center justify-center shadow-lg border border-black/5"><MdEdit size={18} /></button>
                            <button onClick={() => handleDeleteNote(note.id)} className="size-10 bg-white/60 hover:bg-rose-500 hover:text-white backdrop-blur-sm rounded-xl text-slate-800 flex items-center justify-center shadow-lg border border-black/5"><MdDelete size={18} /></button>
                          </div>
                          <div className="min-h-[140px] flex flex-col">
                            <h3 className="text-lg font-black text-slate-900 mb-4 pr-16 leading-tight">{note.titulo || 'Sin Título'}</h3>
                            <div className="text-slate-700 text-sm font-medium whitespace-pre-wrap flex-1 leading-loose">{note.contenido}</div>
                            <div className="mt-8 pt-4 border-t border-black/5 flex items-center justify-between">
                               <span className="text-[10px] font-black text-black/30 uppercase tracking-[0.1em]">{new Date(note.fecha_creacion).toLocaleDateString()}</span>
                               <div className="h-1.5 w-1.5 bg-black/10 rounded-full"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                 )}
               </div>
            )}
          </div>
        </div>
      </div>

      {/* Modern Centered Note Modal */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity" onClick={handleCloseNoteModal}></div>
          <div className={`relative w-full max-w-xl rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] transform transition-all overflow-hidden ${noteForm.color_tarjeta} border-[8px] border-white`}>
             <div className="p-10">
               <div className="flex justify-between items-center mb-8">
                 <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.3em]">{editingNote ? 'Editando Nota' : 'Redactar Nota'}</h3>
                 <button onClick={handleCloseNoteModal} className="text-slate-800 hover:scale-110 transition-transform"><MdClose size={24} /></button>
               </div>
               <form onSubmit={handleSaveNote} className="space-y-6">
                 <input 
                   type="text" placeholder="¿De qué trata esto?" 
                   className="w-full bg-transparent border-none outline-none text-2xl font-black text-slate-900 placeholder:text-black/10 px-0 focus:ring-0" 
                   value={noteForm.titulo} onChange={e => setNoteForm(p => ({...p, titulo: e.target.value}))}
                   maxLength={50}
                 />
                 <textarea
                   placeholder="Escribe tus pensamientos aquí..."
                   required
                   rows={6}
                   className="w-full bg-transparent border-none outline-none text-slate-800 font-medium placeholder:text-black/10 resize-none px-0 focus:ring-0 leading-relaxed text-lg"
                   value={noteForm.contenido} onChange={e => setNoteForm(p => ({...p, contenido: e.target.value}))}
                 ></textarea>
                 
                 <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-black/5">
                   <div className="flex gap-3">
                     {colors.map(c => (
                       <button
                         key={c.value} type="button" 
                         onClick={() => setNoteForm(p => ({...p, color_tarjeta: c.value}))}
                         className={`size-8 rounded-xl ${c.value} border-2 transition-all ${noteForm.color_tarjeta === c.value ? 'border-primary-500 border-indigo-600 scale-125 shadow-lg' : 'border-black/5 hover:scale-110 hover:shadow-md'}`}
                         title={c.label}
                       ></button>
                     ))}
                   </div>
                   <button type="submit" className="w-full sm:w-auto px-10 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200 active:scale-95 uppercase text-[10px] tracking-[0.2em]">Guardar</button>
                 </div>
               </form>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
