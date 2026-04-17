import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Search, MapPin, Phone, Calendar, Heart, ShieldAlert, CheckCircle2, Trophy } from 'lucide-react';

export default function Individual() {
  const [students, setStudents] = useState([]);
  const [allCgpa, setAllCgpa] = useState([]);
  const [selectedRoll, setSelectedRoll] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [marks, setMarks] = useState([]);
  const [selectedSem, setSelectedSem] = useState('');

  // Initial load: List of students and global CGPA for ranking
  useEffect(() => {
    const fetchInit = async () => {
      try {
        const [sRes, cRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/students`),
          axios.get(`${API_BASE_URL}/api/cgpa`)
        ]);
        setStudents(sRes.data);
        setAllCgpa(cleanData(cRes.data, ['regular_cgpa', 'regular_percentage']));
      } catch (e) {
        console.error("Error fetching initial data:", e);
      }
    };
    fetchInit();
  }, []);

  const cleanData = (arr, fields) => {
    if (!Array.isArray(arr)) {
      console.warn("cleanData: expected array, received:", typeof arr);
      return [];
    }
    return arr.map(item => {
      if (!item || typeof item !== 'object') return {};
      const newItem = { ...item };
      fields.forEach(f => {
        if (newItem[f] === 'NA' || newItem[f] === null || newItem[f] === undefined) {
          newItem[f] = 0;
        } else if (typeof newItem[f] === 'string') {
          const parsed = parseFloat(newItem[f]);
          newItem[f] = isNaN(parsed) ? 0 : parsed;
        }
      });
      return newItem;
    });
  };

  // Fetch student details when a roll number is selected
  useEffect(() => {
    if (!selectedRoll) return;

    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE_URL}/api/students/${selectedRoll}`);
        const cleaned = {
          ...res.data,
          student: res.data.student,
          cgpa: cleanData([res.data.cgpa], ['regular_cgpa', 'regular_percentage', 'honors_cgpa', 'minors_cgpa'])[0],
          semesters: cleanData(res.data.semesters, ['sgpa', 'credits', 'honors_sgpa', 'minors_sgpa']),
          history: cleanData(res.data.history, ['grade_points', 'credits'])
        };
        setDetails(cleaned);
        if (cleaned.semesters.length > 0) {
          setSelectedSem(cleaned.semesters[cleaned.semesters.length - 1].semester);
        }
      } catch (e) {
        console.error("Error fetching student details:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [selectedRoll]);

  // Fetch marks for selected semester
  useEffect(() => {
    if (!selectedRoll || !selectedSem) return;

    const fetchMarks = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/students/${selectedRoll}/marks/${selectedSem}`);
        setMarks(cleanData(res.data, ['grade_points', 'credits']));
      } catch (e) {
        console.error("Error fetching marks:", e);
      }
    };
    fetchMarks();
  }, [selectedRoll, selectedSem]);

  const filteredStudents = students.filter(s => 
    s.hall_ticket.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 10);

  if (loading && !details) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Calculate Rank
  let rankInfo = { rank: '-', percentile: '-' };
  if (details && allCgpa.length > 0) {
    const sorted = [...allCgpa].sort((a, b) => b.regular_cgpa - a.regular_cgpa);
    const index = sorted.findIndex(s => s.hall_ticket === selectedRoll);
    if (index !== -1) {
      const rank = index + 1;
      const percentile = ((allCgpa.length - rank + 1) / allCgpa.length * 100).toFixed(1);
      rankInfo = { rank, percentile };
    }
  }


  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Search Bar */}
      <div className="relative group max-w-2xl mx-auto">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-textMuted group-focus-within:text-primary transition-colors">
          <Search size={20} />
        </div>
        <input 
          type="text"
          placeholder="Search by Roll Number or Name..."
          className="w-full bg-surface border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 shadow-2xl transition-all"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && !selectedRoll && (
          <div className="absolute w-full mt-2 bg-slate-900 border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50">
            {filteredStudents.map(s => (
              <button
                key={s.hall_ticket}
                className="w-full px-4 py-3 text-left hover:bg-white/5 transition-colors flex justify-between items-center"
                onClick={() => {
                  setSelectedRoll(s.hall_ticket);
                  setSearchQuery('');
                }}
              >
                <div>
                  <div className="font-bold text-white">{s.full_name}</div>
                  <div className="text-xs text-textMuted">{s.hall_ticket}</div>
                </div>
                <div className="text-xs font-bold text-primary uppercase">{s.branch}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {!details ? (
        <div className="text-center py-20 text-textMuted">
          Please select a student to view their profile.
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-8">
          {/* Profile Header */}
          <div className="glass-card p-8 flex flex-col lg:flex-row gap-8 items-center lg:items-start text-center lg:text-left">
            <div className="relative">
              <div className="w-48 h-56 rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl">
                <img 
                  src={`${API_BASE_URL}/api/students/${selectedRoll}/photo`} 
                  alt={details.student.full_name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/150x180.png?text=No+Photo'; }}
                />
              </div>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-secondary px-4 py-1 rounded-full text-[10px] font-black uppercase text-white shadow-xl whitespace-nowrap">
                {details.student.student_type}
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <h1 className="text-4xl font-black text-white mb-1">{details.student.full_name}</h1>
                <p className="text-lg text-primary font-bold">{details.student.branch}</p>
                <p className="text-sm text-textMuted">{selectedRoll}</p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-white/5">
                {[
                  { icon: <Calendar size={16} />, label: 'DOB', value: details.student.dob },
                  { icon: <Heart size={16} />, label: 'Blood Group', value: details.student.blood_group },
                  { icon: <Phone size={16} />, label: 'Phone', value: details.student.phone || '-' },
                  { icon: <MapPin size={16} />, label: 'Address', value: details.student.address || '-' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <div className="text-primary">{item.icon}</div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-textMuted">{item.label}</div>
                      <div className="text-white font-medium truncate max-w-[150px]">{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 justify-center items-center lg:items-end">
              <div className="glass-card bg-primary/10 border-primary/20 p-4 text-center min-w-[140px]">
                <div className="text-3xl font-black text-primary">{details.cgpa?.regular_cgpa?.toFixed(2) || '0.00'}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-primary/80">Current CGPA</div>
              </div>
              <div className="flex gap-2">
                <div className="glass-card p-3 text-center">
                  <div className="text-lg font-bold text-white">#{rankInfo.rank}</div>
                  <div className="text-[8px] font-bold uppercase text-textMuted tracking-widest">Rank</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {/* Performance Trend */}
            <div className="glass-card h-[400px]">
              <div className="flex justify-between items-center mb-6 px-4 pt-4">
                <h3 className="text-lg font-bold text-white">Academic Progress</h3>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary"></div>
                    <span className="text-xs text-textMuted">SGPA</span>
                  </div>
                </div>
              </div>
              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={details.semesters}>
                    <defs>
                      <linearGradient id="colorSgpa" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="semester" tick={{fill: '#94a3b8', fontSize: 12}} />
                    <YAxis domain={[0, 10]} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
                    />
                    <Area type="monotone" dataKey="sgpa" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorSgpa)" dot={{r: 6, fill: '#6366f1', strokeWidth: 2, stroke: '#fff'}} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Semester Detail Selector */}
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Trophy size={24} className="text-yellow-400" />
                Semester Results
              </h2>
              <div className="flex gap-2 bg-surface/50 p-1 rounded-xl border border-white/5 overflow-x-auto">
                {details.semesters.map(s => (
                  <button
                    key={s.semester}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      selectedSem === s.semester 
                        ? 'bg-white text-background shadow-lg' 
                        : 'text-textMuted hover:text-white hover:bg-white/5'
                    }`}
                    onClick={() => setSelectedSem(s.semester)}
                  >
                    {s.semester}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white/5 border-b border-white/5">
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-textMuted">Subject</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-textMuted text-center">Grade</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-textMuted text-center">Points</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-textMuted text-center">Credits</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-textMuted text-right">Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {marks.map((m, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-white">{m.subject_name}</div>
                        <div className="text-xs text-textMuted">{m.subject_code}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 rounded text-[10px] font-black ${
                          m.grade === 'F' ? 'bg-red-500/20 text-red-500' : 'bg-primary/20 text-primary'
                        }`}>{m.grade}</span>
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-bold text-white">{m.grade_points}</td>
                      <td className="px-6 py-4 text-center text-sm text-textMuted">{m.credits}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-[10px] font-bold text-textMuted uppercase bg-white/5 px-2 py-1 rounded">
                          {m.subject_type}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {marks.length === 0 && (
                <div className="py-10 text-center text-textMuted text-sm">No subject records found for this semester.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
