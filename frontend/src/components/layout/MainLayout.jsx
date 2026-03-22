import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  MdDashboard,
  MdFemale,
  MdMale,
  MdChildCare,
  MdMedicalServices,
  MdHealthAndSafety,
  MdInventory,
  MdLogout,
  MdGroup,
  MdMenuOpen,
  MdNotifications,
  MdPerson,
  MdContentPaste,
  MdRestaurant,
  MdCalendarMonth,
  MdKitchen,
  MdContentCut,
  MdBarChart
} from 'react-icons/md';
import { MdBusiness } from 'react-icons/md';

const SidebarItem = ({ icon, label, href, isCollapsed }) => {
  const location = useLocation();
  const isActive = location.pathname === href;

  return (
    <Link to={href} className={`flex items-center px-4 py-3 mx-2 rounded-2xl text-sm font-medium transition-all group ${isActive ? 'bg-indigo-50/50 text-indigo-600' : 'text-slate-400 hover:bg-slate-50/50 hover:text-slate-600'
      }`}>
      <span className={`text-xl transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-300 group-hover:text-slate-400'}`}>{icon}</span>
      {!isCollapsed && <span className="ml-3 truncate tracking-tight">{label}</span>}
      {isActive && !isCollapsed && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600 shadow-lg shadow-indigo-100" />}
    </Link>
  );
};

const MainLayout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  const [notifications, setNotifications] = React.useState([]);
  const [showNotifications, setShowNotifications] = React.useState(false);
  const dropdownRef = React.useRef(null);

  React.useEffect(() => {
    fetchNotifications();

    // Close dropdown on click outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      // Usar endpoint de eventos de calendario
      const { data } = await api.get('/calendar/events');

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Filtrar eventos de hoy hacia el futuro y ordenar por fecha
      const upcoming = data
        .filter(e => new Date(e.start) >= today)
        .sort((a, b) => new Date(a.start) - new Date(b.start));

      setNotifications(upcoming.slice(0, 5)); // Mostrar 5 más próximos
    } catch (error) {
      console.error('Error cargando notificaciones:', error);
    }
  };

  const handleNotificationClick = (event) => {
    setShowNotifications(false);
    // Redirección con base en tipo
    if (event.type === 'monta' || event.type === 'parto_programado') {
      navigate('/cerdas');
    } else if (event.type === 'parto_real') {
      navigate('/cerdas/madres'); // o donde se liste
    } else if (event.type === 'sanidad' || event.type === 'sanidad_programada') {
      navigate('/sanidad');
    } else {
      navigate('/calendario');
    }
  };

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white font-sans text-slate-900">
      {/* Sidebar Desktop */}
      <aside className={`flex flex-col bg-white border-r border-slate-100 h-full transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
        <div className="p-8 flex items-center gap-3">
          <div className="bg-white p-2 rounded-2xl text-indigo-500 border border-slate-50 shadow-sm flex items-center justify-center shrink-0">
            <MdDashboard className="w-5 h-5" />
          </div>
          {!isCollapsed && <span className="font-extrabold text-2xl text-slate-800 tracking-tighter truncate" style={{ fontFamily: 'Urbanist' }}>{user.nombre_sistema || 'SWGP'}</span>}
        </div>

        <nav className="flex-1 mt-2 space-y-0.5 overflow-y-auto overflow-x-hidden scrollbar-hide">
          <SidebarItem icon={<MdDashboard size={22} />} label="Dashboard" href="/" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdCalendarMonth size={22} />} label="Calendario" href="/calendario" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdContentPaste size={22} />} label="Razas" href="/razas" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdFemale size={22} />} label="Cerdas" href="/cerdas" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdMale size={22} />} label="Padrillos" href="/padrillos" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdFemale size={22} />} label="Adm. Madres" href="/cerdas/madres" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdChildCare size={22} />} label="Cochinitos" href="/cochinitos" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdHealthAndSafety size={22} />} label="Sanidad" href="/sanidad" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdMedicalServices size={22} />} label="Medicamentos" href="/medicamentos" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdRestaurant size={22} />} label="Tipos de Alimento" href="/alimentos" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdRestaurant size={22} />} label="Alimentación" href="/alimentacion" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdInventory size={22} />} label="Almacén de Alimento" href="/almacen" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdGroup size={22} />} label="Dueños" href="/duenos" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdGroup size={22} />} label="Usuarios" href="/usuarios" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdKitchen size={22} />} label="Matadero" href="/matadero" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdContentCut size={22} />} label="Pela (Faenado)" href="/matadero/pela" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdBusiness size={22} />} label="Proveedores" href="/proveedores" isCollapsed={isCollapsed} />
          <SidebarItem icon={<MdBarChart size={22} />} label="Reportes / KPIs" href="/reportes" isCollapsed={isCollapsed} />
        </nav>

        <div className="p-4 border-t border-slate-50 space-y-2">
          <div className={`flex items-center gap-3 p-2 rounded-xl ${isCollapsed ? 'justify-center' : 'bg-slate-50'}`}>
            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold shrink-0 overflow-hidden">
              {user.foto_perfil ? (
                <img src={`http://localhost:4000${user.foto_perfil}`} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                user.nombre?.charAt(0) || 'U'
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1 overflow-hidden">
                <p className="text-[11px] font-bold truncate text-slate-800">{user.nombre} {user.apellido}</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{user.rol}</p>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:text-slate-600 transition-colors text-xs font-bold ring-0 outline-none"
          >
            <MdMenuOpen className={`text-xl transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
            {!isCollapsed && <span>Contraer Menú</span>}
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:text-red-500 transition-colors text-xs font-bold ring-0 outline-none"
          >
            <MdLogout className="text-xl" />
            {!isCollapsed && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-[#FAFBFF] h-full flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-20 shrink-0 bg-white/80 backdrop-blur-md border-b border-slate-50 px-10 flex items-center justify-between z-40 transition-all">
          <div className="flex items-center gap-4 text-slate-300">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em]">{user.nombre_sistema || 'Software de Gestión Porcina'}</span>
          </div>
          <div className="flex items-center gap-8">
            <div className="relative" ref={dropdownRef}>
              <div
                className={`cursor-pointer transition-colors p-2 rounded-full ${showNotifications ? 'bg-indigo-50 text-indigo-600' : 'text-slate-300 hover:bg-slate-50 hover:text-indigo-400'}`}
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <MdNotifications size={24} />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                    {notifications.length}
                  </span>
                )}
              </div>

              {/* Dropdown Notificaciones */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 text-sm">Próximos Eventos</h3>
                    <Link to="/calendario" onClick={() => setShowNotifications(false)} className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider hover:text-indigo-700">Ver Calendario</Link>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? (
                      <div className="flex flex-col">
                        {notifications.map(evento => (
                          <div
                            key={evento.id}
                            onClick={() => handleNotificationClick(evento)}
                            className="p-4 border-b border-slate-50 hover:bg-slate-50/80 cursor-pointer transition-colors flex gap-3 items-start group"
                          >
                            <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: evento.color }}></div>
                            <div>
                              <p className="font-bold text-slate-700 text-sm group-hover:text-indigo-600 transition-colors">{evento.title}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-slate-400 font-medium">{formatDate(evento.start)}</span>
                                <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">{evento.type.replace('_', ' ')}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-slate-400">
                        <MdCalendarMonth className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm font-medium">No hay eventos próximos hoy.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <Link to="/perfil" className="flex items-center gap-3 cursor-pointer group">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-600 leading-none group-hover:text-indigo-600 transition-colors uppercase">{user.nombre_usuario || user.nombre}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1.5">{user.rol}</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center overflow-hidden shrink-0 group-hover:border-indigo-300 transition-all shadow-sm">
                {user.foto_perfil ? (
                  <img src={`http://localhost:4000${user.foto_perfil}`} alt="Perfil" className="w-full h-full object-cover" />
                ) : (
                  <MdPerson size={22} className="text-indigo-300 group-hover:text-indigo-500 transition-colors" />
                )}
              </div>
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide relative">
          {children}
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
