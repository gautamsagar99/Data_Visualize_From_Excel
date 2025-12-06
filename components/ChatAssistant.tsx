import React, { useState, useRef, useEffect } from 'react';
import { DataSet, ChatMessage } from '../types';
import { processDataQuery } from '../services/geminiService';
import { sampleDataForAI, exportToExcel } from '../services/dataProcessor';
import { Send, X, Bot, Loader2, Download, Sparkles } from './ui/Icons';

interface ChatAssistantProps {
    dataset: DataSet;
    onUpdateData: (newData: DataSet) => void;
    onClose: () => void;
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ dataset, onUpdateData, onClose }) => {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'welcome',
            role: 'ai',
            content: "Hi! I'm your data assistant. Ask me questions about your data, or tell me to clean/filter specific rows (e.g., 'Remove rows where Age is empty').",
            timestamp: Date.now()
        }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            // Prepare context
            const sample = sampleDataForAI(dataset, 20); 
            const response = await processDataQuery(sample, userMsg.content);

            if (response.type === 'modification' && response.code) {
                try {
                    // eslint-disable-next-line no-new-func
                    const filterFn = new Function('row', `return ${response.code}`);
                    
                    const originalCount = dataset.data.length;
                    const newData = dataset.data.filter((row) => {
                        try {
                            return filterFn(row);
                        } catch (e) {
                            return false; 
                        }
                    });

                    const removedCount = originalCount - newData.length;

                    if (removedCount > 0) {
                        onUpdateData({
                            ...dataset,
                            data: newData
                        });
                        
                        setMessages(prev => [...prev, {
                            id: Date.now().toString(),
                            role: 'ai',
                            content: `${response.content} (Removed ${removedCount} rows)`,
                            isAction: true,
                            timestamp: Date.now()
                        }]);
                    } else {
                        setMessages(prev => [...prev, {
                            id: Date.now().toString(),
                            role: 'ai',
                            content: "I understood your request to clean data, but no rows matched the criteria to be removed.",
                            timestamp: Date.now()
                        }]);
                    }

                } catch (err) {
                    console.error("Execution Error", err);
                    setMessages(prev => [...prev, {
                        id: Date.now().toString(),
                        role: 'ai',
                        content: "I tried to clean the data but ran into a technical issue applying the logic.",
                        timestamp: Date.now()
                    }]);
                }
            } else {
                setMessages(prev => [...prev, {
                    id: Date.now().toString(),
                    role: 'ai',
                    content: response.content,
                    timestamp: Date.now()
                }]);
            }
        } catch (error) {
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'ai',
                content: "Sorry, I encountered an error analyzing your request.",
                timestamp: Date.now()
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white dark:bg-gray-900 shadow-2xl shadow-black/20 border-l border-slate-200 dark:border-gray-800 z-50 flex flex-col animate-slide-in">
            {/* Header */}
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-gray-800 bg-indigo-600 dark:bg-indigo-900 text-white">
                <div className="flex items-center space-x-2">
                    <Bot className="w-6 h-6" />
                    <span className="font-semibold text-lg">AI Assistant</span>
                </div>
                <button onClick={onClose} className="p-1 hover:bg-indigo-500 dark:hover:bg-indigo-800 rounded-full transition-colors">
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-gray-950 custom-scrollbar">
                {messages.map((msg) => (
                    <div 
                        key={msg.id} 
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div 
                            className={`
                                max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm
                                ${msg.role === 'user' 
                                    ? 'bg-indigo-600 text-white rounded-br-none' 
                                    : 'bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-200 border border-slate-200 dark:border-gray-700 rounded-bl-none'
                                }
                            `}
                        >
                            <p>{msg.content}</p>
                            
                            {msg.isAction && (
                                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-gray-700">
                                    <button 
                                        onClick={() => exportToExcel(dataset)}
                                        className="flex items-center space-x-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                                    >
                                        <Download className="w-3 h-3" />
                                        <span>Download Cleaned Excel</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm flex items-center space-x-2">
                            <Loader2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin" />
                            <span className="text-xs text-slate-500 dark:text-gray-400">Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <div className="relative">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask a question..."
                        className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-sm min-h-[50px] max-h-32 custom-scrollbar text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500"
                        rows={1}
                    />
                    <button 
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 bottom-2 p-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-indigo-500/20"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-400 dark:text-gray-500 px-1">
                    <div className="flex items-center">
                        <Sparkles className="w-3 h-3 mr-1 text-amber-500" />
                        <span>AI can answer & clean</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatAssistant;