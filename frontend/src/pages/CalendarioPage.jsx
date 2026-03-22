import React, { useState, useEffect } from 'react';
import { 
    format, 
    addMonths, 
    subMonths, 
    startOfMonth, 
    endOfMonth, 
    startOfWeek, 
    endOfWeek, 
    isSameMonth, 
    isSameDay, 
    addDays, 
    eachDayOfInterval,
    isToday
} from 'date-fns';
import { es } from 'date-fns/locale';
import { 
    ChevronLeft, 
    ChevronRight, 
    Calendar as CalendarIcon, 
    Plus, 
    Filter, 
    Info, 
    Clock, 
    CheckCircle2, 
    AlertCircle,
    X
} from 'lucide-react';
import calendarService from '../services/calendarService';
import { toast } from 'react-hot-toast';

const EVENT_TYPES = {
    monta: { label: 'Montas', color: 'bg-blue-500', icon: '⚤' },
    parto_programado: { label: 'Partos Probables', color: 'bg-amber-500', icon: '⏳' },
    parto_real: { label: 'Partos Reales', color: 'bg-emerald-500', icon: '🐷' },
    sanidad: { label: 'Sanidad/Vacunas', color: 'bg-violet-500', icon: '💉' },
    sanidad_programada: { label: 'Sanidad Prog.', color: 'bg-violet-400', icon: '📅' },
    personalizado: { label: 'Personalizados', color: 'bg-gray-500', icon: '📌' }
};

