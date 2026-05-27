import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import PostPreviewCard from '../components/PostPreviewCard';
import AgentProgress  from '../components/AgentProgress';
import ScheduleModal  from '../components/ScheduleModal';

const TONES = ['professional','casual','inspirational','educational','storytelling'];

export default function GeneratorPage() {
  const [form, setForm]         = useState({ topic:'', niche:'', keywords:'', tone:'professional' });
  const [loading, setLoading]   = useState(false);
  const [agentStep, setStep]    = useState(0);  // 0=idle 1-4=agents
  const [post, setPost]         = useState(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const navigate = useNavigate();

  const agentLabels = [
    { icon:'🔬', label:'Research Agent', desc:'Analyzing topic & trends...' },
    { icon:'💡', label:'Idea Agent',      desc:'Generating best post idea...' },
    { icon:'✍️', label:'Writer Agent',    desc:'Crafting your post...' },
    { icon:'⚡', label:'Optimizer Agent', desc:'Adding emojis & hashtags...' },
  ];

  const handleGenerate = async () => {
    if (!form.topic.trim()) return toast.error('Please enter a topic');
    setLoading(true);
    setPost(null);
    // Simulate agent steps (real work happens server-side)
    for (let i = 1; i <= 4; i++) {
      setStep(i);
      await new Promise(r => setTimeout(r, 1500));
    }
    try {
      const r = await api.post('/posts/generate', {
        topic:    form.topic,
        niche:    form.niche,
        keywords: form.keywords.split(',').map(k=>k.trim()).filter(Boolean),
        tone:     form.tone
      });
      setPost(r.data.post);
      toast.success('Post generated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed');
    } finally {
      setLoading(false);
      setStep(0);
    }
  };

  const handleRegenerate = async () => {
    if (!post) return;
    setLoading(true);
    setStep(1);
    for (let i = 1; i <= 4; i++) { setStep(i); await new Promise(r=>setTimeout(r,1200)); }
    try {
      const r = await api.post(`/posts/${post._id}/regenerate`);
      setPost(r.data.post);
      toast.success('Regenerated!');
    } catch { toast.error('Regeneration failed'); }
    finally { setLoading(false); setStep(0); }
  };

  const handlePublishNow = async () => {
  if (!post) return;

  const openLinkedIn = (content, hashtags) => {
  const hashtagText = (hashtags || []).join(' ');
  const fullText = hashtagText
    ? `${content}\n\n${hashtagText}`
    : content;

  // LinkedIn share URL with encoded text
  const encoded = encodeURIComponent(fullText);
  const url = `https://www.linkedin.com/feed/?shareActive=true&text=${encoded}`;

  window.open(url, '_blank', 'width=700,height=700');

  toast.success(
    '✅ LinkedIn opened! Your full post is pre-filled. Click Post to publish!',
    { duration: 6000 }
  );
};
  try {
    const r = await api.post(`/posts/${post._id}/publish`);

    if (r.data.fallback) {
      // Backend said use fallback
      openLinkedIn(r.data.content, r.data.hashtags);
    } else {
      // Direct API publish worked
      toast.success('🎉 Published directly to LinkedIn!');
      setPost(prev => ({ ...prev, status: 'published' }));
    }

  } catch (err) {
    const data = err.response?.data;

    // Backend returned fallback flag
    if (data?.fallback) {
      openLinkedIn(
        data.content || post.finalContent,
        data.hashtags || post.hashtags
      );
      return;
    }

    // Any other error — still open LinkedIn
    toast.error(data?.error || 'Could not publish directly');
    openLinkedIn(post.finalContent, post.hashtags);
  }
};

  const handleCopy = () => {
    const text = `${post.finalContent}\n\n${post.hashtags?.join(' ')}`
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className='min-h-screen bg-slate-950 text-white'>
      <nav className='bg-slate-900 border-b border-slate-800 px-8 py-4 flex items-center gap-4'>
        <button onClick={() => navigate('/dashboard')} className='text-slate-400 hover:text-white'>
          ← Back
        </button>
        <h1 className='font-bold text-lg'>Post Generator</h1>
      </nav>

      <div className='max-w-7xl mx-auto px-8 py-10 grid grid-cols-1 lg:grid-cols-2 gap-10'>

        {/* Left: Input */}
        <div>
          <h2 className='text-2xl font-bold mb-6'>Configure Your Post</h2>
          <div className='space-y-4'>
            <div>
              <label className='block text-sm font-medium text-slate-300 mb-1'>
                Topic <span className='text-red-400'>*</span>
              </label>
              <input
                placeholder='e.g. AI in software development'
                value={form.topic}
                onChange={e => setForm({...form, topic: e.target.value})}
                className='w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl
                  text-white placeholder-slate-400 focus:outline-none focus:border-blue-500' />
            </div>
            <div>
              <label className='block text-sm font-medium text-slate-300 mb-1'>Niche</label>
              <input
                placeholder='e.g. Software Engineering, Marketing'
                value={form.niche}
                onChange={e => setForm({...form, niche: e.target.value})}
                className='w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl
                  text-white placeholder-slate-400 focus:outline-none focus:border-blue-500' />
            </div>
            <div>
              <label className='block text-sm font-medium text-slate-300 mb-1'>
                Keywords (comma-separated)
              </label>
              <input
                placeholder='e.g. AI, automation, productivity'
                value={form.keywords}
                onChange={e => setForm({...form, keywords: e.target.value})}
                className='w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl
                  text-white placeholder-slate-400 focus:outline-none focus:border-blue-500' />
            </div>
            <div>
              <label className='block text-sm font-medium text-slate-300 mb-2'>Tone</label>
              <div className='flex flex-wrap gap-2'>
                {TONES.map(t => (
                  <button key={t} onClick={() => setForm({...form, tone: t})}
                    className={`px-4 py-2 rounded-lg text-sm capitalize transition ${
                      form.tone === t
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={handleGenerate} disabled={loading}
              className='w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50
                rounded-xl font-bold text-lg transition mt-2'>
              {loading ? 'Generating...' : '🤖 Generate with AI Agents'}
            </button>
          </div>

          {/* Agent Progress */}
          {loading && <AgentProgress step={agentStep} agents={agentLabels} />}
        </div>

        {/* Right: Preview */}
        <div>
          {post ? (
            <>
              <PostPreviewCard post={post} />
              <div className='grid grid-cols-2 gap-3 mt-4'>
                <button onClick={handleRegenerate} disabled={loading}
                  className='py-3 border border-slate-600 rounded-xl font-semibold
                    hover:bg-slate-800 transition disabled:opacity-50'>
                  🔄 Regenerate
                </button>
                <button onClick={handleCopy}
                  className='py-3 border border-slate-600 rounded-xl font-semibold hover:bg-slate-800'>
                  📋 Copy Post
                </button>
                <button onClick={handlePublishNow}
                  disabled={post.status === 'published'}
                  className='py-3 bg-green-600 hover:bg-green-500 rounded-xl font-semibold
                    disabled:opacity-50 transition'>
                  {post.status === 'published' ? '✅ Published' : '🚀 Post Now'}
                </button>
                <button onClick={() => setShowSchedule(true)}
                  className='py-3 bg-amber-600 hover:bg-amber-500 rounded-xl font-semibold'>
                  📅 Schedule Post
                </button>
                {/* Always-working LinkedIn button */}
                <button
  onClick={() => {
    const fullText = `${post.finalContent}\n\n${(post.hashtags || []).join(' ')}`;
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?text=${encodeURIComponent(fullText)}`,
      '_blank',
      'width=700,height=700'
    );
  }}
  className='w-full mt-2 py-3 rounded-xl font-semibold
    text-white text-sm transition
    bg-blue-700 hover:bg-blue-600'>
  🔗 Open in LinkedIn (Works Always)
</button>
              </div>
            </>
          ) : (
            <div className='h-full flex items-center justify-center border-2 border-dashed
              border-slate-700 rounded-2xl p-12 text-center'>
              <div>
                <div className='text-6xl mb-4'>📝</div>
                <p className='text-slate-400'>
                  Your generated post preview will appear here
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showSchedule && post && (
        <ScheduleModal postId={post._id} onClose={() => setShowSchedule(false)}
          onScheduled={(p) => { setPost(p); setShowSchedule(false); }} />
      )}
    </div>
  );
}
