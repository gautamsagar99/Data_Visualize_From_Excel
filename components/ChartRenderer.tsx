import React from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { ChartConfig, DataSet, ChartType } from '../types';
import { COLORS } from '../constants';
import { useTheme } from '../contexts/ThemeContext';

interface ChartRendererProps {
  config: ChartConfig;
  data: DataSet['data'];
}

const ChartRenderer: React.FC<ChartRendererProps> = ({ config, data }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Styles based on theme
  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#334155' : '#e2e8f0';
  const tooltipBg = isDark ? '#1f2937' : '#ffffff';
  const tooltipColor = isDark ? '#f3f4f6' : '#1e293b';
  const tooltipBorder = isDark ? '#374151' : '#e2e8f0';

  const processData = () => {
     // Safety slice for performance
     return data.slice(0, 50); 
  };

  const chartData = processData();

  const renderChart = () => {
    switch (config.type) {
      case ChartType.BAR:
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey={config.xAxisKey} stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip 
                contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  color: tooltipColor, 
                  borderRadius: '12px', 
                  border: `1px solid ${tooltipBorder}`, 
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
                }}
                cursor={{ fill: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}
            />
            <Bar dataKey={config.yAxisKey} fill={config.color || COLORS[0]} radius={[4, 4, 0, 0]} />
          </BarChart>
        );
      case ChartType.LINE:
        return (
          <LineChart data={chartData}>
             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey={config.xAxisKey} stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ backgroundColor: tooltipBg, color: tooltipColor, borderRadius: '12px', border: `1px solid ${tooltipBorder}`, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Line type="monotone" dataKey={config.yAxisKey} stroke={config.color || COLORS[1]} strokeWidth={3} dot={{r: 4, strokeWidth: 0, fill: config.color || COLORS[1]}} activeDot={{ r: 6 }} />
          </LineChart>
        );
      case ChartType.AREA:
        return (
          <AreaChart data={chartData}>
             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey={config.xAxisKey} stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ backgroundColor: tooltipBg, color: tooltipColor, borderRadius: '12px', border: `1px solid ${tooltipBorder}`, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <defs>
              <linearGradient id={`gradient-${config.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={config.color || COLORS[2]} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={config.color || COLORS[2]} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey={config.yAxisKey} stroke={config.color || COLORS[2]} fill={`url(#gradient-${config.id})`} strokeWidth={3} />
          </AreaChart>
        );
       case ChartType.PIE:
        return (
          <PieChart>
            <Tooltip contentStyle={{ backgroundColor: tooltipBg, color: tooltipColor, borderRadius: '12px', border: `1px solid ${tooltipBorder}`, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Legend verticalAlign="bottom" height={36} wrapperStyle={{ color: axisColor }}/>
            <Pie
              data={chartData}
              dataKey={config.yAxisKey}
              nameKey={config.xAxisKey}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              stroke={isDark ? '#1f2937' : '#fff'}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        );
      case ChartType.SCATTER:
         return (
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis type="category" dataKey={config.xAxisKey} name={config.xAxisKey} stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis type="number" dataKey={config.yAxisKey} name={config.yAxisKey} stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: tooltipBg, color: tooltipColor, borderRadius: '12px', border: `1px solid ${tooltipBorder}`, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Scatter name={config.title} data={chartData} fill={config.color || COLORS[4]} />
          </ScatterChart>
         );
      default:
        return <div className="dark:text-white">Unsupported chart type</div>;
    }
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      {renderChart()}
    </ResponsiveContainer>
  );
};

export default ChartRenderer;