import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Toppers({ data }) {
  const students = data?.students || [];
  const cgpa = data?.cgpa || [];
  const semesters = data?.semesters || [];

  const [limit, setLimit] = useState(10);

  // Overall Toppers
  const topStudents = [...cgpa]
    .sort((a, b) => (b?.regular_cgpa || 0) - (a?.regular_cgpa || 0))
    .slice(0, limit);

  const chartData = topStudents.map(s => ({
    name: s.full_name,
    cgpa: s.regular_cgpa,
    roll: s.hall_ticket
  }));

  // Semester Toppers
  const semesterGroups = {};
  semesters.forEach(s => {
    const sgpa = parseFloat(s.sgpa) || 0;
    if (sgpa > 0) {
      if (!semesterGroups[s.semester] || sgpa > semesterGroups[s.semester].sgpa) {
        semesterGroups[s.semester] = { ...s, sgpa };
      }
    }
  });

  const semToppers = Object.values(semesterGroups).sort((a, b) => a.semester.localeCompare(b.semester));

  // Consistent Performers
  const studentStats = {};
  semesters.forEach(s => {
    const sgpa = parseFloat(s.sgpa) || 0;
    if (sgpa > 0) {
      if (!studentStats[s.hall_ticket]) {
        studentStats[s.hall_ticket] = { hall_ticket: s.hall_ticket, sgpas: [], name: s.full_name };
      }
      studentStats[s.hall_ticket].sgpas.push(sgpa);
    }
  });

  const consistent = Object.values(studentStats)
    .map(s => {
      const mean = s.sgpas.reduce((a, b) => a + b, 0) / s.sgpas.length;
      const std = Math.sqrt(s.sgpas.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / s.sgpas.length);
      return { ...s, mean, std };
    })
    .filter(s => s.mean >= 7.5 && s.sgpas.length > 1)
    .sort((a, b) => a.std - b.std)
    .slice(0, 10);

  return (
    <div className="space-y-8">
      {/* Top Students Header */}
      <div className="flex items-center gap-4">
        <h2 className="text-2xl font-bold">Top</h2>
        <input 
          type="number" 
          value={limit} 
          onChange={(e) => setLimit(parseInt(e.target.value) || 1)}
          className="w-20 bg-surface border border-white/10 rounded-lg px-3 py-1 text-white text-center focus:outline-none focus:ring-2 focus:ring-primary/50"
          min="1"
        />
        <h2 className="text-2xl font-bold">Students</h2>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Table View */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 bg-white/5">
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">S.No</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">Name</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">CGPA</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">Credits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {topStudents.map((s, i) => (
                  <tr key={s.hall_ticket} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-4 text-sm font-medium text-textMuted">{i + 1}</td>
                    <td className="px-4 py-4 text-sm font-bold text-white">
                      <div>{s.full_name}</div>
                      <div className="text-xs font-normal text-textMuted">{s.hall_ticket}</div>
                    </td>
                    <td className="px-4 py-4 text-sm font-bold text-primary">{s.regular_cgpa.toFixed(2)}</td>
                    <td className="px-4 py-4 text-sm text-textMuted">{s.regular_credits_secured}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Chart View */}
        <div className="glass-card flex flex-col h-[400px]">
          <h3 className="text-lg font-semibold mb-4 px-2">CGPA Comparison</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 30, top: 10, bottom: 10 }}>
                <XAxis type="number" hide domain={[0, 10]} />
                <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="cgpa" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`rgba(96, 165, 250, ${1 - index/limit})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <hr className="border-white/5" />

      {/* Semester Toppers */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Semester Toppers</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {semToppers.map((s) => (
            <div key={s.semester} className="glass-card border-l-4 border-l-accent p-4 group hover:bg-white/5 transition-all">
              <div className="flex justify-between items-start mb-2">
                <div className="text-xs font-bold text-accent uppercase tracking-widest">{s.semester}</div>
                <div className="text-xl font-black text-white">{s.sgpa.toFixed(2)}</div>
              </div>
              <div className="text-sm font-bold text-white truncate">{s.full_name}</div>
              <div className="text-xs text-textMuted">{s.hall_ticket}</div>
            </div>
          ))}
        </div>
      </div>

      <hr className="border-white/5" />

      {/* Consistent Performers */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Most Consistent Performers</h2>
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">Name</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">Avg SGPA</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">Std Dev</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {consistent.map((s) => (
                <tr key={s.hall_ticket} className="hover:bg-white/5">
                  <td className="px-4 py-4 text-sm">
                    <div className="font-bold text-white">{s.name}</div>
                    <div className="text-xs text-textMuted">{s.hall_ticket}</div>
                  </td>
                  <td className="px-4 py-4 text-sm font-bold text-white">{s.mean.toFixed(2)}</td>
                  <td className="px-4 py-4 text-sm text-accent font-semibold">{s.std.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
