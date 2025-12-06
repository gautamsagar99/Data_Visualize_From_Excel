import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import { DataSet, AnalysisResult } from './types';
import { analyzeData } from './services/geminiService';
import { sampleDataForAI } from './services/dataProcessor';
import { MAX_ROWS_FOR_AI } from './constants';
import { LayoutDashboard, CheckCircle2, ArrowRight } from 'lucide-react';
import { ThemeProvider } from './contexts/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';

const MainApp: React.FC = () => {
  const [data, setData] = useState<DataSet | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDataLoaded = async (uploadedData: DataSet) => {
    setData(uploadedData);
    setIsAnalyzing(true);
    setError(null);

    try {
      const sample = sampleDataForAI(uploadedData, MAX_ROWS_FOR_AI);
      const result = await analyzeData(sample);
      setAnalysis(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during AI analysis.");
      setData(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateData = (newData: DataSet) => {
    setData(newData);
  };

  const handleReset = () => {
    setData(null);
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="min-h-screen font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {!data || !analysis ? (
        // Landing / Upload State
        <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-gray-950 relative overflow-hidden transition-colors duration-300">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-200/30 dark:bg-indigo-900/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-200/30 dark:bg-purple-900/20 rounded-full blur-[120px]" />
            </div>

            {/* Header */}
            <nav className="w-full z-10 px-6 py-6 flex justify-between items-center max-w-7xl mx-auto">
                <div className="flex items-center space-x-2">
                    <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-2 rounded-xl shadow-lg shadow-indigo-500/30">
                        <LayoutDashboard className="w-6 h-6 text-white" />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">InsightGenius</span>
                </div>
                <ThemeToggle />
            </nav>

            <main className="flex-1 flex flex-col items-center justify-center p-6 w-full max-w-7xl mx-auto">
                <div className="text-center max-w-3xl mx-auto mb-12 animate-fade-in">
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 text-xs font-semibold mb-6 border border-indigo-100 dark:border-indigo-800/50">
                        <span className="flex h-2 w-2 relative mr-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                        </span>
                        Powered by Google Gemini 2.5
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-8 tracking-tight leading-tight">
                        Transform Data into <br/>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                            Actionable Insights
                        </span>
                    </h1>
                    <p className="text-lg md:text-xl text-slate-600 dark:text-gray-400 leading-relaxed max-w-2xl mx-auto mb-10">
                        Upload your Excel or CSV file. Our AI instantly cleans, analyzes, and visualizes your data—creating a professional dashboard in seconds.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-8 text-sm font-medium text-slate-500 dark:text-gray-500">
                         <div className="flex items-center"><CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500"/> Instant Analysis</div>
                         <div className="flex items-center"><CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500"/> Natural Language Chat</div>
                         <div className="flex items-center"><CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500"/> Data Cleaning</div>
                    </div>
                </div>
                
                <FileUpload onDataLoaded={handleDataLoaded} isLoading={isAnalyzing} />
                
                {error && (
                    <div className="mt-8 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 text-red-700 dark:text-red-400 rounded-xl max-w-lg text-center animate-fade-in">
                        <p className="font-semibold">Analysis Failed</p>
                        <p className="text-sm opacity-90">{error}</p>
                        <button onClick={() => setError(null)} className="mt-2 text-xs font-bold underline hover:text-red-800 dark:hover:text-red-300">Dismiss</button>
                    </div>
                )}
            </main>
            
             <footer className="py-8 text-center text-slate-400 dark:text-gray-600 text-sm">
                <p>&copy; {new Date().getFullYear()} InsightGenius. Private & Secure Processing.</p>
            </footer>
        </div>
      ) : (
        // Dashboard State
        <Dashboard 
            data={data} 
            analysis={analysis} 
            onReset={handleReset} 
            onUpdateData={handleUpdateData}
        />
      )}
    </div>
  );
};

const App: React.FC = () => {
    return (
        <ThemeProvider>
            <MainApp />
        </ThemeProvider>
    );
}

export default App;