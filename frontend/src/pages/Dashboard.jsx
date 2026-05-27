import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user, refreshUser, logout } = useAuth();
  const [stats, setStats]             = useState({ draft:0, scheduled:0, published:0 });
  const [recentPosts, setRecentPosts] = useState([]);
  const navigate                      = useNavigate();
  const [searchParams]                = useSearchParams();

  useEffect(() => {
    // Handle LinkedIn OAuth callback
    if (searchParams.get('linkedin_connected')) {
      toast.success('LinkedIn connected successfully!');
      refreshUser();
    }
    if (searchParams.get('linkedin_error'))
      toast.error('LinkedIn connection failed. Try again.');

    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const r = await api.get('/posts?limit=5');
      setRecentPosts(r.data.posts);
      const counts = { draft:0, scheduled:0, published:0 };
      r.data.posts.forEach(p => { if (counts[p.status] !== undefined) counts[p.status]++; });
      setStats(counts);
    } catch {}
  };

  const connectLinkedIn = async () => {
    try {
      const r = await api.get('/linkedin/auth');
      window.location.href = r.data.authUrl;
    } catch { toast.error('Failed to get LinkedIn auth URL'); }
  };

  const disconnectLinkedIn = async () => {
    await api.delete('/linkedin/disconnect');
    await refreshUser();
    toast.success('LinkedIn disconnected');
  };

  const statusColors = {
    draft: 'bg-slate-700 text-slate-300',
    scheduled: 'bg-amber-900/50 text-amber-300',
    published: 'bg-green-900/50 text-green-300',
    failed: 'bg-red-900/50 text-red-300'
  };

  return (
    <div className='min-h-screen bg-slate-950 text-white'>
      <nav className='bg-slate-900 border-b border-slate-800 px-8 py-4
        flex justify-between items-center'>
        <div className='flex items-center gap-2'>
          <span className='text-xl'>🤖</span>
          <span className='font-bold'>LinkedAI</span>
        </div>
        <div className='flex gap-4 items-center'>
          <Link to='/generate'
            className='px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-semibold'>
            + New Post
          </Link>
          <Link to='/history' className='text-slate-300 hover:text-white text-sm'>History</Link>
          <button onClick={logout} className='text-slate-400 hover:text-white text-sm'>Logout</button>
        </div>
      </nav>

      <div className='max-w-6xl mx-auto px-8 py-10'>
        {/* Welcome */}
        <h1 className='text-3xl font-bold mb-2'>Welcome, {user?.name} 👋</h1>
        <p className='text-slate-400 mb-8'>Your AI-powered LinkedIn content hub</p>

        {/* Stats */}
        <div className='grid grid-cols-3 gap-5 mb-8'>
          {[
            { label: 'Posts Generated', value: user?.postsGenerated || 0, icon: '✍️' },
            { label: 'Published',        value: user?.postsPublished || 0, icon: '✅' },
            { label: 'Scheduled',        value: stats.scheduled,           icon: '📅' },
          ].map(s => (
            <div key={s.label} className='bg-slate-900 border border-slate-800 rounded-2xl p-6'>
              <div className='text-3xl mb-2'>{s.icon}</div>
              <div className='text-3xl font-bold'>{s.value}</div>
              <div className='text-slate-400 text-sm'>{s.label}</div>
            </div>
          ))}
        </div>

        {/* LinkedIn Connection */}
        <div className='bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8'>
          <div className='flex items-center justify-between'>
            <div>
              <h2 className='font-bold text-lg mb-1'>LinkedIn Connection</h2>
              {user?.linkedinConnected ? (
                <p className='text-green-400 text-sm'>
                  ✅ Connected as {user.linkedinProfile?.name}
                </p>
              ) : (
                <p className='text-slate-400 text-sm'>
                  Connect to publish posts directly to LinkedIn
                </p>
              )}
            </div>
            {user?.linkedinConnected ? (
              <button onClick={disconnectLinkedIn}
                className='px-4 py-2 border border-red-600 text-red-400 rounded-lg
                  hover:bg-red-900/30 text-sm'>Disconnect</button>
            ) : (
              <button onClick={connectLinkedIn}
                className='px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg
                  font-semibold text-sm'>Connect LinkedIn</button>
            )}
          </div>
        </div>

        {/* Recent Posts */}
        <div>
          <div className='flex justify-between items-center mb-4'>
            <h2 className='font-bold text-xl'>Recent Posts</h2>
            <Link to='/history' className='text-blue-400 text-sm hover:underline'>
              View all →
            </Link>
          </div>
          {recentPosts.length === 0 ? (
            <div className='bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center'>
              <p className='text-slate-400 mb-4'>No posts yet.</p>
              <Link to='/generate'
                className='px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold'>
                Generate Your First Post
              </Link>
            </div>
          ) : (
            <div className='space-y-3'>
              {recentPosts.map(post => (
                <div key={post._id}
                  className='bg-slate-900 border border-slate-800 rounded-xl p-5
                    flex justify-between items-start'>
                  <div className='flex-1 min-w-0'>
                    <p className='font-medium truncate'>{post.topic}</p>
                    <p className='text-slate-400 text-sm mt-1 line-clamp-2'>
                      {post.finalContent?.substring(0, 100)}...
                    </p>
                  </div>
                  <span className={`ml-4 px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[post.status]}`}>
                    {post.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className='mt-8'>
          <Link to='/generate'
            className='block w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700
              hover:from-blue-500 hover:to-blue-600 rounded-2xl text-center font-bold
              text-lg transition shadow-lg shadow-blue-600/20'>
            🚀 Generate New Post with AI Agents
          </Link>
        </div>
      </div>
    </div>
  );
}
