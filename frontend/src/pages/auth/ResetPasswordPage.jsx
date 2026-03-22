import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, KeyRound, Loader2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const ResetPasswordPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    correo: location.state?.correo || '',
    code: '',
    nuevaContrasena: '',
    confirmarContrasena: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.nuevaContrasena !== formData.confirmarContrasena) {
      return toast.error('Las contraseñas no coinciden');
    }

    if (formData.code.length !== 6) {
      return toast.error('El código debe tener 6 dígitos');
    }

    setLoading(true);

    try {
      await api.post('/auth/reset-password', formData);
      toast.success('Contraseña actualizada correctamente');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al restablecer la contraseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-[3rem] shadow-premium border border-white overflow-hidden">
          <div className="p-12">
            <Link 
              to="/forgot-password" 
              className="inline-flex items-center text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-indigo-400 transition-colors mb-10 group"
            >
              <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Volver
            </Link>

            <div className="mb-10">
              <h1 className="text-4xl font-extrabold text-slate-800 tracking-tighter" style={{ fontFamily: 'Urbanist' }}>Seguridad</h1>
              <p className="text-slate-300 mt-2 font-bold uppercase tracking-[0.3em] text-[10px]">Actualiza tus credenciales de acceso</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {!location.state?.correo && (
                <div>
                  <label className="block text-[10px] font-black text-slate-200 uppercase mb-3 tracking-[0.2em] ml-2">Correo Electrónico</label>
                  <input
                    type="email"
                    name="correo"
                    required
                    value={formData.correo}
                    onChange={handleChange}
                    className="block w-full px-6 py-4 bg-indigo-50/10 border border-indigo-50/20 rounded-[1.2rem] focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all outline-none text-slate-600 font-bold placeholder:text-slate-100"
                    placeholder="ejemplo@correo.com"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black text-slate-200 uppercase mb-3 tracking-[0.2em] ml-2">Código de Verificación</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <KeyRound className="h-5 w-5 text-indigo-200" />
                  </div>
                  <input
                    type="text"
                    name="code"
                    required
                    maxLength="6"
                    value={formData.code}
                    onChange={handleChange}
                    className="block w-full pl-12 pr-6 py-5 bg-indigo-50/10 border border-indigo-50/20 rounded-[1.2rem] focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all outline-none text-center text-3xl font-black tracking-[0.5em] text-indigo-400 placeholder:text-slate-50"
                    placeholder="000000"
                    style={{ fontFamily: 'Urbanist' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-200 uppercase mb-3 tracking-[0.2em] ml-2">Nueva Contrasena</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-indigo-200" />
                  </div>
                  <input
                    type="password"
                    name="nuevaContrasena"
                    required
                    value={formData.nuevaContrasena}
                    onChange={handleChange}
                    className="block w-full pl-12 pr-6 py-4 bg-indigo-50/10 border border-indigo-50/20 rounded-[1.2rem] focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all outline-none text-slate-600 font-bold placeholder:text-slate-100"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-200 uppercase mb-3 tracking-[0.2em] ml-2">Confirmar</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <ShieldCheck className="h-5 w-5 text-indigo-200" />
                  </div>
                  <input
                    type="password"
                    name="confirmarContrasena"
                    required
                    value={formData.confirmarContrasena}
                    onChange={handleChange}
                    className="block w-full pl-12 pr-6 py-4 bg-indigo-50/10 border border-indigo-50/20 rounded-[1.2rem] focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all outline-none text-slate-600 font-bold placeholder:text-slate-100"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center py-5 px-4 rounded-[1.5rem] text-white bg-indigo-500 hover:bg-indigo-600 transition-all font-bold shadow-soft disabled:opacity-70 mt-6 active:scale-95"
              >
                {loading ? (
                  <Loader2 className="animate-spin h-5 w-5 mr-2" />
                ) : (
                  'Actualizar Acceso'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
