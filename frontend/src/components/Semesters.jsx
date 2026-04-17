import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend, AreaChart, Area, Cell } from 'recharts';

export default function Semesters({ data }) {
  const semesters = data?.semesters || [];
  const marks = data?.marks || [];
  const uniqueSemesters = [...new Set(semesters.map(s => s?.semester))].filter(Boolean).sort();
  const [selectedSem, setSelectedSem] = useState('');

  useEffect(() => {
    console.log("Semesters received in component:", semesters.length);
    if (uniqueSemesters.length > 0 && !selectedSem) {
      console.log("Setting default semester to:", uniqueSemesters[0]);
      setSelectedSem(uniqueSemesters[0]);
    }
  }, [uniqueSemesters, semesters, selectedSem]);

  const filteredSemData = semesters
    .filter(s => s && s.semester === selectedSem)
    .sort((a, b) => b.sgpa - a.sgpa);

  // Grade breakdown for selected semester
  const gradeCounts = {};
  if (Array.isArray(marks)) {
    marks
      .filter(m => m && m.semester === selectedSem && m.grade !== 'CMP')
      .forEach(m => {
        gradeCounts[m.grade] = (gradeCounts[m.grade] || 0) + 1;
      });
  }

  const gradeChartData = Object.keys(gradeCounts)
    .map(g => ({ name: g, count: gradeCounts[g] }))
    .sort((a, b) => a.name.localeCompare(b.name));

  // Overall Trends
  const semesterStats = uniqueSemesters.map(sem => {
    const semData = semesters.filter(s => s?.semester === sem);
    const validSgpas = semData
      .map(s => parseFloat(s?.sgpa))
      .filter(sgpa => !isNaN(sgpa) && sgpa > 0);

    const mean = validSgpas.length > 0 ? validSgpas.reduce((a, b) => a + b, 0) / validSgpas.length : 0;
    const sorted = [...validSgpas].sort((a, b) => a - b);
    const median = sorted.length > 0 ? sorted[Math.floor(sorted.length / 2)] : 0;
    const std = validSgpas.length > 0 
      ? Math.sqrt(validSgpas.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / validSgpas.length) 
      : 0;
    
    // Final check for safe numbers
    const safeMean = isNaN(mean) ? 0 : mean;
    const safeMedian = isNaN(median) ? 0 : median;
    const safeStd = isNaN(std) ? 0 : std;
    
    return {
      semester: sem,
      mean: parseFloat(safeMean.toFixed(2)),
      median: parseFloat(safeMedian.toFixed(2)),
      std: parseFloat(safeStd.toFixed(2)),
      count: validSgpas.length
    };
  });

  const GRADE_COLORS = {
    'O': '#2ecc71', 'A+': '#27ae60', 'A': '#3498db', 
    'B+': '#5dade2', 'B': '#f39c12', 'C': '#e67e22', 
    'D': '#e74c3c', 'F': '#c0392b', 'Ab': '#94a3b8'
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Semester-Wise Performance</h2>
        <select 
          value={selectedSem} 
          onChange={(e) => setSelectedSem(e.target.value)}
          className="bg-surface border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {uniqueSemesters.map(sem => <option key={sem} value={sem}>{sem}</option>)}
        </select>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">Rank</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">Name</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">SGPA</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">Credits</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-textMuted">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredSemData.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-20 text-center text-textMuted">
                    No student records found for semester {selectedSem}.
                  </td>
                </tr>
              ) : (
                filteredSemData.map((s, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-4 text-sm font-medium text-white">{i + 1}</td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-bold text-white">{s.full_name}</div>
                      <div className="text-xs text-textMuted">{s.hall_ticket}</div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="px-2 py-1 bg-primary/20 text-primary rounded text-xs font-bold">
                        {s.sgpa?.toFixed(2) || '0.00'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center text-sm text-textMuted">
                      {s.credits}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${
                        s.status === 'PASSED' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Grade Distribution for selected sem */}
        <div className="glass-card">
          <h3 className="text-lg font-semibold mb-6">Grade Distribution ({selectedSem})</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" tick={{fill: '#94a3b8'}} />
                <YAxis tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="count">
                  {gradeChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={GRADE_COLORS[entry.name] || '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Avg vs Median Trend */}
        <div className="glass-card">
          <h3 className="text-lg font-semibold mb-6">Average vs Median Trend</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={semesterStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="semester" tick={{fill: '#94a3b8'}} />
                <YAxis domain={[0, 10]} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Legend />
                <Line type="monotone" dataKey="mean" stroke="#6366f1" strokeWidth={3} name="Average" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="median" stroke="#ec4899" strokeWidth={2} name="Median" strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-card">
        <h3 className="text-lg font-semibold mb-6">Standard Deviation (Performance Spread)</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={semesterStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="semester" tick={{fill: '#94a3b8'}} />
              <YAxis tick={{fill: '#94a3b8'}} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
              />
              <Area type="monotone" dataKey="std" stroke="#3b82f6" fill="url(#colorStd)" name="Std Dev" />
              <defs>
                <linearGradient id="colorStd" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
