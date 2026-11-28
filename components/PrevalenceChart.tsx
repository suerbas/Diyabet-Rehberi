import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';

/* Home page bar chart: adult diabetes prevalence in Türkiye (loaded lazily from Hero) */
const prevalenceData = [
  { name: 'TURDEP-I (1997)', value: 7.2, source: 'Ulusal tarama' },
  { name: 'TURDEP-II (2010)', value: 13.7, source: 'Ulusal tarama' },
  { name: 'IDF Atlası (2024)', value: 16.5, source: 'Model tahmini' },
];

const fmtPct = (v: number) => `%${String(v).replace('.', ',')}`;

// Two-line axis label ("TURDEP-II" / "(2010)") so all three fit on a 360px screen
const AxisTick: React.FC<{ x?: number; y?: number; payload?: { value: string } }> = ({ x = 0, y = 0, payload }) => {
  const [head, tail] = (payload?.value ?? '').split(' (');
  return (
    <text x={x} y={y + 14} textAnchor="middle" fill="#0a0a0a" fontSize={11} fontFamily="Space Mono, monospace">
      <tspan x={x}>{head}</tspan>
      {tail && <tspan x={x} dy={14}>({tail}</tspan>}
    </text>
  );
};

const PrevalenceChart: React.FC = () => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={prevalenceData} margin={{ top: 24, right: 4, left: -16, bottom: 14 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#d4d0c4" vertical={false} />
      <XAxis dataKey="name" stroke="#0a0a0a" strokeWidth={2} tick={<AxisTick />} tickLine={false} interval={0} />
      <YAxis stroke="#0a0a0a" tick={{ fontSize: 11, fill: '#0a0a0a' }} tickFormatter={v => `%${v}`} domain={[0, 20]} tickLine={false} axisLine={false} />
      <Tooltip
        formatter={(v: number, _n, item) => [fmtPct(v), item.payload.source]}
        contentStyle={{ backgroundColor: '#fff', border: '3px solid #0a0a0a', borderRadius: 0, color: '#0a0a0a', boxShadow: '4px 4px 0 #0a0a0a' }}
        cursor={{ fill: 'rgba(10,10,10,0.05)' }}
      />
      <Bar dataKey="value" stroke="#0a0a0a" strokeWidth={3} maxBarSize={88} animationDuration={900} animationEasing="ease-out">
        {prevalenceData.map((d, i) => (
          <Cell key={d.name} fill={i === 2 ? '#ff5a47' : '#ffe500'} />
        ))}
        <LabelList dataKey="value" position="top" formatter={(v: number) => fmtPct(v)} style={{ fill: '#0a0a0a', fontSize: 13, fontWeight: 800 }} />
      </Bar>
    </BarChart>
  </ResponsiveContainer>
);

export default PrevalenceChart;
