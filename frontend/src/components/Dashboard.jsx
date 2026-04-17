import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import Overview from './Overview';
import Toppers from './Toppers';
import Semesters from './Semesters';
import Subjects from './Subjects';
import Cohorts from './Cohorts';

export default function Dashboard() {
  const [data, setData] = useState({
    students: [],
    cgpa: [],
    semesters: [],
    marks: [],
    examHistory: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const results = await Promise.allSettled([
          axios.get(`${API_BASE_URL}/api/students`),
          axios.get(`${API_BASE_URL}/api/cgpa`),
          axios.get(`${API_BASE_URL}/api/semesters`),
          axios.get(`${API_BASE_URL}/api/marks`),
          axios.get(`${API_BASE_URL}/api/exam-history`)
        ]);
        
        const cleanData = (arr, fields) => {
          if (!Array.isArray(arr)) {
            console.warn("cleanData: expected an array, but received:", typeof arr);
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

        const students = results[0].status === 'fulfilled' ? results[0].value.data : [];
        const cgpa = results[1].status === 'fulfilled' ? cleanData(results[1].value.data, ['regular_cgpa', 'regular_percentage', 'regular_credits_secured', 'regular_credits_registered', 'honors_cgpa', 'minors_cgpa', 'honors_credits_registered', 'honors_credits_secured', 'minors_credits_registered', 'minors_credits_secured']) : [];
        const semesters = results[2].status === 'fulfilled' ? cleanData(results[2].value.data, ['sgpa', 'credits', 'honors_sgpa', 'minors_sgpa']) : [];
        const marks = results[3].status === 'fulfilled' ? cleanData(results[3].value.data, ['grade_points', 'credits']) : [];
        const examHistory = results[4].status === 'fulfilled' ? cleanData(results[4].value.data, ['grade_points']) : [];

        console.log(`Loaded: ${students.length} students, ${cgpa.length} CGPA records, ${semesters.length} semester results`);
        
        setData({
          students,
          cgpa,
          semesters,
          marks,
          examHistory
        });

        if (results.every(r => r.status === 'rejected')) {
          setError("Failed to connect to the server. Please ensure the backend is running.");
        }
      } catch (e) {
        console.error("Critical error loading data:", e);
        setError("A critical error occurred while loading dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const tabs = [
    { name: 'Overview', path: '/dashboard/overview' },
    { name: 'Toppers', path: '/dashboard/toppers' },
    { name: 'Semesters', path: '/dashboard/semesters' },
    { name: 'Subjects', path: '/dashboard/subjects' },
    { name: 'Cohorts', path: '/dashboard/cohorts' }
  ];

  return (
    <div className="space-y-6">
      {/* Sub Navigation */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <NavLink
            key={tab.name}
            to={tab.path}
            className={({ isActive }) =>
              `px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                isActive
                  ? 'bg-white text-background shadow-lg shadow-white/20'
                  : 'bg-surface text-textMuted border border-white/10 hover:bg-surfaceHov hover:text-white'
              }`
            }
          >
            {tab.name}
          </NavLink>
        ))}
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center text-red-500 animate-in fade-in duration-300">
          <p className="font-bold mb-2">Error Loading Dashboard</p>
          <p className="text-sm opacity-80">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-bold hover:bg-red-600 transition-colors"
          >
            Retry Now
          </button>
        </div>
      )}

      {/* Loader */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="animate-in fade-in duration-500">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard/overview" replace />} />
            <Route path="overview" element={<Overview data={data} />} />
            <Route path="toppers" element={<Toppers data={data} />} />
            <Route path="semesters" element={<Semesters data={data} />} />
            <Route path="subjects" element={<Subjects data={data} />} />
            <Route path="cohorts" element={<Cohorts data={data} />} />
            <Route path="*" element={<div className="glass-card">Work in Progress</div>} />
          </Routes>
        </div>
      )}
    </div>
  );
}
