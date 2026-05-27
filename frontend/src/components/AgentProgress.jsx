import React from 'react';

export default function AgentProgress({ step, agents }) {
  return (
    <div className='mt-6 bg-slate-900 border border-slate-800 rounded-2xl p-5'>
      <p className='text-sm font-semibold text-slate-300 mb-4'>🤖 Running AI Agents...</p>
      <div className='space-y-3'>
        {agents.map((agent, i) => {
          const agentNum = i + 1;
          const isActive  = step === agentNum;
          const isDone    = step > agentNum;
          return (
            <div key={i} className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-all ${
              isActive ? 'bg-blue-900/40 border border-blue-600/50' :
              isDone   ? 'bg-green-900/20 border border-green-800/30' :
                         'bg-slate-800/50 border border-transparent opacity-50'
            }`}>
              <span className='text-xl'>{isDone ? '✅' : isActive ? '⏳' : agent.icon}</span>
              <div>
                <p className={`text-sm font-semibold ${isActive ? 'text-blue-300' : isDone ? 'text-green-300' : 'text-slate-400'}`}>
                  {agent.label}
                </p>
                {isActive && <p className='text-xs text-slate-400 mt-0.5'>{agent.desc}</p>}
              </div>
              {isActive && (
                <div className='ml-auto flex gap-1'>
                  {[0,1,2].map(j => (
                    <div key={j} className='w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce'
                      style={{ animationDelay: `${j * 0.15}s` }} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
