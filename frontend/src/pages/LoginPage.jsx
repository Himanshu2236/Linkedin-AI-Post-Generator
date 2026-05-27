import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login }             = useAuth();
  const navigate              = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className='min-h-screen bg-slate-950 flex items-center justify-center p-6'>
      <div className='w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-8'>
        <div className='text-center mb-8'>
          <span className='text-4xl'>🤖</span>
          <h1 className='text-2xl font-bold text-white mt-3'>Welcome back</h1>
          <p className='text-slate-400'>Sign in to your LinkedAI account</p>
        </div>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <input type='email' placeholder='Email' required
            value={form.email} onChange={e => setForm({...form, email: e.target.value})}
            className='w-full px-4 py-3 bg-slate-800 border border-slate-600
              rounded-xl text-white placeholder-slate-400 focus:outline-none
              focus:border-blue-500' />
          <input type='password' placeholder='Password' required
            value={form.password} onChange={e => setForm({...form, password: e.target.value})}
            className='w-full px-4 py-3 bg-slate-800 border border-slate-600
              rounded-xl text-white placeholder-slate-400 focus:outline-none
              focus:border-blue-500' />
          <button type='submit' disabled={loading}
            className='w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50
              rounded-xl font-semibold text-white transition'>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className='text-center text-slate-400 mt-6'>
          No account? <Link to='/signup' className='text-blue-400 hover:underline'>Sign up</Link>
        </p>
      </div>
    </div>
  );
}
