import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const ForgotPasswordPage = () => {
  const [correo, setCorreo] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/auth/forgot-password', { correo });
      setSubmitted(true);
      toast.success('Código enviado al correo');
      // Redirigir después de un pequeño retraso o dejar al usuario decidir
      setTimeout(() => {
        navigate('/reset-password', { state: { correo } });
      }, 3000);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al enviar el código');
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
              to="/login" 
              className="inline-flex items-center text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-indigo-400 transition-colors mb-10 group"
            >
              <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Volver al Inicio
            </Link>

            {submitted ? (
              <div className="text-center py-6">
                <div className="w-20 h-20 bg-emerald-50/50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border-4 border-white shadow-soft">
                  <CheckCircle2 className="text-emerald-400 w-10 h-10" />
                </div>
                <h2 className="text-3xl font-extrabold text-slate-800 tracking-tighter mb-3" style={{ fontFamily: 'Urbanist' }}>¡Código Enviado!</h2>
                <p className="text-slate-400 text-sm font-medium">
                  Hemos enviado un código a <span className="font-bold text-indigo-400">{correo}</span>
                </p>
                <button
                  onClick={() => navigate('/reset-password', { state: { correo } })}
                  className="w-full mt-10 py-5 px-4 rounded-[1.5rem] text-white bg-indigo-500 hover:bg-indigo-600 transition-all font-bold shadow-soft active:scale-95"
                >
                  Continuar al Registro
                </button>
              </div>
            ) : (
              <>
                <div className="mb-10">
                  <h1 className="text-4xl font-extrabold text-slate-800 tracking-tighter" style={{ fontFamily: 'Urbanist' }}>Recuperar</h1>
                  <p className="text-slate-300 mt-2 font-bold uppercase tracking-[0.3em] text-[9px]">Introduce tu correo de registro</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div>
                    <label className="block text-[10px] font-black text-slate-200 uppercase mb-3 tracking-[0.2em] ml-2">Correo Electrónico</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-indigo-200" />
                      </div>
                      <input
                        type="email"
                        required
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        className="block w-full pl-12 pr-6 py-4 bg-indigo-50/10 border border-indigo-50/20 rounded-[1.2rem] focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all outline-none text-slate-600 font-bold placeholder:text-slate-100"
                        placeholder="ejemplo@correo.com"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center py-5 px-4 rounded-[1.5rem] text-white bg-indigo-500 hover:bg-indigo-600 transition-all font-bold shadow-soft disabled:opacity-70 active:scale-95"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    ) : (
                      'Obtener Código'
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
