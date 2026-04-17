import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ScatterChart, Scatter, ZAxis, Legend } from 'recharts';

export default function Cohorts({ data }) {
  const cgpa = data?.cgpa || [];

  // Group by student type
  const studentTypes = [...new Set(cgpa.map(s => s.student_type))];
  const cohortStats = studentTypes.map(type => {
    const typeData = cgpa.filter(s => s.student_type === type && s.regular_cgpa > 0);
    const avgCgpa = typeData.reduce((acc, curr) => acc + curr.regular_cgpa, 0) / typeData.length;
    return {
      name: type,
      avgCgpa: parseFloat(avgCgpa.toFixed(2)),
      count: typeData.length
    };
  });

  // Honors vs Regular Only
  const honorsStudents = cgpa.filter(s => s.honors_cgpa > 0);
  const regularOnly = cgpa.filter(s => s.honors_cgpa === 0);
  
  const honorsComparison = [
    { name: 'Honors Students', avgRegCgpa: honorsStudents.reduce((acc, curr) => acc + curr.regular_cgpa, 0) / (honorsStudents.length || 1) },
    { name: 'Regular Only', avgRegCgpa: regularOnly.reduce((acc, curr) => acc + curr.regular_cgpa, 0) / (regularOnly.length || 1) }
  ].map(d => ({ ...d, avgRegCgpa: parseFloat(d.avgRegCgpa.toFixed(2)) }));

  // Correlation Data (Regular CGPA vs Track CGPA)
  const trackData = cgpa
    .filter(s => s.honors_cgpa > 0 || s.minors_cgpa > 0)
    .map(s => ({
      reg: s.regular_cgpa,
      track: s.honors_cgpa > 0 ? s.honors_cgpa : s.minors_cgpa,
      type: s.honors_cgpa > 0 ? 'Honors' : 'Minors'
    }));

  const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b'];

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Cohort Analysis</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cohortStats.map((c, i) => (
          <div key={c.name} className="glass-card p-6 flex flex-col items-center text-center">
            <div className="text-sm font-bold text-textMuted uppercase mb-2">{c.name}</div>
            <div className="text-3xl font-black text-white mb-1">{c.avgCgpa}</div>
            <div className="text-xs text-textMuted">Average CGPA ({c.count} students)</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Mean CGPA by Cohort */}
        <div className="glass-card">
          <h3 className="text-lg font-semibold mb-6">Performance by Cohort</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cohortStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" tick={{fill: '#94a3b8'}} />
                <YAxis domain={[0, 10]} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="avgCgpa" radius={[4, 4, 0, 0]}>
                  {cohortStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Honors vs Regular Only */}
        <div className="glass-card">
          <h3 className="text-lg font-semibold mb-6">Honors Students Academic Performance</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={honorsComparison} barSize={60}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" tick={{fill: '#94a3b8'}} />
                <YAxis domain={[0, 10]} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="avgRegCgpa" radius={[4, 4, 0, 0]}>
                  <Cell fill="#ec4899" />
                  <Cell fill="#94a3b8" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-4 text-xs text-textMuted text-center">
            Comparison of average Regular CGPA between students enrolled in Honors and those in Regular program only.
          </p>
        </div>
      </div>

      <div className="glass-card">
        <h3 className="text-lg font-semibold mb-6">CGPA Correlation (Regular vs Special Track)</h3>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" dataKey="reg" name="Regular CGPA" unit="" domain={[0, 10]} tick={{fill: '#94a3b8'}} label={{ value: 'Regular CGPA', position: 'bottom', fill: '#94a3b8' }} />
              <YAxis type="number" dataKey="track" name="Track CGPA" unit="" domain={[0, 10]} tick={{fill: '#94a3b8'}} label={{ value: 'Track CGPA', angle: -90, position: 'left', fill: '#94a3b8' }} />
              <ZAxis type="number" range={[60, 60]} />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
              />
              <Legend />
              <Scatter name="Honors" data={trackData.filter(d => d.type === 'Honors')} fill="#ec4899" />
              <Scatter name="Minors" data={trackData.filter(d => d.type === 'Minors')} fill="#10b981" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
