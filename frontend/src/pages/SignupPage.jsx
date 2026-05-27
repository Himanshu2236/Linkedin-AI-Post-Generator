import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register }          = useAuth();
  const navigate              = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6)
      return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  const f = (field) => ({
    value: form[field],
    onChange: e => setForm({...form, [field]: e.target.value}),
    className: 'w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-blue-500'
  });

  return (
    <div className='min-h-screen bg-slate-950 flex items-center justify-center p-6'>
      <div className='w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-8'>
        <div className='text-center mb-8'>
          <span className='text-4xl'>🤖</span>
          <h1 className='text-2xl font-bold text-white mt-3'>Create account</h1>
          <p className='text-slate-400'>Start generating LinkedIn posts</p>
        </div>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <input type='text'     placeholder='Full Name'     required {...f('name')} />
          <input type='email'    placeholder='Email'         required {...f('email')} />
          <input type='password' placeholder='Password (6+)' required {...f('password')} />
          <button type='submit' disabled={loading}
            className='w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl font-semibold text-white transition'>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p className='text-center text-slate-400 mt-6'>
          Have account? <Link to='/login' className='text-blue-400 hover:underline'>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