const CalendarioPage = () => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showFormModal, setShowFormModal] = useState(false);
    const [formData, setFormData] = useState({
        titulo: '',
        tipo_evento: 'personalizado',
        fecha_evento: format(new Date(), 'yyyy-MM-dd'),
        hora_evento: '',
        prioridad: 'media',
        descripcion: ''
    });
    const [filters, setFilters] = useState({
        monta: true,
        parto_programado: true,
        parto_real: true,
        sanidad: true,
        sanidad_programada: true,
        personalizado: true
    });

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const data = await calendarService.getEvents();
            setEvents(data);
        } catch (error) {
            console.error('Error fetching events:', error);
            toast.error('No se pudieron cargar los eventos');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveEvent = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            await calendarService.createEvent(formData);
            toast.success('Evento programado con éxito');
            setShowFormModal(false);
            setFormData({
                titulo: '',
                tipo_evento: 'personalizado',
                fecha_evento: format(new Date(), 'yyyy-MM-dd'),
                hora_evento: '',
                prioridad: 'media',
                descripcion: ''
            });
            fetchEvents();
        } catch (error) {
            console.error('Error saving event:', error);
            toast.error('Error al programar el evento');
        } finally {
            setLoading(false);
        }
    };

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const previousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const renderHeader = () => {
        return (
            <div className="flex flex-col md:flex-row md:items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
                <div className="flex items-center gap-4 mb-4 md:mb-0">
                    <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                        <CalendarIcon size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Calendario de Actividades</h1>
                        <p className="text-sm text-gray-500 font-medium capitalize">
                            {format(currentMonth, 'MMMM yyyy', { locale: es })}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button 
                        onClick={previousMonth}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                    >
                        <ChevronLeft size={20} className="text-gray-600" />
                    </button>
                    <button 
                        onClick={() => setCurrentMonth(new Date())}
                        className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Hoy
                    </button>
                    <button 
                        onClick={nextMonth}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                    >
                        <ChevronRight size={20} className="text-gray-600" />
                    </button>
                    <button 
                        onClick={() => setShowFormModal(true)}
                        className="ml-2 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-semibold shadow-sm shadow-blue-200"
                    >
                        <Plus size={18} />
                        <span>Nuevo Evento</span>
                    </button>
                </div>
            </div>
        );
    };

    const renderFilters = () => {
        return (
            <div className="flex flex-wrap gap-2 px-6 py-3 bg-gray-50 border-b border-gray-100">
                <div className="flex items-center gap-2 mr-4 text-gray-400">
                    <Filter size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Filtrar:</span>
                </div>
                {Object.entries(EVENT_TYPES).map(([key, { label, color }]) => (
                    <button
                        key={key}
                        onClick={() => setFilters(prev => ({ ...prev, [key]: !prev[key] }))}
                        className={`
                            flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all
                            ${filters[key] 
                                ? `${color} text-white border-transparent shadow-sm translate-y-[-1px]` 
                                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}
                        `}
                    >
                        <span className={`w-2 h-2 rounded-full ${filters[key] ? 'bg-white' : color}`}></span>
                        {label}
                    </button>
                ))}
            </div>
        );
    };

    const renderDays = () => {
        const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        return (
            <div className="grid grid-cols-7 bg-white border-b border-gray-100">
                {days.map((day, idx) => (
                    <div key={idx} className="py-3 text-center text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
                        {day}
                    </div>
                ))}
            </div>
        );
    };

    const renderCells = () => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const calendarDays = eachDayOfInterval({
            start: startDate,
            end: endDate
        });

        const rows = [];
        let days = [];

        calendarDays.forEach((day, i) => {
            const formattedDate = format(day, 'yyyy-MM-dd');
            const dayEvents = events.filter(event => 
                event.start === formattedDate && filters[event.type]
            );

            days.push(
                <div
                    key={day.toString()}
                    onClick={() => {
                        setFormData({
                            ...formData,
                            fecha_evento: formattedDate
                        });
                        setShowFormModal(true);
                    }}
                    className={`
                        min-h-[120px] p-2 border-r border-b border-gray-100 bg-white transition-all
                        ${!isSameMonth(day, monthStart) ? 'bg-gray-50 text-gray-300' : 'text-gray-700'}
                        ${isToday(day) ? 'ring-2 ring-blue-500 ring-inset z-10' : ''}
                        hover:bg-blue-50 hover:bg-opacity-30 cursor-pointer
                    `}
                >
                    <div className="flex justify-between items-center mb-1">
                        <span className={`
                            text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full
                            ${isToday(day) ? 'bg-blue-600 text-white' : ''}
                        `}>
                            {format(day, 'd')}
                        </span>
                    </div>
                    <div className="space-y-1">
                        {dayEvents.slice(0, 4).map(event => (
                            <div
                                key={event.id}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedEvent(event);
                                    setShowModal(true);
                                }}
                                className={`
                                    px-2 py-1 text-[10px] font-bold rounded-md truncate cursor-pointer transition-all hover:brightness-95
                                    ${EVENT_TYPES[event.type]?.color || 'bg-gray-500'} text-white shadow-sm border border-black border-opacity-5
                                `}
                                title={event.title}
                            >
                                <span className="mr-1">{EVENT_TYPES[event.type]?.icon}</span>
                                {event.title}
                            </div>
                        ))}
                        {dayEvents.length > 4 && (
                            <div className="text-[10px] font-bold text-blue-600 px-2 mt-1">
                                + {dayEvents.length - 4} más
                            </div>
                        )}
                    </div>
                </div>
            );

            if ((i + 1) % 7 === 0) {
                rows.push(
                    <div className="grid grid-cols-7" key={day.toString()}>
                        {days}
                    </div>
                );
                days = [];
            }
        });

        return <div className="calendar-body shadow-sm">{rows}</div>;
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
            {loading && (
                <div className="absolute inset-0 bg-white bg-opacity-70 z-50 flex items-center justify-center">
                    <div className="flex flex-col items-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                        <p className="text-gray-500 font-medium">Actualizando calendario...</p>
                    </div>
                </div>
            )}
            
            {renderHeader()}
            {renderFilters()}
            {renderDays()}
            {renderCells()}

            {/* Event Form Modal */}
            {showFormModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowFormModal(false)}>
                    <div 
                        className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-200"
                        onClick={e => e.stopPropagation()}
                    >
                        <header className="p-6 bg-blue-600 text-white relative">
                            <button 
                                onClick={() => setShowFormModal(false)}
                                className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 rounded-full transition-colors text-white"
                            >
                                <X size={18} />
                            </button>
                            <h3 className="text-xl font-bold">Programar Nuevo Evento</h3>
                            <p className="text-blue-100 text-xs mt-1">Añade una actividad personalizada al calendario</p>
                        </header>
                        <form onSubmit={handleSaveEvent} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Título del Evento</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                    placeholder="Ej. Limpieza de corrales"
                                    value={formData.titulo}
                                    onChange={e => setFormData({...formData, titulo: e.target.value})}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Fecha</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                        value={formData.fecha_evento}
                                        onChange={e => setFormData({...formData, fecha_evento: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hora (Opcional)</label>
                                    <input
                                        type="time"
                                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                        value={formData.hora_evento}
                                        onChange={e => setFormData({...formData, hora_evento: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Prioridad</label>
                                <select
                                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                    value={formData.prioridad}
                                    onChange={e => setFormData({...formData, prioridad: e.target.value})}
                                >
                                    <option value="baja">Baja</option>
                                    <option value="media">Media</option>
                                    <option value="alta">Alta</option>
                                    <option value="urgente">Urgente</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Descripción</label>
                                <textarea
                                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none h-24 resize-none"
                                    placeholder="Detalles adicionales..."
                                    value={formData.descripcion}
                                    onChange={e => setFormData({...formData, descripcion: e.target.value})}
                                ></textarea>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowFormModal(false)}
                                    className="flex-1 py-3 text-sm font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-lg shadow-blue-200"
                                >
                                    Guardar Evento
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Event Details Modal */}
            {showModal && selectedEvent && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all">
                    <div 
                        className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-200"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className={`p-6 bg-gradient-to-r ${EVENT_TYPES[selectedEvent.type]?.color.replace('bg-', 'from-').replace('500', '600')} to-indigo-700 text-white relative`}>
                            <button 
                                onClick={() => setShowModal(false)}
                                className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 rounded-full transition-colors text-white"
                            >
                                <X size={18} />
                            </button>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="text-2xl">{EVENT_TYPES[selectedEvent.type]?.icon}</span>
                                <span className="bg-white/20 px-3 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-widest backdrop-blur-md">
                                    {EVENT_TYPES[selectedEvent.type]?.label}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold leading-tight pr-8">{selectedEvent.title}</h3>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6">
                            <div className="space-y-5">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                        <CalendarIcon size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Fecha del Evento</p>
                                        <p className="text-gray-700 font-semibold italic">
                                            {format(new Date(selectedEvent.start + 'T12:00:00'), "EEEE d 'de' MMMM, yyyy", { locale: es })}
                                        </p>
                                    </div>
                                </div>

                                {selectedEvent.data?.arete && (
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                                            <Info size={20} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Animal Relacionado</p>
                                            <p className="text-gray-700 font-semibold">
                                                Cerda: <span className="text-emerald-700">#{selectedEvent.data.arete}</span>
                                                {selectedEvent.data.nombre && ` - ${selectedEvent.data.nombre}`}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {selectedEvent.data?.medicamento && (
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-violet-50 rounded-lg text-violet-600">
                                            <CheckCircle2 size={20} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Tratamiento</p>
                                            <p className="text-gray-700 font-semibold">{selectedEvent.data.medicamento}</p>
                                            <p className="text-xs text-gray-500 mt-1 italic">Vía: {selectedEvent.data.via_administracion || 'No especificada'}</p>
                                        </div>
                                    </div>
                                )}

                                {selectedEvent.data?.descripcion && (
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-gray-50 rounded-lg text-gray-600">
                                            <Clock size={20} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Notas / Detalles</p>
                                            <p className="text-gray-600 text-sm leading-relaxed">{selectedEvent.data.descripcion}</p>
                                        </div>
                                    </div>
                                )}

                                {selectedEvent.data?.prioridad && (
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-red-50 rounded-lg text-red-600">
                                            <AlertCircle size={20} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Prioridad</p>
                                            <span className={`
                                                inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase
                                                ${selectedEvent.data.prioridad === 'alta' || selectedEvent.data.prioridad === 'urgente' 
                                                    ? 'bg-red-100 text-red-700' 
                                                    : 'bg-blue-100 text-blue-700'}
                                            `}>
                                                {selectedEvent.data.prioridad}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="mt-8 pt-6 border-t border-gray-100 flex gap-3">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 text-sm font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all"
                                >
                                    Cerrerar
                                </button>
                                {selectedEvent.type === 'personalizado' && (
                                    <button
                                        onClick={() => {
                                            if(window.confirm('¿Desea eliminar este evento personalizado?')) {
                                                calendarService.deleteEvent(selectedEvent.data.id).then(() => {
                                                    toast.success('Evento eliminado');
                                                    fetchEvents();
                                                    setShowModal(false);
                                                });
                                            }
                                        }}
                                        className="px-4 py-3 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all"
                                    >
                                        Eliminar
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CalendarioPage;
