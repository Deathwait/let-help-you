import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { calculateGrades } from '../lib/grading';
import { Student } from '../types';

interface ChartsProps {
  students: Student[];
}

const COLORS = ['#22c55e', '#3b82f6', '#eab308', '#f97316', '#ef4444'];
const GRADE_ORDER = ['A', 'B', 'C', 'D', 'F'];

export const GradeDistributionChart = ({ students }: ChartsProps) => {
  const data = useMemo(() => {
    const counts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    students.forEach((s) => {
      const { grade } = calculateGrades(s.scores);
      if (counts[grade] !== undefined) counts[grade]++;
    });
    return GRADE_ORDER.map((g) => ({ name: g, value: counts[g] }));
  }, [students]);

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" axisLine={false} tickLine={false} />
          <YAxis axisLine={false} tickLine={false} />
          <Tooltip 
            cursor={{ fill: 'transparent' }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const SubjectAveragesChart = ({ students }: ChartsProps) => {
  const data = useMemo(() => {
    const subjectStats: Record<string, { total: number; count: number }> = {};
    
    students.forEach((s) => {
      s.scores.forEach((score) => {
        if (!subjectStats[score.subject]) {
          subjectStats[score.subject] = { total: 0, count: 0 };
        }
        subjectStats[score.subject].total += score.score;
        subjectStats[score.subject].count++;
      });
    });

    return Object.entries(subjectStats)
      .map(([name, stats]) => ({
        name,
        average: Math.round(stats.total / stats.count),
      }))
      .sort((a, b) => b.average - a.average);
  }, [students]);

  if (data.length === 0) return (
    <div className="h-[300px] flex items-center justify-center text-slate-400">
      No subject data available
    </div>
  );

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 40 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} />
          <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} />
          <Tooltip 
            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="average" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
