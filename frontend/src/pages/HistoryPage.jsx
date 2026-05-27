import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_FILTERS = ['all','draft','scheduled','published','failed'];

export default function HistoryPage() {
  const [posts, setPosts]       = useState([]);
  const [filter, setFilter]     = useState('all');
  const [loading, setLoading]   = useState(true);
  const navigate                = useNavigate();

  useEffect(() => { fetchPosts(); }, [filter]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const url = filter === 'all' ? '/posts' : `/posts?status=${filter}`;
      const r   = await api.get(url);
      setPosts(r.data.posts);
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    await api.delete(`/posts/${id}`);
    setPosts(p => p.filter(x => x._id !== id));
    toast.success('Deleted');
  };

  const statusColors = {
    draft:     'bg-slate-700 text-slate-200',
    scheduled: 'bg-amber-800 text-amber-200',
    published: 'bg-green-800 text-green-200',
    failed:    'bg-red-800 text-red-200'
  };

  return (
    <div className='min-h-screen bg-slate-950 text-white'>
      <nav className='bg-slate-900 border-b border-slate-800 px-8 py-4 flex items-center gap-4'>
        <button onClick={() => navigate('/dashboard')} className='text-slate-400 hover:text-white'>
          ← Back
        </button>
        <h1 className='font-bold text-lg'>Post History</h1>
      </nav>

      <div className='max-w-5xl mx-auto px-8 py-10'>
        {/* Filters */}
        <div className='flex gap-2 mb-8 flex-wrap'>
          {STATUS_FILTERS.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-lg text-sm capitalize transition ${
                filter === s ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}>{s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className='text-center py-20 text-slate-400'>Loading...</div>
        ) : posts.length === 0 ? (
          <div className='text-center py-20'>
            <p className='text-slate-400 mb-4'>No posts found</p>
          </div>
        ) : (
          <div className='space-y-4'>
            {posts.map(post => (
              <div key={post._id}
                className='bg-slate-900 border border-slate-800 rounded-2xl p-6'>
                <div className='flex justify-between items-start mb-3'>
                  <div>
                    <p className='font-semibold text-white'>{post.topic}</p>
                    <p className='text-slate-400 text-xs mt-0.5'>
                      {new Date(post.createdAt).toLocaleDateString('en-US', {
                        month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit'
                      })}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[post.status]}`}>
                    {post.status}
                  </span>
                </div>
                <p className='text-slate-300 text-sm line-clamp-3 mb-3'>
                  {post.finalContent}
                </p>
                {post.hashtags?.length > 0 && (
                  <div className='flex flex-wrap gap-1 mb-3'>
                    {post.hashtags.slice(0,5).map(t => (
                      <span key={t} className='text-blue-400 text-xs'>{t}</span>
                    ))}
                  </div>
                )}
                {post.status === 'scheduled' && post.scheduledAt && (
                  <p className='text-amber-400 text-xs mb-3'>
                    📅 Scheduled: {new Date(post.scheduledAt).toLocaleString()}
                  </p>
                )}
                <button onClick={() => handleDelete(post._id)}
                  className='text-red-400 hover:text-red-300 text-xs transition'>
                  🗑 Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
