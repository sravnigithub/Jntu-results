import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export default function Overview({ data }) {
  const students = data?.students || [];
  const cgpa = data?.cgpa || [];

  const honorsCount = cgpa.filter(c => c?.honors_cgpa > 0).length;
  const minorsCount = cgpa.filter(c => c?.minors_cgpa > 0).length;
  
  const highestCgpa = cgpa.length > 0 ? Math.max(...cgpa.map(c => c?.regular_cgpa || 0)) : 0;
  const avgCgpa = cgpa.length > 0 
    ? (cgpa.reduce((acc, curr) => acc + (curr?.regular_cgpa || 0), 0) / cgpa.length).toFixed(2) 
    : "0.00";

  const avgPercentage = cgpa.length > 0
    ? (cgpa.reduce((acc, curr) => acc + (curr?.regular_percentage || 0), 0) / cgpa.length).toFixed(2)
    : "0.00";


  // Distribution Data
  const classCount = {};
  cgpa.forEach(c => {
    const dClass = c?.degree_class || 'Unknown';
    classCount[dClass] = (classCount[dClass] || 0) + 1;
  });
  
  const pieData = Object.keys(classCount).map(key => ({
    name: key,
    value: classCount[key]
  }));

  const COLORS = ['#60a5fa', '#f472b6', '#4ade80', '#fbbf24', '#a78bfa'];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Key Statistics</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {[
          { label: 'Total Students', value: students.length, color: 'border-l-secondary' },
          { label: 'Honors', value: honorsCount, color: 'border-l-accent' },
          { label: 'Minors', value: minorsCount, color: 'border-l-primary' },
          { label: 'Highest CGPA', value: highestCgpa.toFixed(2), color: 'border-l-yellow-400' },
          { label: 'Average CGPA', value: avgCgpa, color: 'border-l-purple-400' },
          { label: 'Avg Percentage', value: `${avgPercentage}%`, color: 'border-l-green-400' },
        ].map((metric, i) => (
          <div key={i} className={`glass-card border-l-4 ${metric.color} flex flex-col justify-center items-center text-center p-4`}>
            <div className="text-2xl font-bold text-white mb-1">{metric.value}</div>
            <div className="text-[10px] font-bold text-textMuted uppercase tracking-wider">{metric.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card">
          <h3 className="text-lg font-semibold mb-4">Degree Class Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
