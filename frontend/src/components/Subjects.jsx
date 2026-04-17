import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

export default function Subjects({ data }) {
  const examHistory = data?.examHistory || [];

  const isPureSubject = (name) => {
    if (!name) return false;
    const uName = name.toUpperCase();
    const excludeTerms = [
      'LAB', 'LABORATORY', 'PROJECT', 'INTERNSHIP', 'SEMINAR', 'WORKSHOP', 'MINI', 
      'TERM PAPER', 'COMPREHENSIVE',
      'ENVIRONMENTAL SCIENCE', 'CONSTITUTION OF INDIA', 
      'PROFESSIONAL ETHICS AND HUMAN VALUES', 
      'INTELLECTUAL PROPERTY RIGHTS AND PATENTS'
    ];
    return !excludeTerms.some(term => uName.includes(term));
  };

  const subjectStats = {};
  examHistory.forEach(eh => {
    if (!isPureSubject(eh.subject_name)) return;
    
    if (!subjectStats[eh.subject_name]) {
      subjectStats[eh.subject_name] = { 
        name: eh.subject_name, 
        total: 0, 
        failures: 0, 
        sumGpa: 0,
        type: eh.subject_type
      };
    }
    
    const stats = subjectStats[eh.subject_name];
    stats.total += 1;
    stats.sumGpa += eh.grade_points || 0;
    if (['F', 'Ab', 'ABSENT'].includes(eh.grade) || (eh.grade_points === 0)) {
      stats.failures += 1;
    }
  });

  const processedStats = Object.values(subjectStats)
    .filter(s => s.total >= 5)
    .map(s => ({
      ...s,
      failRate: (s.failures / s.total) * 100,
      avgGpa: s.sumGpa / s.total
    }));

  const hardestSubjects = [...processedStats]
    .sort((a, b) => b.failRate - a.failRate)
    .slice(0, 10);

  const easiestSubjects = [...processedStats]
    .sort((a, b) => b.avgGpa - a.avgGpa)
    .slice(0, 10);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Subject-Wise Analysis</h2>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Hardest Subjects */}
        <div className="glass-card">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            Hardest Subjects (Highest Failure Rate)
          </h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hardestSubjects} layout="vertical" margin={{ left: 20, right: 40 }}>
                <XAxis type="number" unit="%" domain={[0, 100]} hide />
                <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  formatter={(value) => `${value.toFixed(1)}%`}
                />
                <Bar dataKey="failRate" fill="#ef4444" radius={[0, 4, 4, 0]}>
                  {hardestSubjects.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`rgba(239, 68, 68, ${1 - index/15})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-textMuted border-b border-white/5">
                  <th className="pb-2 px-2">Subject</th>
                  <th className="pb-2 px-2 text-right">Fail Rate</th>
                  <th className="pb-2 px-2 text-right">Attempts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {hardestSubjects.map(s => (
                  <tr key={s.name} className="hover:bg-white/5">
                    <td className="py-2 px-2 text-white font-medium truncate max-w-[200px]">{s.name}</td>
                    <td className="py-2 px-2 text-right text-red-400 font-bold">{s.failRate.toFixed(1)}%</td>
                    <td className="py-2 px-2 text-right text-textMuted">{s.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Easiest Subjects */}
        <div className="glass-card">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Easiest Subjects (Highest Avg CGPA)
          </h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={easiestSubjects} layout="vertical" margin={{ left: 20, right: 40 }}>
                <XAxis type="number" domain={[0, 10]} hide />
                <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  formatter={(value) => value.toFixed(2)}
                />
                <Bar dataKey="avgGpa" fill="#22c55e" radius={[0, 4, 4, 0]}>
                  {easiestSubjects.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`rgba(34, 197, 94, ${1 - index/15})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-textMuted border-b border-white/5">
                  <th className="pb-2 px-2">Subject</th>
                  <th className="pb-2 px-2 text-right">Avg GPA</th>
                  <th className="pb-2 px-2 text-right">Attempts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {easiestSubjects.map(s => (
                  <tr key={s.name} className="hover:bg-white/5">
                    <td className="py-2 px-2 text-white font-medium truncate max-w-[200px]">{s.name}</td>
                    <td className="py-2 px-2 text-right text-green-400 font-bold">{s.avgGpa.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right text-textMuted">{s.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
