import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LogIn, Container, MapPin, Route, Warehouse } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';

interface LoginForm { username: string; password: string; }

const features = [
  { icon: Container, title: 'Container Tracking', desc: 'Pantau status & posisi container secara real-time' },
  { icon: MapPin,    title: 'Multi-Location',     desc: 'Depo, pelabuhan, yard — semua dalam satu sistem' },
  { icon: Route,     title: 'Route Planning',     desc: 'Optimasi rute pengiriman & estimasi waktu' },
  { icon: Warehouse, title: 'Storage & Demurrage', desc: 'Kelola penyimpanan & minimasi biaya demurrage' },
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', data);
      const { token, user } = res.data.data;
      login(user, token);
      toast.success(`Selamat datang, ${user.name}!`);
      navigate('/dashboard');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Username atau password salah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-ckb-gray">

      {/* ════ LEFT: Brand panel ════ */}
      <div
        className="hidden lg:flex flex-col w-[500px] flex-shrink-0 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #061922 0%, #0A2A3A 40%, #006766 100%)' }}
      >
        {/* Decorative teal circles */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10 bg-ckb-teal" />
        <div className="absolute bottom-20 -left-20 w-60 h-60 rounded-full opacity-10 bg-ckb-teal-mid" />
        {/* Top accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-ckb-teal" />

        <div className="flex-1 flex flex-col px-12 py-10 relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <div className="bg-white rounded-2xl p-3 shadow-lg">
              <img src="/ckb-logo.png" alt="CKB Logo" className="h-10 w-auto" />
            </div>
          </div>

          {/* Hero */}
          <div className="mt-auto mb-8">
            <p className="text-ckb-teal-light text-xs font-bold uppercase tracking-widest mb-3">
              PT Cipta Krida Bahari
            </p>
            <h1 className="text-4xl font-black text-white leading-tight mb-4">
              Container<br />
              <span className="text-ckb-teal-mid">Management</span><br />
              System
            </h1>
            <p className="text-white/50 text-sm leading-relaxed max-w-xs">
              Platform terintegrasi untuk pengelolaan operasional container — tracking, storage, route, demurrage, dan tarif dalam satu sistem.
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3 mb-10">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/8 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-ckb-teal/30 flex items-center justify-center mb-2">
                  <Icon size={16} className="text-ckb-teal-light" />
                </div>
                <p className="text-white font-semibold text-xs mb-1">{title}</p>
                <p className="text-white/40 text-[11px] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div className="border-t border-white/10 pt-5 text-xs text-white/30 space-y-0.5">
            <p>Gedung TMT 1, 7th Floor Suite 701, Jl. Cilandak KKO No. 1, Jakarta 12560</p>
            <p>
              <span className="text-ckb-teal-mid">marketing@ckb.co.id</span>
              {' · '}+62 21 2997 6777
            </p>
          </div>
        </div>
      </div>

      {/* ════ RIGHT: Login form ════ */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="bg-white rounded-xl p-2 shadow border border-gray-100">
              <img src="/ckb-logo.png" alt="CKB" className="h-8 w-auto" />
            </div>
            <div>
              <p className="font-bold text-ckb-dark text-base">CKB Container Management</p>
              <p className="text-gray-400 text-xs">PT Cipta Krida Bahari</p>
            </div>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Top accent gradient */}
            <div className="h-1.5" style={{ background: 'linear-gradient(90deg, #061922, #006766, #007F7E)' }} />

            <div className="p-8">
              <div className="mb-7">
                <h2 className="text-2xl font-black text-ckb-dark">Masuk ke Sistem</h2>
                <p className="text-gray-400 text-sm mt-1">Masukkan kredensial akun Anda untuk melanjutkan</p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="label">Username atau Email</label>
                  <input
                    {...register('username', { required: 'Username wajib diisi' })}
                    type="text"
                    placeholder="admin"
                    className="input"
                    autoComplete="username"
                    autoFocus
                  />
                  {errors.username && <p className="mt-1.5 text-xs text-red-500">⚠ {errors.username.message}</p>}
                </div>

                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input
                      {...register('password', { required: 'Password wajib diisi' })}
                      type={showPwd ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="input pr-11"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-ckb-teal transition-colors"
                    >
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1.5 text-xs text-red-500">⚠ {errors.password.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold text-sm transition-all active:scale-98"
                  style={{ background: loading ? '#6b7280' : 'linear-gradient(135deg, #061922 0%, #006766 100%)' }}
                >
                  {loading ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Memverifikasi...</>
                  ) : (
                    <><LogIn size={16} /> Masuk ke Sistem</>
                  )}
                </button>
              </form>

              {/* Demo accounts */}
              <div className="mt-6 p-4 bg-ckb-teal-pale rounded-xl border border-ckb-teal/20">
                <p className="text-[11px] font-bold text-ckb-teal uppercase tracking-widest mb-3">Demo Akun</p>
                <div className="space-y-2">
                  {[
                    { role: 'Admin',   icon: '🔑', user: 'admin',   pass: 'admin123' },
                    { role: 'Manager', icon: '📊', user: 'manager', pass: 'manager123' },
                    { role: 'Staff',   icon: '👤', user: 'staff',   pass: 'staff123' },
                  ].map((c) => (
                    <div key={c.role} className="flex items-center gap-2 text-xs">
                      <span>{c.icon}</span>
                      <span className="w-14 font-bold text-ckb-dark">{c.role}</span>
                      <code className="bg-white px-2 py-0.5 rounded border border-ckb-teal/20 text-ckb-teal font-semibold">{c.user}</code>
                      <span className="text-gray-300">/</span>
                      <code className="bg-white px-2 py-0.5 rounded border border-ckb-teal/20 text-gray-600">{c.pass}</code>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            © 2024 PT Cipta Krida Bahari · All rights reserved
          </p>
        </div>
      </div>
    </div>
  );
}
