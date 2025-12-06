
import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { LoadingOverlay } from './components/LoadingOverlay';
import { MediaDisplay } from './components/MediaDisplay';
import { generateImage, editImage, generateVideo, checkApiKeySelection, promptApiKeySelection } from './services/geminiService';
import { MediaType, ViewMode, AspectRatio, ImageQuality } from './types';

// Tab button component
const TabButton: React.FC<{ 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode; 
  label: string 
}> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-300 ${
      active 
        ? 'bg-gradient-to-r from-accent-600 to-brand-600 text-white shadow-lg shadow-brand-500/30' 
        : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('create');
  
  // States
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [currentMedia, setCurrentMedia] = useState<{ type: MediaType; src: string } | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  
  // Options
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [imageQuality, setImageQuality] = useState<ImageQuality>('standard');
  const [videoRatio, setVideoRatio] = useState<'16:9' | '9:16'>('16:9');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // When switching to Edit or Animate, if we have a generated image, use it as base
  useEffect(() => {
    if (currentMedia?.type === MediaType.IMAGE && viewMode !== 'create') {
      if (!uploadedImage) {
        setUploadedImage(currentMedia.src);
      }
    }
  }, [viewMode, currentMedia, uploadedImage]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        // If we upload a new image while in edit/animate, clear the previous result
        if (viewMode !== 'create') {
          setCurrentMedia(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const clearUpload = () => {
    setUploadedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAction = async () => {
    if (!prompt.trim() && viewMode !== 'animate') return; // Animate can work with just image
    if ((viewMode === 'edit' || viewMode === 'animate') && !uploadedImage) {
      alert("Please upload or generate an image first.");
      return;
    }

    setIsLoading(true);
    setLoadingMessage(
      viewMode === 'create' ? "Dreaming up your image..." :
      viewMode === 'edit' ? "Applying your edits..." :
      "Generating video (this may take a minute)..."
    );

    try {
      if (viewMode === 'create') {
        // Check API key for High/Ultra quality
        if (imageQuality !== 'standard') {
          const hasKey = await checkApiKeySelection();
          if (!hasKey) {
            setIsLoading(false);
            await promptApiKeySelection();
            return;
          }
        }

        const result = await generateImage(prompt, aspectRatio, imageQuality);
        setCurrentMedia({ type: MediaType.IMAGE, src: result });
        setUploadedImage(result); // Auto-set for next steps
      } else if (viewMode === 'edit') {
        if (!uploadedImage) throw new Error("No image to edit");
        const result = await editImage(uploadedImage, prompt);
        setCurrentMedia({ type: MediaType.IMAGE, src: result });
        setUploadedImage(result);
      } else if (viewMode === 'animate') {
        if (!uploadedImage) throw new Error("No image to animate");
        
        // Check API key for Veo
        const hasKey = await checkApiKeySelection();
        if (!hasKey) {
          setIsLoading(false);
          await promptApiKeySelection();
          // Ask user to click again after selection to avoid complex state recovery
          return;
        }

        const result = await generateVideo(uploadedImage, prompt, videoRatio);
        setCurrentMedia({ type: MediaType.VIDEO, src: result });
      }
    } catch (error: any) {
      console.error(error);
      if (error.message && error.message.includes("Requested entity was not found")) {
         alert("API Key invalid or expired. Please select a project again.");
         await promptApiKeySelection();
      } else {
        alert("Something went wrong: " + (error.message || "Unknown error"));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const downloadMedia = () => {
    if (!currentMedia) return;
    const link = document.createElement('a');
    link.href = currentMedia.src;
    link.download = `imagine-${Date.now()}.${currentMedia.type === MediaType.VIDEO ? 'mp4' : 'png'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-20">
      {isLoading && <LoadingOverlay message={loadingMessage} subMessage={viewMode === 'animate' ? "Veo is crafting your video. Please wait." : undefined} />}
      
      <Header />

      <main className="max-w-5xl mx-auto px-4 pt-8">
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-10 overflow-x-auto pb-4 gap-4 no-scrollbar">
          <TabButton 
            active={viewMode === 'create'} 
            onClick={() => setViewMode('create')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436h.004c-1.228.955-2.613 1.708-4.103 2.194a20.088 20.088 0 01-5.694 2.37.75.75 0 01-.58-.163.75.75 0 01-.19-.597c.224-2.818 1.05-5.467 2.37-7.838a16.208 16.208 0 012.195-3.072l.913-1.004zM2.28 2.28a.75.75 0 011.06 0l5.122 5.122c-1.353 1.008-2.585 2.175-3.666 3.472L2.28 3.34a.75.75 0 010-1.06zM2.37 13.5a.75.75 0 01.696.488c.959 2.686 3.01 4.737 5.696 5.696a.75.75 0 01-1.413.513c-1.127-3.104-3.497-5.474-6.602-6.602a.75.75 0 011.623-.095z" clipRule="evenodd" /></svg>}
            label="Create"
          />
          <TabButton 
            active={viewMode === 'edit'} 
            onClick={() => setViewMode('edit')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-12.15 12.15a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32L19.513 8.2z" /></svg>}
            label="Edit"
          />
          <TabButton 
            active={viewMode === 'animate'} 
            onClick={() => setViewMode('animate')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" /></svg>}
            label="Animate"
          />
        </div>

        {/* Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Controls */}
          <div className="space-y-6">
            
            {/* Header Text */}
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">
                {viewMode === 'create' && 'Imagine Something New'}
                {viewMode === 'edit' && 'Edit with Magic'}
                {viewMode === 'animate' && 'Bring it to Life'}
              </h2>
              <p className="text-slate-400">
                {viewMode === 'create' && 'Describe anything—characters, scenes, products—and watch it appear.'}
                {viewMode === 'edit' && 'Upload an image and use text to add filters, remove objects, or change the style.'}
                {viewMode === 'animate' && 'Turn any image into a high-quality video with Veo. Perfect for anime motion.'}
              </p>
            </div>

            {/* Input Section */}
            <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-4">
              
              {/* Image Upload (Visible for Edit & Animate) */}
              {(viewMode === 'edit' || viewMode === 'animate') && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Reference Image</label>
                  {uploadedImage ? (
                    <div className="relative w-full h-48 bg-black/40 rounded-xl overflow-hidden border border-white/20 group">
                      <img src={uploadedImage} alt="Reference" className="w-full h-full object-cover opacity-80" />
                      <button 
                        onClick={clearUpload}
                        className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <span className="text-white font-medium">Remove Image</span>
                      </button>
                    </div>
                  ) : (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-32 border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors group"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-slate-400 group-hover:text-accent-400 mb-2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                      </svg>
                      <span className="text-sm text-slate-400 group-hover:text-white">Click to upload an image</span>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileUpload}
                  />
                </div>
              )}

              {/* Text Prompt */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  {viewMode === 'animate' ? 'Motion Prompt (Optional)' : 'Prompt'}
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                    viewMode === 'create' ? "A futuristic city with flying cars, cyberpunk style..." :
                    viewMode === 'edit' ? "Add a retro VHS filter, make it sunset..." :
                    "Camera pans right, slow motion wind effects..."
                  }
                  className="w-full h-32 bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-accent-500/50 resize-none"
                />
              </div>

              {/* Settings */}
              <div className="flex flex-col gap-4 w-full">
                {viewMode === 'create' && (
                   <div className="w-full space-y-4">
                      {/* Aspect Ratio */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Aspect Ratio</label>
                        <div className="grid grid-cols-4 gap-2">
                          {[
                            { ratio: '1:1', label: 'Square' },
                            { ratio: '16:9', label: 'Landscape' },
                            { ratio: '9:16', label: 'Portrait' },
                            { ratio: '4:3', label: 'Standard' }
                          ].map((item) => (
                             <button
                               key={item.ratio}
                               onClick={() => setAspectRatio(item.ratio as AspectRatio)}
                               className={`group flex flex-col items-center justify-center py-3 rounded-lg border transition-all ${
                                 aspectRatio === item.ratio 
                                   ? 'bg-white/10 border-accent-500/50 text-white ring-1 ring-accent-500/50' 
                                   : 'bg-black/20 border-white/5 text-slate-400 hover:bg-white/5 hover:border-white/10 hover:text-slate-300'
                               }`}
                               title={item.label}
                             >
                               <div className={`border-2 rounded-sm mb-1.5 transition-colors ${
                                 aspectRatio === item.ratio ? 'border-accent-400 bg-accent-400/20' : 'border-slate-600 group-hover:border-slate-500'
                               }`}
                               style={{
                                 width: item.ratio === '1:1' ? '20px' : item.ratio === '16:9' ? '26px' : item.ratio === '9:16' ? '14px' : '22px',
                                 height: item.ratio === '1:1' ? '20px' : item.ratio === '16:9' ? '14px' : item.ratio === '9:16' ? '26px' : '16px',
                               }}
                               />
                               <span className="text-xs font-medium">{item.ratio}</span>
                             </button>
                          ))}
                        </div>
                      </div>

                      {/* Quality Selection */}
                      <div className="space-y-2">
                         <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-slate-300">Quality</label>
                            <span className="text-xs text-slate-500">Higher quality may take longer</span>
                         </div>
                         <div className="grid grid-cols-3 gap-2">
                            {[
                               { id: 'standard', label: 'Standard', desc: 'Fast', icon: '⚡' },
                               { id: 'high', label: 'High', desc: '2K', icon: '✨' },
                               { id: 'ultra-high', label: 'Ultra', desc: '4K', icon: '💎' }
                            ].map((item) => (
                               <button
                                  key={item.id}
                                  onClick={() => setImageQuality(item.id as ImageQuality)}
                                  className={`flex flex-col items-center p-2 rounded-lg border transition-all ${
                                    imageQuality === item.id 
                                    ? 'bg-white/10 border-accent-500/50 text-white ring-1 ring-accent-500/50' 
                                    : 'bg-black/20 border-white/5 text-slate-400 hover:bg-white/5 hover:border-white/10'
                                  }`}
                               >
                                  <span className="text-lg mb-1">{item.icon}</span>
                                  <span className="text-sm font-medium">{item.label}</span>
                                  <span className="text-[10px] opacity-60 uppercase">{item.desc}</span>
                               </button>
                            ))}
                         </div>
                      </div>
                   </div>
                )}
                
                {viewMode === 'animate' && (
                   <div className="space-y-2 w-full">
                      <label className="text-sm font-medium text-slate-300">Video Orientation</label>
                      <div className="flex items-center gap-2">
                        {(['16:9', '9:16'] as const).map((ratio) => (
                          <button
                            key={ratio}
                            onClick={() => setVideoRatio(ratio)}
                            className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-colors border ${
                              videoRatio === ratio 
                              ? 'bg-white/10 border-accent-500/50 text-white' 
                              : 'bg-black/20 border-white/5 text-slate-400 hover:text-white'
                            }`}
                          >
                            {ratio}
                          </button>
                        ))}
                      </div>
                   </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={handleAction}
                disabled={isLoading}
                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] ${
                  isLoading 
                    ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
                    : 'bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white shadow-lg shadow-brand-900/50'
                }`}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <span className="uppercase tracking-wide">
                      {viewMode === 'create' ? 'Generate' : viewMode === 'edit' ? 'Edit Image' : 'Animate Video'}
                    </span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                      <path fillRule="evenodd" d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436h.004c-1.228.955-2.613 1.708-4.103 2.194a20.088 20.088 0 01-5.694 2.37.75.75 0 01-.58-.163.75.75 0 01-.19-.597c.224-2.818 1.05-5.467 2.37-7.838a16.208 16.208 0 012.195-3.072l.913-1.004zM2.28 2.28a.75.75 0 011.06 0l5.122 5.122c-1.353 1.008-2.585 2.175-3.666 3.472L2.28 3.34a.75.75 0 010-1.06z" clipRule="evenodd" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Preview/Result */}
          <div className="flex flex-col h-full min-h-[400px]">
            <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden">
               {currentMedia ? (
                 <MediaDisplay 
                    type={currentMedia.type} 
                    src={currentMedia.src} 
                    onClear={() => {
                      setCurrentMedia(null);
                      if (viewMode === 'create') setUploadedImage(null);
                    }}
                    onDownload={downloadMedia}
                 />
               ) : (
                 <div className="text-center p-8 opacity-40">
                    <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-12 h-12 text-slate-400">
                         <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                       </svg>
                    </div>
                    <h3 className="text-lg font-medium text-white mb-1">Canvas Empty</h3>
                    <p className="text-sm text-slate-400">Your creation will appear here.</p>
                 </div>
               )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
