import React from 'react';

interface StepIndicatorProps {
    currentStep: number;
    steps: string[];
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, steps }) => {
    return (
        <nav aria-label="Progress">
            <ol role="list" className="flex items-center justify-center">
                {steps.map((step, stepIdx) => (
                    <li key={step} className={`relative ${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''}`}>
                        {stepIdx < currentStep ? (
                            <>
                                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                    <div className="h-0.5 w-full bg-indigo-600" />
                                </div>
                                <div className="relative w-8 h-8 flex items-center justify-center bg-indigo-600 rounded-full">
                                    <svg className="w-5 h-5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            </>
                        ) : stepIdx === currentStep ? (
                            <>
                                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                    <div className="h-0.5 w-full bg-slate-700" />
                                </div>
                                <div className="relative w-8 h-8 flex items-center justify-center bg-slate-800 border-2 border-indigo-600 rounded-full" aria-current="step">
                                    <span className="h-2.5 w-2.5 bg-indigo-600 rounded-full" aria-hidden="true" />
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                    <div className="h-0.5 w-full bg-slate-700" />
                                </div>
                                <div className="relative w-8 h-8 flex items-center justify-center bg-slate-800 border-2 border-slate-600 rounded-full">
                                </div>
                            </>
                        )}
                         <span className="absolute top-10 w-max -left-1/2 ml-4 text-xs font-medium text-slate-400">{step}</span>
                    </li>
                ))}
            </ol>
        </nav>
    );
};