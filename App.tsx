import React, { useState, useCallback, useMemo } from 'react';
import { CampaignDetails, ProductAnalysis, AdCreative, AppStep, ImageFile, PosterDetails, GeneratedImage } from './types';
import { analyzeProductImage, generateAdCreative, generatePosterImage, generatePhotoshootImage } from './services/geminiService';
import { CAMPAIGN_GOALS, BRAND_TONES, PLATFORMS } from './constants';
import { ImageUploader } from './components/ImageUploader';
import { StepIndicator } from './components/StepIndicator';
import { LoadingSpinner } from './components/LoadingSpinner';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { ClipboardIcon } from './components/icons/ClipboardIcon';
import { CampaignIcon } from './components/icons/CampaignIcon';
import { PosterIcon } from './components/icons/PosterIcon';
import { DownloadIcon } from './components/icons/DownloadIcon';
import { CameraIcon } from './components/icons/CameraIcon';
import { VideoStudio } from './components/VideoStudio';

type AppMode = 'campaign' | 'poster' | 'photoshoot';

const App: React.FC = () => {
    const [workspace, setWorkspace] = useState<'video' | 'product'>('video');
    const [step, setStep] = useState<AppStep>(AppStep.Upload);
    const [mode, setMode] = useState<AppMode | null>(null);
    const [imageFile, setImageFile] = useState<ImageFile | null>(null);
    const [productAnalysis, setProductAnalysis] = useState<ProductAnalysis | null>(null);
    const [campaignDetails, setCampaignDetails] = useState<CampaignDetails>({
        goal: CAMPAIGN_GOALS[0],
        audience: 'Young adults (18-30), tech-savvy, interested in sustainable products.',
        tone: BRAND_TONES[0],
        platform: PLATFORMS[0],
        colors: '',
        language: 'English',
        constraints: 'No faces, no tiny text.',
    });
    const [posterDetails, setPosterDetails] = useState<PosterDetails>({
        headline: '',
        tagline: '',
        benefits: '• Benefit 1\n• Benefit 2\n• Benefit 3',
        cta: 'Shop Now',
    });
    const [adCreative, setAdCreative] = useState<AdCreative | null>(null);
    const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageUpload = async (file: ImageFile) => {
        setImageFile(file);
        setIsLoading(true);
        setError(null);
        try {
            const analysis = await analyzeProductImage(file.base64);
            setProductAnalysis(analysis);
            setPosterDetails({
                headline: `Introducing The ${analysis.productType}`,
                tagline: analysis.uniqueness,
                benefits: analysis.keyFeatures.map(f => `• ${f}`).join('\n'),
                cta: 'Discover More'
            });
            setStep(AppStep.ModeSelect);
        } catch (err) {
            setError('Failed to analyze the product image. Please try another one.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleGeneratePhotoshoot = useCallback(async () => {
        if (!imageFile || !productAnalysis) return;
        setIsLoading(true);
        setError(null);
        setStep(AppStep.Results); // Go to results view to show the loader over a final-step indicator
        try {
            const imageData = await generatePhotoshootImage(imageFile.base64, productAnalysis);
            setGeneratedImage(imageData);
        } catch (err) {
            setError('Failed to generate the product photo. Please try again.');
            console.error(err);
            setStep(AppStep.ModeSelect); // Go back to mode select on failure
        } finally {
            setIsLoading(false);
        }
    }, [imageFile, productAnalysis]);

    const handleModeSelect = (selectedMode: AppMode) => {
        setMode(selectedMode);
        if (selectedMode === 'campaign') {
            setStep(AppStep.Strategy);
        } else if (selectedMode === 'poster') {
            setStep(AppStep.Poster);
        } else if (selectedMode === 'photoshoot') {
            handleGeneratePhotoshoot();
        }
    };

    const handleCampaignDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setCampaignDetails({ ...campaignDetails, [e.target.name]: e.target.value });
    };
    
    const handlePosterDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setPosterDetails({ ...posterDetails, [e.target.name]: e.target.value });
    };
    
    const handleGenerateCreative = async () => {
        if (!productAnalysis) return;
        setIsLoading(true);
        setError(null);
        try {
            const creative = await generateAdCreative(productAnalysis, campaignDetails);
            setAdCreative(creative);
            setStep(AppStep.Results);
        } catch (err) {
            setError('Failed to generate ad creative. Please adjust your strategy and try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGeneratePoster = async () => {
        if (!imageFile) return;
        setIsLoading(true);
        setError(null);
        try {
            const posterData = await generatePosterImage(imageFile.base64, posterDetails);
            setGeneratedImage(posterData);
            setStep(AppStep.Results);
        } catch (err) {
            setError('Failed to generate the poster. You can adjust the details and try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setStep(AppStep.Upload);
        setMode(null);
        setImageFile(null);
        setProductAnalysis(null);
        setAdCreative(null);
        setGeneratedImage(null);
        setError(null);
    };

    const renderStepContent = () => {
        switch (step) {
            case AppStep.Upload:
                return (
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-slate-100 mb-2">Upload Your Product Image</h2>
                        <p className="text-slate-400 mb-8">Let's start by analyzing your product.</p>
                        <ImageUploader onImageUpload={handleImageUpload} />
                    </div>
                );
            case AppStep.ModeSelect:
                return <ModeSelector onSelect={handleModeSelect} />;
            case AppStep.Strategy:
                return <CampaignStrategyForm details={campaignDetails} analysis={productAnalysis} onChange={handleCampaignDetailsChange} onGenerate={handleGenerateCreative} />;
            case AppStep.Poster:
                 return <PosterDetailsForm details={posterDetails} imagePreview={imageFile?.preview} onChange={handlePosterDetailsChange} onGenerate={handleGeneratePoster} />;
            case AppStep.Results:
                 if (mode === 'campaign' && adCreative) {
                    return <ResultsDisplay creative={adCreative} />;
                }
                if ((mode === 'poster' || mode === 'photoshoot') && generatedImage) {
                    const regenerateFn = mode === 'poster' ? handleGeneratePoster : handleGeneratePhotoshoot;
                    const resultTitle = mode === 'poster' ? 'Your Poster is Ready!' : 'Your Photoshoot is Ready!';
                    return <ImageResultDisplay title={resultTitle} image={generatedImage} onGenerateAgain={regenerateFn} />;
                }
                // If we are in results step but no image/creative, the global loader will be shown if loading=true.
                // If loading is false and we're here, something went wrong.
                return <div className="text-center text-slate-400">Something went wrong. Please start over.</div>;
        }
    };

    const steps = useMemo(() => {
        if (mode === 'campaign') return ['Upload', 'Strategy', 'Creative'];
        if (mode === 'poster') return ['Upload', 'Details', 'Poster'];
        if (mode === 'photoshoot') return ['Upload', 'Mode', 'Photoshoot'];
        return ['Upload', 'Choose Mode'];
    }, [mode]);

    const currentStepIndex = useMemo(() => {
        switch (step) {
            case AppStep.Upload: return 0;
            case AppStep.ModeSelect: return 1;
            case AppStep.Strategy:
            case AppStep.Poster: return 1;
            case AppStep.Results: return 2;
            default: return 0;
        }
    }, [step]);


    return (
        <div className="min-h-screen bg-slate-900 font-sans p-4 sm:p-8 flex flex-col items-center">
            <header className="w-full max-w-5xl mx-auto text-center mb-8">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600 flex items-center justify-center gap-3">
                    <SparklesIcon /> Ad Genius
                </h1>
                <p className="text-slate-400 mt-2">AI-Powered Product Campaign Creator</p>
            </header>

            <nav className="flex gap-3 mb-6" aria-label="Workspace">
                <button onClick={() => setWorkspace('video')} className={`px-5 py-3 rounded-xl ${workspace === 'video' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-200'}`}>استوديو الفيديو</button>
                <button onClick={() => setWorkspace('product')} className={`px-5 py-3 rounded-xl ${workspace === 'product' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-200'}`}>إعلانات المنتجات</button>
            </nav>
            {workspace === 'video' ? <VideoStudio /> : <main className="w-full max-w-5xl mx-auto bg-slate-800/50 rounded-2xl shadow-2xl shadow-indigo-900/20 border border-slate-700 p-6 sm:p-10 transition-all duration-500 relative">
                {step !== AppStep.Upload && <button onClick={handleReset} className="absolute top-6 left-6 text-slate-400 hover:text-white transition-colors text-sm">&larr; Start Over</button>}
                <StepIndicator currentStep={currentStepIndex} steps={steps}/>
                <div className="mt-10">
                    {isLoading ? <LoadingSpinner /> : renderStepContent()}
                    {error && <div className="mt-6 text-center text-red-400 bg-red-900/30 p-4 rounded-lg">{error}</div>}
                </div>
            </main>}
            <footer className="text-center mt-8 text-slate-500 text-sm">
                <p>Powered by Google Gemini. Designed for modern advertising.</p>
            </footer>
        </div>
    );
};

// --- New and Modified Components ---

const ModeSelector: React.FC<{onSelect: (mode: AppMode) => void}> = ({ onSelect }) => (
    <div>
        <h2 className="text-3xl font-bold text-slate-100 mb-2 text-center">What would you like to create?</h2>
        <p className="text-slate-400 mb-8 text-center">Choose a path to get started.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <button onClick={() => onSelect('campaign')} className="p-8 bg-slate-900/50 rounded-xl border border-slate-700 hover:border-indigo-500 hover:bg-slate-800 transition-all duration-300 text-left flex flex-col items-center text-center">
                <CampaignIcon />
                <h3 className="text-xl font-bold mt-4">Full Ad Campaign</h3>
                <p className="text-slate-400 mt-2 text-sm">Generate comprehensive ad copy, visual design ideas, and social media content.</p>
            </button>
            <button onClick={() => onSelect('poster')} className="p-8 bg-slate-900/50 rounded-xl border border-slate-700 hover:border-purple-500 hover:bg-slate-800 transition-all duration-300 text-left flex flex-col items-center text-center">
                <PosterIcon />
                <h3 className="text-xl font-bold mt-4">Promotional Poster</h3>
                <p className="text-slate-400 mt-2 text-sm">Create a single, high-quality promotional poster with your product and custom text.</p>
            </button>
            <button onClick={() => onSelect('photoshoot')} className="p-8 bg-slate-900/50 rounded-xl border border-slate-700 hover:border-teal-500 hover:bg-slate-800 transition-all duration-300 text-left flex flex-col items-center text-center">
                <CameraIcon />
                <h3 className="text-xl font-bold mt-4">AI Product Photoshoot</h3>
                <p className="text-slate-400 mt-2 text-sm">Generate a professional, photorealistic image of your product in an AI-imagined scene.</p>
            </button>
        </div>
    </div>
);


interface PosterDetailsFormProps {
    details: PosterDetails;
    imagePreview: string | undefined;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onGenerate: () => void;
}

const PosterDetailsForm: React.FC<PosterDetailsFormProps> = ({ details, imagePreview, onChange, onGenerate }) => (
     <div>
        <h2 className="text-3xl font-bold text-slate-100 mb-2 text-center">Create Your Poster</h2>
        <p className="text-slate-400 mb-8 text-center">Fill in the details and let AI design the perfect poster.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
                <FormInput name="headline" label="Headline" value={details.headline} onChange={onChange} placeholder="e.g., The Future of Sound" />
                <FormInput name="tagline" label="Tagline" value={details.tagline} onChange={onChange} placeholder="e.g., Unmatched Clarity, Unbeatable Style" />
                <FormTextArea name="benefits" label="Benefits / Key Features" value={details.benefits} onChange={onChange} rows={5} />
                <FormInput name="cta" label="Call to Action" value={details.cta} onChange={onChange} placeholder="e.g., Shop Now & Save 20%" />
            </div>
            <div className="flex items-center justify-center p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                <img src={imagePreview} alt="Product" className="max-h-80 w-auto rounded-md shadow-lg" />
            </div>
        </div>
        <div className="mt-10 text-center">
            <button
                onClick={onGenerate}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg shadow-purple-600/30 transition-all duration-300 transform hover:scale-105 flex items-center gap-2 mx-auto"
            >
                <SparklesIcon /> Generate Poster
            </button>
        </div>
    </div>
);

interface ImageResultDisplayProps {
    title: string;
    image: GeneratedImage;
    onGenerateAgain: () => void;
}

const ImageResultDisplay: React.FC<ImageResultDisplayProps> = ({ title, image, onGenerateAgain }) => {
    const handleDownload = () => {
        const link = document.createElement('a');
        const extension = image.mimeType.split('/')[1] || 'png';
        link.href = `data:${image.mimeType};base64,${image.base64}`;
        link.download = `ad_genius_image.${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div>
            <h2 className="text-3xl font-bold text-slate-100 mb-8 text-center">{title}</h2>
            <div className="flex justify-center mb-8">
                <img src={`data:${image.mimeType};base64,${image.base64}`} alt="Generated AI image" className="max-w-full h-auto max-h-[60vh] rounded-lg shadow-2xl shadow-black/50 border-4 border-slate-700"/>
            </div>
            <div className="flex justify-center gap-4">
                <button
                    onClick={handleDownload}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-full text-base shadow-lg shadow-indigo-600/30 transition-all duration-300 transform hover:scale-105 flex items-center"
                >
                    <DownloadIcon/> Download Image
                </button>
                <button
                    onClick={onGenerateAgain}
                    className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-6 rounded-full text-base transition-all duration-300 flex items-center gap-2"
                >
                    <SparklesIcon /> Generate Again
                </button>
            </div>
        </div>
    );
};


// --- Existing Components ---

interface CampaignStrategyFormProps {
    details: CampaignDetails;
    analysis: ProductAnalysis | null;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    onGenerate: () => void;
}

const CampaignStrategyForm: React.FC<CampaignStrategyFormProps> = ({ details, analysis, onChange, onGenerate }) => (
    <div>
        <h2 className="text-3xl font-bold text-slate-100 mb-2 text-center">Define Your Campaign Strategy</h2>
        <p className="text-slate-400 mb-8 text-center">Tell us about your goals to tailor the perfect ad.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
                <FormSelect name="goal" label="Campaign Goal" value={details.goal} onChange={onChange} options={CAMPAIGN_GOALS} />
                <FormSelect name="tone" label="Brand Tone" value={details.tone} onChange={onChange} options={BRAND_TONES} />
                <FormSelect name="platform" label="Main Platform" value={details.platform} onChange={onChange} options={PLATFORMS} />
                <FormInput name="colors" label="Preferred / Forbidden Colors (Optional)" value={details.colors} onChange={onChange} placeholder="e.g., Use blues, avoid red" />
            </div>
            <div className="space-y-6">
                <FormTextArea name="audience" label="Target Audience" value={details.audience} onChange={onChange} rows={4} />
                <FormTextArea name="constraints" label="Constraints" value={details.constraints} onChange={onChange} rows={2} />
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                    <h4 className="font-semibold text-slate-300 mb-2">Product Analysis Summary:</h4>
                    <p className="text-sm text-slate-400"><strong>Type:</strong> {analysis?.productType}</p>
                    <p className="text-sm text-slate-400"><strong>Features:</strong> {analysis?.keyFeatures.join(', ')}</p>
                </div>
            </div>
        </div>
        <div className="mt-10 text-center">
            <button
                onClick={onGenerate}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg shadow-indigo-600/30 transition-all duration-300 transform hover:scale-105 flex items-center gap-2 mx-auto"
            >
                <SparklesIcon /> Generate Creative
            </button>
        </div>
    </div>
);

interface ResultsDisplayProps {
    creative: AdCreative | null;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ creative }) => {
    if (!creative) return <div className="text-center text-slate-400">No creative content generated.</div>;
    
    const CopyableField: React.FC<{title: string; content: string | string[];}> = ({ title, content }) => {
        const [copied, setCopied] = useState(false);
        const textToCopy = Array.isArray(content) ? content.join('\n') : content;

        const handleCopy = () => {
            navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        };

        return (
            <div className="relative">
                <h4 className="text-lg font-semibold text-indigo-300 mb-2">{title}</h4>
                <button onClick={handleCopy} className="absolute top-0 right-0 text-slate-400 hover:text-white transition-colors p-1" title="Copy to clipboard">
                    {copied ? <span className="text-xs text-green-400">Copied!</span> : <ClipboardIcon />}
                </button>
                {Array.isArray(content) ? (
                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                        {content.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                ) : (
                    <p className="text-slate-300 whitespace-pre-wrap">{content}</p>
                )}
            </div>
        );
    };

    return (
        <div>
            <h2 className="text-3xl font-bold text-slate-100 mb-8 text-center">Your Ad Creative is Ready!</h2>
            <div className="space-y-10">
                {/* ... existing results display JSX ... */}
            </div>
        </div>
    );
};


// Form primitive components
interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}
const FormInput: React.FC<FormInputProps> = ({ label, name, ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
        <input id={name} name={name} {...props} className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" />
    </div>
);

interface FormTextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label: string;
}
const FormTextArea: React.FC<FormTextAreaProps> = ({ label, name, ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
        <textarea id={name} name={name} {...props} className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" />
    </div>
);

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    options: readonly string[];
}
const FormSelect: React.FC<FormSelectProps> = ({ label, name, options, ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
        <select id={name} name={name} {...props} className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition">
            {options.map(option => <option key={option} value={option.split(' ')[0]}>{option}</option>)}
        </select>
    </div>
);

export default App;
