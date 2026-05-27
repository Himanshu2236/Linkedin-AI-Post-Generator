import React from 'react';

export default function PostPreviewCard({ post }) {
  const statusBadge = {
    draft:     { text: 'Draft',     bg: 'bg-slate-700 text-slate-300' },
    scheduled: { text: 'Scheduled', bg: 'bg-amber-700 text-amber-200' },
    published: { text: 'Published', bg: 'bg-green-700 text-green-200' },
    failed:    { text: 'Failed',    bg: 'bg-red-700 text-red-200' },
  };
  const badge = statusBadge[post.status] || statusBadge.draft;

  return (
    <div className='bg-white rounded-2xl shadow-xl overflow-hidden'>
      {/* LinkedIn-style header */}
      <div className='p-5 border-b border-gray-100'>
        <div className='flex items-center gap-3 mb-3'>
          <div className='w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800
            rounded-full flex items-center justify-center text-white font-bold text-lg'>
            AI
          </div>
          <div>
            <p className='font-semibold text-gray-900 text-sm'>Your Name</p>
            <p className='text-gray-500 text-xs'>LinkedIn Professional</p>
          </div>
          <span className={`ml-auto px-2.5 py-1 rounded-full text-xs font-medium ${badge.bg}`}>
            {badge.text}
          </span>
        </div>
      </div>

      {/* Post content */}
      <div className='p-5'>
        <p className='text-gray-800 text-sm leading-relaxed whitespace-pre-wrap'>
          {post.finalContent}
        </p>

        {/* Hashtags */}
        {post.hashtags?.length > 0 && (
          <div className='flex flex-wrap gap-1.5 mt-4'>
            {post.hashtags.map(tag => (
              <span key={tag}
                className='text-blue-600 text-xs font-medium hover:underline cursor-pointer'>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer stats */}
      <div className='px-5 py-3 bg-gray-50 border-t border-gray-100 flex gap-6 text-xs text-gray-500'>
        <span>📝 {post.agentOutputs?.optimized?.wordCount || '~150'} words</span>
        <span>✨ {post.agentOutputs?.optimized?.readabilityScore || 'Good'}</span>
        <span>#{(post.hashtags?.length || 0)} hashtags</span>
      </div>
    </div>
  );
}
