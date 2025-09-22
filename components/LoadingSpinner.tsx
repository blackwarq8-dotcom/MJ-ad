
import React from 'react';

export const LoadingSpinner: React.FC = () => (
    <div className="flex flex-col items-center justify-center py-10">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-500"></div>
        <p className="mt-4 text-slate-400">AI is thinking...</p>
    </div>
);
