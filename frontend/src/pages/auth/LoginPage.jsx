import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const LoginPage = () => {
  const [formData, setFormData] = useState({ nombre_usuario: '', contrasena: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success(`¡Bienvenido, ${data.user.nombre}!`);
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left side: Image backdrop */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 overflow-hidden">
        {/* Farm / Agribusiness Premium Image */}
        <img 
          src="https://images.unsplash.com/photo-1504297050568-910d24c426d3?q=80&w=1974&auto=format&fit=crop" 
          alt="Granja" 
          className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-overlay transition-transform duration-1000 hover:scale-105"
        />
        {/* Gradient Overlay for better contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent"></div>
        {/* Subtle accent gradient */}
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/20 to-transparent mix-blend-color"></div>
        
        {/* Content over image */}
        <div className="relative z-10 flex flex-col justify-end p-16 h-full text-white w-full">
          <div className="mb-8">
            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 mb-8 shadow-2xl">
              <Lock className="text-white w-8 h-8" />
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight mb-4 text-white drop-shadow-lg leading-tight" style={{ fontFamily: 'Urbanist, sans-serif' }}>
              SWGP
            </h1>
            <p className="text-xl text-slate-200 font-medium max-w-md leading-relaxed">
              El Sistema Web de Gestión Porcina más inteligente. Toma el control total, optimiza recursos y maximiza tus ganancias.
            </p>
          </div>
          
          <div className="flex items-center space-x-4 border-t border-white/20 pt-8 mt-4">
            <div className="flex -space-x-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-800 bg-slate-200 flex items-center justify-center overflow-hidden shadow-lg">
                  <User className="w-5 h-5 text-slate-500" />
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-300 font-medium">
              Únete a la nueva era de la gestión porcina
            </p>
          </div>
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-24 bg-white relative">
        <div className="w-full max-w-md">
          {/* Mobile Header (Hidden on Large Screens) */}
          <div className="lg:hidden flex flex-col items-center mb-10">
             <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
                <Lock className="text-indigo-600 w-8 h-8" />
             </div>
             <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight" style={{ fontFamily: 'Urbanist, sans-serif' }}>SWGP</h1>
             <p className="text-indigo-600 font-bold uppercase tracking-[0.2em] text-[10px] mt-1">Gestión Porcina</p>
          </div>

          <div className="mb-10 lg:mb-12">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">Bienvenido de nuevo</h2>
            <p className="text-slate-500 text-lg">Ingresa tus credenciales para acceder a tu panel de control.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">Usuario</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-600">
                  <User className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                </div>
                <input
                  type="text"
                  name="nombre_usuario"
                  required
                  value={formData.nombre_usuario}
                  onChange={handleChange}
                  className="block w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all outline-none font-medium text-slate-900 placeholder-slate-400"
                  placeholder="Tu nombre de usuario"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">Contraseña</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-600">
                  <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="contrasena"
                  required
                  value={formData.contrasena}
                  onChange={handleChange}
                  className="block w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all outline-none font-medium text-slate-900 placeholder-slate-400"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-indigo-600 focus:text-indigo-600 transition-colors outline-none"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end pt-1">
              <Link
                to="/forgot-password"
                className="text-sm font-bold text-indigo-600 hover:text-indigo-500 hover:underline underline-offset-4 transition-all"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full relative group overflow-hidden flex items-center justify-center py-4 px-4 rounded-xl text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-500/30 transition-all font-bold shadow-[0_8px_20px_-6px_rgba(15,23,42,0.5)] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:active:scale-100 mt-2"
            >
              {loading ? (
                <Loader2 className="animate-spin h-6 w-6" />
              ) : (
                <>
                  <span className="relative z-10 flex items-center text-base">
                    Acceder al Sistema
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </>
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-sm font-medium text-slate-500">
              ¿Problemas de acceso? <span className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer transition-colors underline underline-offset-4 decoration-slate-300 hover:decoration-indigo-600">Contacta al administrador</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
