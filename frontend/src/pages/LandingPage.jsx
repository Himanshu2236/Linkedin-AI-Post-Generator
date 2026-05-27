import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  const features = [
    { icon: '🔬', title: 'Research Agent',   desc: 'Analyzes topic insights & LinkedIn trends' },
    { icon: '💡', title: 'Idea Agent',        desc: 'Generates & selects the most engaging idea' },
    { icon: '✍️', title: 'Writer Agent',      desc: 'Crafts structured posts with hook & CTA' },
    { icon: '⚡', title: 'Optimizer Agent',   desc: 'Adds emojis, hashtags & readability boost' },
  ];
  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white'>
      {/* Navbar */}
      <nav className='flex justify-between items-center px-8 py-5 max-w-7xl mx-auto'>
        <div className='flex items-center gap-2'>
          <span className='text-2xl'>🤖</span>
          <span className='font-bold text-xl'>LinkedAI</span>
        </div>
        <div className='flex gap-4'>
          <Link to='/login' className='px-5 py-2 rounded-lg border border-white/20
            hover:bg-white/10 transition'>Login</Link>
          <Link to='/signup' className='px-5 py-2 rounded-lg bg-blue-600
            hover:bg-blue-500 transition font-semibold'>Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className='text-center px-8 pt-24 pb-16 max-w-4xl mx-auto'>
        <div className='inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30
          rounded-full px-4 py-1.5 text-sm text-blue-300 mb-8'>
          <span>⚡</span> Powered by GPT-4o Multi-Agent Pipeline
        </div>
        <h1 className='text-6xl font-bold mb-6 leading-tight'>
          Generate Viral <span className='text-blue-400'>LinkedIn Posts</span>
          <br/>with AI Agents
        </h1>
        <p className='text-xl text-slate-300 mb-10'>
          4 specialized AI agents research, ideate, write, and optimize
          your LinkedIn posts automatically.
        </p>
        <Link to='/signup' className='inline-block px-10 py-4 bg-blue-600
          hover:bg-blue-500 rounded-xl font-bold text-lg transition shadow-lg
          shadow-blue-600/30'>
          Start Generating Free →
        </Link>
      </div>

      {/* Features Grid */}
      <div className='max-w-5xl mx-auto px-8 pb-24 grid grid-cols-2 md:grid-cols-4 gap-6'>
        {features.map(f => (
          <div key={f.title} className='bg-white/5 border border-white/10 rounded-2xl p-6 text-center'>
            <div className='text-4xl mb-3'>{f.icon}</div>
            <h3 className='font-bold text-lg mb-2'>{f.title}</h3>
            <p className='text-slate-400 text-sm'>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
