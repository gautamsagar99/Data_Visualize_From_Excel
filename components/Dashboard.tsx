import React, { useState } from 'react';
import { DataSet, AnalysisResult } from '../types';
import ChartRenderer from './ChartRenderer';
import ChatAssistant from './ChatAssistant';
import { ThemeToggle } from './ThemeToggle';
import { LayoutDashboard, Lightbulb, TrendingUp, TrendingDown, Minus, BarChart3, FileSpreadsheet, MessageSquare, Sparkles } from './ui/Icons';

interface DashboardProps {
  data: DataSet;
  analysis: AnalysisResult;
  onReset: () => void;
  onUpdateData: (newData: DataSet) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, analysis, onReset, onUpdateData }) => {
  const [showChat, setShowChat] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex flex-col relative overflow-hidden transition-colors duration-300">
      {/* Navbar */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-slate-200 dark:border-gray-800 sticky top-0 z-30 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-500/30">
                <LayoutDashboard className="w-5 h-5 text-white" />
             </div>
             <div>
                <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">InsightGenius</h1>
                <p className="text-xs text-slate-500 dark:text-gray-400 hidden sm:block">
                    {data.fileName} • {data.data.length} Rows
                </p>
             </div>
          </div>
          <div className="flex items-center space-x-3">
            <ThemeToggle />
            <button 
                onClick={() => setShowChat(!showChat)}
                className={`
                    flex items-center space-x-2 px-4 py-2 rounded-xl transition-all border
                    ${showChat 
                        ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300' 
                        : 'bg-white dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:border-indigo-300 dark:hover:border-indigo-600 hover:text-indigo-600 dark:hover:text-indigo-400'
                    }
                `}
            >
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">Ask AI</span>
            </button>
            <button 
                onClick={onReset}
                className="text-sm font-medium text-slate-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 px-4 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
                Upload New
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Summary Section */}
        <div className="mb-8 animate-fade-in">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-3">Executive Summary</h2>
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm leading-relaxed text-slate-600 dark:text-gray-300">
            {analysis.summary}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {analysis.keyMetrics.map((metric, idx) => (
            <div key={idx} className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm hover:shadow-lg dark:hover:shadow-gray-800/50 transition-all duration-300 group">
              <p className="text-sm font-medium text-slate-500 dark:text-gray-400 mb-1">{metric.label}</p>
              <div className="flex items-end justify-between">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {metric.value}
                </h3>
                {metric.trend && (
                  <div className={`flex items-center text-sm font-medium px-2 py-1 rounded-full ${
                    metric.trend === 'up' ? 'text-emerald-700 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                    metric.trend === 'down' ? 'text-red-700 bg-red-50 dark:bg-red-900/30 dark:text-red-400' : 
                    'text-slate-700 bg-slate-50 dark:bg-gray-800 dark:text-gray-300'
                  }`}>
                    {metric.trend === 'up' && <TrendingUp className="w-4 h-4 mr-1" />}
                    {metric.trend === 'down' && <TrendingDown className="w-4 h-4 mr-1" />}
                    {metric.trend === 'neutral' && <Minus className="w-4 h-4 mr-1" />}
                    {metric.trendValue || ''}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - Charts */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400" />
                    Visualizations
                </h2>
            </div>
            
            <div className="grid grid-cols-1 gap-8">
                {analysis.charts.map((chart, idx) => (
                    <div key={idx} className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm">
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">{chart.title}</h3>
                            <p className="text-sm text-slate-500 dark:text-gray-400">{chart.description}</p>
                        </div>
                        <div className="h-80 w-full">
                            <ChartRenderer config={chart} data={data.data} />
                        </div>
                    </div>
                ))}
            </div>
          </div>

          {/* Sidebar - Deep Insights */}
          <div className="space-y-8">
             <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center">
                    <Lightbulb className="w-5 h-5 mr-2 text-amber-500" />
                    Key Insights
                </h2>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden sticky top-24">
                <div className="p-6 space-y-6">
                    {analysis.insights.map((insight, idx) => (
                        <div key={idx} className="flex gap-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                                {idx + 1}
                            </div>
                            <p className="text-slate-600 dark:text-gray-300 text-sm leading-relaxed pt-1">
                                {insight}
                            </p>
                        </div>
                    ))}
                </div>
                <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 border-t border-indigo-100 dark:border-indigo-800/50">
                    <p className="text-xs text-indigo-800 dark:text-indigo-300 font-medium flex items-center justify-center">
                        <FileSpreadsheet className="w-4 h-4 mr-2" />
                        Generated based on {data.data.length} rows of data
                    </p>
                </div>
            </div>
          </div>
        </div>
      </main>

      {/* Chat Assistant Overlay */}
      {showChat && (
        <ChatAssistant 
            dataset={data} 
            onUpdateData={onUpdateData}
            onClose={() => setShowChat(false)} 
        />
      )}
    </div>
  );
};

export default Dashboard;