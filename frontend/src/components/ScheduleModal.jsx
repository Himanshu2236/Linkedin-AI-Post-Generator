import React, { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function ScheduleModal({ postId, onClose, onScheduled }) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);

  const minDate = new Date().toISOString().slice(0, 10);

  const handleSchedule = async () => {
    if (!date || !time) return toast.error('Select date and time');
    const scheduledAt = new Date(`${date}T${time}`).toISOString();
    if (new Date(scheduledAt) <= new Date())
      return toast.error('Must be in the future');
    setLoading(true);
    try {
      const r = await api.post(`/posts/${postId}/schedule`, { scheduledAt });
      toast.success('Post scheduled!');
      onScheduled(r.data.post);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Scheduling failed');
    } finally { setLoading(false); }
  };

  return (
    <div className='fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4'>
      <div className='bg-slate-900 border border-slate-700 rounded-2xl p-8 w-full max-w-md'>
        <h2 className='text-xl font-bold text-white mb-6'>📅 Schedule Post</h2>
        <div className='space-y-4'>
          <div>
            <label className='block text-sm text-slate-300 mb-1'>Date</label>
            <input type='date' min={minDate} value={date}
              onChange={e => setDate(e.target.value)}
              className='w-full px-4 py-3 bg-slate-800 border border-slate-700
                rounded-xl text-white focus:outline-none focus:border-blue-500' />
          </div>
          <div>
            <label className='block text-sm text-slate-300 mb-1'>Time</label>
            <input type='time' value={time}
              onChange={e => setTime(e.target.value)}
              className='w-full px-4 py-3 bg-slate-800 border border-slate-700
                rounded-xl text-white focus:outline-none focus:border-blue-500' />
          </div>
          <div className='flex gap-3 mt-2'>
            <button onClick={onClose}
              className='flex-1 py-3 border border-slate-600 rounded-xl text-slate-300
                hover:bg-slate-800'>Cancel</button>
            <button onClick={handleSchedule} disabled={loading}
              className='flex-1 py-3 bg-amber-600 hover:bg-amber-500 disabled:opacity-50
                rounded-xl font-semibold text-white'>
              {loading ? 'Scheduling...' : 'Schedule'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
