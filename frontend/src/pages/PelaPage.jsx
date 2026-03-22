import React, { useState, useEffect } from 'react';
import {
  MdSearch,
  MdKitchen,
  MdAttachMoney,
  MdTrendingUp,
  MdTrendingDown,
  MdAdd,
  MdVisibility,
  MdFilterList,
  MdCalendarToday,
  MdScale,
  MdClose,
  MdAddCircle,
  MdFileDownload,
  MdAnalytics
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import pelaService from '../services/pelaService';
import { generarPelaPdf } from '../utils/pelaPdfGenerator';
import mataderoService from '../services/mataderoService';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const PelaPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [cochinitosEngorde, setCochinitosEngorde] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedPela, setSelectedPela] = useState(null); 
  const [balanceActual, setBalanceActual] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resPelas, resCochinitos, resPendientes] = await Promise.all([
        pelaService.getPelas(),
        mataderoService.getEngordeCochinitos(),
        pelaService.getPendientes()
      ]);
      setData(resPelas);
      setCochinitosEngorde(resCochinitos);
      setPendientes(resPendientes);
    } catch (error) {
      toast.error('Error al cargar datos de Pela');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreatePela = async (initialCochinitoId = null) => {
    const allOptions = [
        ...pendientes.map(c => ({ id: c.id, label: `${c.arete || 'S/A'} (YA FAENADO) - Peso: ${c.peso_actual}kg`, class: 'text-rose-600 font-black' })),
        ...cochinitosEngorde.map(c => ({ id: c.id, label: `${c.arete || 'S/A'} - Peso: ${c.peso_actual}kg`, class: 'text-slate-700' }))
    ];

    if (allOptions.length === 0) {
      toast.error('No hay animales disponibles para procesar en Pela.');
      return;
    }

    const optionsHtml = allOptions.map(o => `<option value="${o.id}" class="${o.class}" ${initialCochinitoId == o.id ? 'selected' : ''}>${o.label}</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: `<h2 class="text-2xl font-bold text-slate-800 tracking-tight">Registrar <span class="text-indigo-600">Pela</span></h2>`,
      html: `
        <div class="space-y-4 p-2 text-left">
          <div class="relative group">
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Seleccionar Cochinito *</label>
            <select id="pela-cochinito" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all appearance-none cursor-pointer">
              <option value="">Seleccione uno...</option>
              ${optionsHtml}
            </select>
          </div>
          <div class="grid grid-cols-2 gap-4">
             <div>
                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Peso Vivo (Kg) *</label>
                <input id="pela-peso_vivo" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Ej: 100">
             </div>
             <div>
                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Peso Muerto (Carcasa)</label>
                <input id="pela-peso_carcasa" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Ej: 80">
             </div>
          </div>

          <h4 class="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mt-6 mb-3 flex items-center gap-2">
            <span class="w-2 h-2 bg-indigo-500 rounded-full"></span> Desglose de Partes (Kg)
          </h4>
          <div class="grid grid-cols-2 gap-4">
             <input id="pela-brazo1" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Brazo 1">
             <input id="pela-brazo2" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Brazo 2">
             <input id="pela-pierna1" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Pierna 1">
             <input id="pela-pierna2" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Pierna 2">
             <input id="pela-cabeza" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Cabeza">
             <input id="pela-columna" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Columna (Opc.)">
          </div>

          <div class="mt-6 pt-6 border-t border-slate-100">
             <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Precio Ref. Venta Entero (x Kg) *</label>
             <input id="pela-precio_ref" type="number" step="0.01" class="w-full px-4 py-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-sm font-bold text-indigo-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Ej: 15.00">
             <p class="text-[10px] text-slate-400 mt-2 font-medium italic">Se utiliza para comparar la rentabilidad contra la venta del animal completo.</p>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText: 'Registrar Pela',
      confirmButtonColor: '#4f46e5',
      preConfirm: () => {
        const cochinito_id = document.getElementById('pela-cochinito').value;
        const peso_vivo = document.getElementById('pela-peso_vivo').value;
        const precio_ref = document.getElementById('pela-precio_ref').value;

        if (!cochinito_id || !peso_vivo || !precio_ref) {
          Swal.showValidationMessage('Cochinito, Peso Vivo y Precio Ref. son obligatorios');
          return false;
        }

        return {
          cochinito_id,
          peso_vivo,
          peso_carcasa: document.getElementById('pela-peso_carcasa').value || 0,
          peso_brazo1: document.getElementById('pela-brazo1').value || 0,
          peso_brazo2: document.getElementById('pela-brazo2').value || 0,
          peso_pierna1: document.getElementById('pela-pierna1').value || 0,
          peso_pierna2: document.getElementById('pela-pierna2').value || 0,
          peso_cabeza: document.getElementById('pela-cabeza').value || 0,
          peso_columna: document.getElementById('pela-columna').value || 0,
          precio_kilo_referencia: precio_ref,
        };
      }
    });

    if (formValues) {
      try {
        await pelaService.registrarPela(formValues);
        toast.success('Pela registrada correctamente');
        fetchData();
      } catch (error) {
        toast.error('Error al registrar Pela');
      }
    }
  };

  const handleViewDetails = async (id) => {
    try {
        const pelaDetails = await pelaService.getPelaById(id);
        const balance = await pelaService.getBalance(id);
        setSelectedPela(pelaDetails);
        setBalanceActual(balance);
    } catch (error) {
        toast.error('Error al cargar detalles');
    }
  };

  const handleCloseDetails = () => {
      setSelectedPela(null);
      setBalanceActual(null);
  };

  const handleNuevaVenta = async (pelaId) => {
    const { value: formValues } = await Swal.fire({
      title: `<h2 class="text-2xl font-bold text-slate-800 tracking-tight">Venta de <span class="text-indigo-600">Parte</span></h2>`,
      html: `
        <div class="space-y-4 p-2 text-left">
          <div>
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Nombre del Cliente *</label>
            <input id="venta-cliente" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Ej. Juan Pérez">
          </div>
          <div>
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Parte del Animal *</label>
            <select id="venta-parte" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all appearance-none cursor-pointer">
               <option value="">Seleccione parte...</option>
               <option value="Brazo">Brazo</option>
               <option value="Pierna">Pierna</option>
               <option value="Cabeza">Cabeza</option>
               <option value="Columna">Columna</option>
               <option value="Mixto/Otro">Mixto/Otro</option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-4">
             <div>
                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Kilos *</label>
                <input id="venta-kilos" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Ej. 10.5">
             </div>
             <div>
                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Precio x Kilo *</label>
                <input id="venta-precio" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="S/. 0.00">
             </div>
          </div>
          <div class="mt-4 pt-4 border-t border-slate-100">
             <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1 text-emerald-600">Monto Pagado a Cuenta (S/.)</label>
             <input id="venta-pagado" type="number" step="0.01" class="w-full px-4 py-3 bg-emerald-50/50 border border-emerald-100 rounded-xl text-sm font-bold text-emerald-700 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all" placeholder="Ej: 50.00">
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText: 'Registrar Venta',
      confirmButtonColor: '#4f46e5',
      preConfirm: () => {
        const cliente_nombre = document.getElementById('venta-cliente').value;
        const parte = document.getElementById('venta-parte').value;
        const kilos_vendidos = document.getElementById('venta-kilos').value;
        const precio_kilo = document.getElementById('venta-precio').value;
        const monto_pagado = document.getElementById('venta-pagado').value;

        if (!cliente_nombre || !parte || !kilos_vendidos || !precio_kilo) {
          Swal.showValidationMessage('Cliente, Parte, Kilos y Precio son obligatorios');
          return false;
        }

        return { cliente_nombre, parte, kilos_vendidos, precio_kilo, monto_pagado };
      }
    });

    if (formValues) {
      try {
        await pelaService.registrarVentaParte(pelaId, formValues);
        toast.success('Venta registrada');
        handleViewDetails(pelaId); 
        fetchData(); 
      } catch (error) {
        toast.error('Error al registrar venta');
      }
    }
  };

  const handleNuevaVentaMenudencia = async (pelaId) => {
    const { value: formValues } = await Swal.fire({
      title: `<h2 class="text-2xl font-bold text-slate-800 tracking-tight">Venta de <span class="text-amber-600">Menudencias</span></h2>`,
      html: `
        <div class="space-y-4 p-2 text-left">
          <div>
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Nombre del Cliente *</label>
            <input id="menu-cliente" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Ej: Juan Pérez">
          </div>
          <div>
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Tipo de Menudencia *</label>
            <input id="menu-tipo" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Ej: Hígado, Corazón, Sangre, etc.">
          </div>
          <div class="grid grid-cols-2 gap-4">
             <div>
               <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Kilos (Opcional)</label>
               <input id="menu-kilos" type="number" step="0.01" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Ej: 2.5">
             </div>
             <div>
               <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Total Recaudado (S/.) *</label>
               <input id="menu-recaudado" type="number" step="0.01" class="w-full px-4 py-3 bg-amber-50/50 border border-amber-100 rounded-xl text-sm font-bold text-amber-700 focus:ring-4 focus:ring-amber-500/10 outline-none transition-all" placeholder="Ej: 30.00">
             </div>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText: 'Registrar',
      confirmButtonColor: '#f59e0b',
      preConfirm: () => {
        const cliente_nombre = document.getElementById('menu-cliente').value;
        const tipo = document.getElementById('menu-tipo').value;
        const kilos_vendidos = document.getElementById('menu-kilos').value || "0";
        const recaudado = document.getElementById('menu-recaudado').value;

        if (!cliente_nombre || !tipo || !recaudado) {
          Swal.showValidationMessage('Cliente, Tipo y Recaudo son obligatorios');
          return false;
        }

        let precio_kilo = recaudado;
        if (parseFloat(kilos_vendidos) > 0) {
            precio_kilo = parseFloat(recaudado) / parseFloat(kilos_vendidos);
        }

        return { 
            cliente_nombre, 
            parte: 'Menudencia - ' + tipo, 
            kilos_vendidos: parseFloat(kilos_vendidos) > 0 ? kilos_vendidos : 1, 
            precio_kilo: precio_kilo, 
            monto_pagado: recaudado 
        };
      }
    });

    if (formValues) {
      try {
        await pelaService.registrarVentaParte(pelaId, formValues);
        toast.success('Menudencia registrada');
        handleViewDetails(pelaId);
        fetchData(); 
      } catch (error) {
        toast.error('Error al registrar menudencia');
      }
    }
  };

  const handleUpdatePago = async (venta) => {
      const { value: monto } = await Swal.fire({
          title: `<h2 class="text-xl font-bold text-slate-800 tracking-tight">Abonar a <span class="text-indigo-600">Deuda</span></h2>`,
          html: `
            <div class="p-2 text-left space-y-4">
                <div class="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
                    <p class="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Cliente</p>
                    <p class="text-sm font-bold text-indigo-700">${venta.cliente_nombre}</p>
                    <div class="flex justify-between mt-3">
                        <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deuda Pendiente</span>
                        <span class="text-sm font-bold text-red-500">S/. ${(venta.monto_total - venta.monto_pagado).toFixed(2)}</span>
                    </div>
                </div>
                <div>
                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Monto a Pagar (S/.)</label>
                    <input id="swal-input-monto" type="number" step="0.01" class="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Ej. 20.00">
                </div>
            </div>
          `,
          showCancelButton: true,
          confirmButtonText: 'Registrar Pago',
          confirmButtonColor: '#4f46e5',
          cancelButtonText: 'Cancelar',
          preConfirm: () => {
              const monto = document.getElementById('swal-input-monto').value;
              if (!monto || parseFloat(monto) <= 0) {
                  Swal.showValidationMessage('Ingrese un monto válido');
                  return false;
              }
              return monto;
          }
      });
      if(monto) {
          try {
              await pelaService.updatePagoVenta(venta.id, { monto_adicional: monto });
              toast.success('Pago actualizado');
              handleViewDetails(selectedPela.id);
          } catch(error) {
              toast.error('Error al actualizar pago');
          }
      }
  }

  const filteredData = data.filter(item =>
    item.cochinito_arete?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-[#F8FAFC] p-4 md:p-10 font-sans min-h-screen relative">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3" style={{ fontFamily: 'Urbanist' }}>
              <MdKitchen className="text-indigo-600" />
              Pela (Faenado Local)
            </h1>
            <p className="text-slate-500 font-medium mt-1">Gestión de faenado, venta por partes y balance de rentabilidad</p>
          </div>
          <div className="flex gap-4">
            <button
               onClick={() => {
                   const waitToast = toast.loading('Generando auditoría masiva...');
                   setTimeout(() => {
                       generarPelaPdf(filteredData);
                       toast.success('Reporte Masivo generado', { id: waitToast });
                   }, 1000);
               }}
               className="flex items-center gap-2 px-6 py-3 bg-white text-rose-600 border border-rose-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95 whitespace-nowrap"
            >
              <MdFileDownload size={20} /> Reporte Masivo
            </button>
            <button
              onClick={() => handleCreatePela()}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
            >
              <MdKitchen size={20} /> Nueva Pela
            </button>
          </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white p-8 rounded-3xl shadow-premium mb-10 border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <MdFilterList className="text-indigo-400" size={20} />
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Búsqueda Rápida</h3>
          </div>

          <div className="relative group max-w-md">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-2xl transition-colors group-focus-within:text-indigo-600" />
            <input
              type="text"
              placeholder="Buscar registro por arete..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Pending Pela Section (Inbox from Matadero) */}
        {pendientes.length > 0 && (
            <div className="mb-12 animate-fade-in">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                        <MdKitchen size={20} />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">Pendientes de Registrar Ficha <span className="text-rose-500">({pendientes.length})</span></h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {pendientes.map(p => (
                        <div key={p.id} className="bg-white p-6 rounded-3xl shadow-premium border border-rose-100 hover:border-rose-300 transition-all group flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500">
                                        <MdKitchen size={24} />
                                    </div>
                                    <span className="bg-rose-100 text-rose-600 text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest">Ya Faenado</span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-800 tracking-tight">#{p.arete || 'Sin Arete'}</h3>
                                <p className="text-[10px] font-semibold text-slate-400 uppercase mt-1">Peso Ref: {p.peso_actual} Kg</p>
                                <p className="text-[10px] font-medium text-slate-400 mt-3 italic line-clamp-2">"{p.observaciones}"</p>
                            </div>
                            <button 
                                onClick={() => handleCreatePela(p.id)}
                                className="mt-6 w-full py-2.5 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-100 hover:bg-slate-900 transition-all active:scale-95"
                            >
                                Registrar Ficha
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* Historial Header */}
        <div className="flex items-center gap-3 mb-6">
            <MdAnalytics className="text-indigo-600" size={24} />
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">Historial de Pelas Completadas</h2>
        </div>

        {/* List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
          {loading ? (
            <div className="col-span-full py-24 text-center">
              <BiLoaderAlt className="w-12 h-12 text-indigo-600 animate-spin mx-auto" />
            </div>
          ) : filteredData.length === 0 ? (
            <div className="col-span-full py-24 text-center text-slate-400 font-medium bg-white rounded-3xl shadow-premium border border-slate-100">
              No hay registros de pela completados.
            </div>
          ) : filteredData.map((item) => (
            <div key={item.id} className="bg-white p-8 rounded-3xl shadow-premium border border-slate-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col cursor-pointer" onClick={() => handleViewDetails(item.id)}>
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 shadow-sm">
                  <MdKitchen size={28} />
                </div>
                <span className="px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-slate-50 text-slate-500">
                  #{item.id}
                </span>
              </div>

              <div className="space-y-4 flex-1">
                <div>
                  <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Arete Animal</p>
                  <h3 className="text-xl font-bold text-slate-800 tracking-tight">{item.cochinito_arete || 'Desconocido'}</h3>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Peso Vivo</p>
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      <MdScale className="text-amber-400" size={16} />
                      {item.peso_vivo} Kg
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Ingresos</p>
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-600">
                      <MdAttachMoney className="text-emerald-400" size={16} />
                      S/. {parseFloat(item.total_ventas || 0).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center gap-2">
                  <MdCalendarToday className="text-slate-300" size={14} />
                  <p className="text-xs font-semibold text-slate-400">Faenado el {new Date(item.fecha).toLocaleDateString('es-ES')}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DETALLE MODAL */}
      {selectedPela && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-fade-in" onClick={handleCloseDetails} />
              <div className="relative bg-white w-full max-w-6xl h-full max-h-[90vh] rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-zoom-in border border-slate-100">
                     <div className="px-8 pt-8 pb-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30 shrink-0">
                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 shadow-sm">
                                <MdKitchen size={28} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Detalle de Faenado (Pela)</h2>
                                <p className="text-slate-500 font-medium text-sm">Cochinito: <span className="text-indigo-600 font-bold">#{selectedPela.cochinito_arete}</span></p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button 
                                onClick={() => {
                                    const waitToast = toast.loading('Generando ficha de auditoría...');
                                    setTimeout(() => {
                                        generarPelaPdf(selectedPela);
                                        toast.success('Ficha descargada', { id: waitToast });
                                    }, 800);
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-100 hover:bg-rose-700 transition-all active:scale-95"
                            >
                                <MdFileDownload size={18} /> Descargar Ficha
                            </button>
                            <button onClick={handleCloseDetails} className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-2xl p-2.5 transition-all">
                                <MdClose size={24} />
                            </button>
                        </div>
                     </div>

                     <div className="flex-1 overflow-y-auto p-8">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-1 space-y-6">
                                {balanceActual && (() => {
                                    const totalRecaudado = selectedPela.ventas?.reduce((acc, v) => acc + (v.monto_pagado || 0), 0) || 0;
                                    const totalDeuda = balanceActual.ingreso_pela - totalRecaudado;
                                    const deudores = selectedPela.ventas?.filter(v => v.estado_pago !== 'pagado') || [];

                                    return (
                                        <>
                                        <div className={`p-6 rounded-3xl border shadow-premium transition-all ${balanceActual.diferencia >= 0 ? 'bg-emerald-50/30 border-emerald-100' : 'bg-red-50/30 border-red-100'}`}>
                                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 underline decoration-slate-200">Balance de Rentabilidad</h3>
                                            <div className="space-y-4 mb-6">
                                                <div className="flex justify-between items-center text-slate-500 border-b border-slate-100 pb-2">
                                                    <span className="text-xs font-semibold">Venta Est. (Entero)</span>
                                                    <span className="font-bold text-sm">S/. {balanceActual.venta_entero_estimado.toFixed(2)}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-slate-500 pb-2 border-b border-slate-100">
                                                    <span className="text-xs font-semibold">Total Venta Pela</span>
                                                    <span className="font-bold text-sm text-indigo-600">S/. {balanceActual.ingreso_pela.toFixed(2)}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-emerald-600 bg-emerald-100/30 p-3 rounded-xl">
                                                    <span className="text-[10px] font-bold uppercase tracking-widest">Recaudado</span>
                                                    <span className="font-bold text-sm">S/. {totalRecaudado.toFixed(2)}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-red-600 bg-red-100/30 p-3 rounded-xl">
                                                    <span className="text-[10px] font-bold uppercase tracking-widest">Deuda</span>
                                                    <span className="font-bold text-sm">S/. {totalDeuda.toFixed(2)}</span>
                                                </div>
                                                <div className="flex justify-between items-center pt-4 mt-2">
                                                    <span className="text-xs font-bold uppercase tracking-widest text-slate-700">Diferencia</span>
                                                    <div className={`flex items-center gap-2 font-bold text-xl ${balanceActual.diferencia >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                                        {balanceActual.diferencia >= 0 ? <MdTrendingUp /> : <MdTrendingDown />}
                                                        S/. {Math.abs(balanceActual.diferencia).toFixed(2)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        {deudores.length > 0 && (
                                            <div className="p-6 bg-white rounded-3xl border border-red-100 shadow-premium">
                                                <h3 className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-4">Deudores</h3>
                                                <div className="space-y-3">
                                                    {deudores.map(d => (
                                                        <div key={d.id} className="flex justify-between items-center bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                                                            <div className="text-xs font-bold text-slate-700">{d.cliente_nombre}</div>
                                                            <div className="text-sm font-bold text-red-500">S/. {(d.monto_total - d.monto_pagado).toFixed(2)}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        </>
                                    );
                                })()}
                                <div className="bg-slate-50/30 p-6 rounded-3xl border border-slate-100">
                                     <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Pesos (Kg)</h3>
                                     <div className="space-y-3 text-sm font-semibold text-slate-600">
                                         <div className="flex justify-between"><span>Vivo:</span> <span>{selectedPela.peso_vivo} kg</span></div>
                                         <div className="flex justify-between"><span>Carcasa:</span> <span className="text-indigo-600">{selectedPela.peso_carcasa} kg</span></div>
                                         <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100 text-[10px]">
                                             <div className="flex justify-between"><span>B1: {selectedPela.peso_brazo1}</span></div>
                                             <div className="flex justify-between"><span>B2: {selectedPela.peso_brazo2}</span></div>
                                             <div className="flex justify-between"><span>P1: {selectedPela.peso_pierna1}</span></div>
                                             <div className="flex justify-between"><span>P2: {selectedPela.peso_pierna2}</span></div>
                                             <div className="flex justify-between"><span>Cab: {selectedPela.peso_cabeza}</span></div>
                                             <div className="flex justify-between"><span>Col: {selectedPela.peso_columna}</span></div>
                                         </div>
                                     </div>
                                </div>
                            </div>

                            <div className="lg:col-span-2 space-y-6">
                                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
                                    <h3 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                                        <MdTrendingUp className="text-indigo-600" />
                                        Ventas Realizadas
                                    </h3>
                                    <div className="flex gap-2">
                                        <button onClick={() => handleNuevaVentaMenudencia(selectedPela.id)} className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100 transition-all border border-slate-200">Menudencias</button>
                                        <button onClick={() => handleNuevaVenta(selectedPela.id)} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">Nueva Venta</button>
                                    </div>
                                </div>

                                <div className="bg-white rounded-3xl shadow-premium border border-slate-100 overflow-hidden">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50/50">
                                                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 tracking-widest uppercase">Cliente</th>
                                                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 tracking-widest uppercase text-right">Cantidad</th>
                                                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 tracking-widest uppercase text-right">Monto</th>
                                                <th className="px-6 py-4"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {selectedPela.ventas?.map(v => (
                                                <tr key={v.id} className="hover:bg-slate-50/30 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-slate-800 text-sm">{v.cliente_nombre}</div>
                                                        <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-tighter">{v.parte}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="text-sm font-bold text-slate-700">{v.kilos_vendidos} Kg</div>
                                                        <div className="text-[10px] font-semibold text-slate-400">S/. {v.precio_kilo} /kg</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="text-sm font-bold text-emerald-600">S/. {v.monto_total?.toFixed(2)}</div>
                                                        <div className={`text-[10px] font-bold ${v.estado_pago === 'pagado' ? 'text-emerald-400' : 'text-amber-500'}`}>Abono: S/. {v.monto_pagado?.toFixed(2)}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        {v.estado_pago !== 'pagado' && (
                                                            <button onClick={() => handleUpdatePago(v)} className="text-[9px] font-black bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg">ABONAR</button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                     </div>
                  </div>
          </div>
      )}
    </div>
  );
};

export default PelaPage;
