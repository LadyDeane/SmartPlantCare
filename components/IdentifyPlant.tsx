import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Loader2, CheckCircle, AlertCircle, Sparkles, Save, Video, Type, Mic, MicOff, Square, RefreshCcw, ArrowLeft, Palette, Film, X, ShieldAlert, Info } from 'lucide-react';
import { identifyPlantAndDiagnose, identifyFromTextOnly, identifyFromAudio } from '../services/gemini';
import { Plant, HealthStatus } from '../types';
import { useLanguage } from '../App';

interface IdentifyPlantProps {
  onSave: (plant: Plant) => void;
  primaryColor: string;
}

type InputMode = 'photo' | 'video' | 'text' | 'voice';

const IdentifyPlant: React.FC<IdentifyPlantProps> = ({ onSave, primaryColor }) => {
  const { t, lang } = useLanguage();
  const [mode, setMode] = useState<InputMode>('photo');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [videoFrames, setVideoFrames] = useState<string[]>([]);
  const [textDescription, setTextDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [inputColor, setInputColor] = useState('emerald');
  const [processingStatus, setProcessingStatus] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const colors = [
    { id: 'emerald', bg: 'bg-emerald-600', text: 'text-emerald-600', border: 'border-emerald-500', ring: 'focus:ring-emerald-100' },
    { id: 'blue', bg: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-500', ring: 'focus:ring-blue-100' },
    { id: 'rose', bg: 'bg-rose-600', text: 'text-rose-600', border: 'border-rose-500', ring: 'focus:ring-rose-100' },
    { id: 'amber', bg: 'bg-amber-500', text: 'text-amber-500', border: 'border-amber-400', ring: 'focus:ring-amber-100' },
    { id: 'purple', bg: 'bg-purple-600', text: 'text-purple-600', border: 'border-purple-500', ring: 'focus:ring-purple-100' },
    { id: 'slate', bg: 'bg-slate-700', text: 'text-slate-700', border: 'border-slate-500', ring: 'focus:ring-slate-100' },
  ];

  const activeInputColor = colors.find(c => c.id === inputColor) || colors[0];
  const accentColor = primaryColor.replace('bg-', 'text-');
  const lightBgColor = primaryColor.replace('bg-', 'bg-').replace('600', '50');

  useEffect(() => {
    let currentVideo = videoRef.current;
    if (isCameraActive && cameraStream && currentVideo) {
      currentVideo.srcObject = cameraStream;
      currentVideo.onloadedmetadata = () => {
        setIsVideoReady(true);
        currentVideo?.play().catch(e => console.error("Video play error:", e));
      };
    } else {
      setIsVideoReady(false);
    }
  }, [isCameraActive, cameraStream]);

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (file.type.startsWith('image/')) {
          setSelectedImage(reader.result as string);
          setVideoPreview(null);
          setVideoFrames([]);
          setIsCameraActive(false);
        } else if (file.type.startsWith('video/')) {
          setVideoPreview(URL.createObjectURL(file));
          setSelectedImage(null);
          setVideoFrames([]);
          setIsCameraActive(false);
        }
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setError(null);
    setIsVideoReady(false);
    try {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, 
        audio: mode === 'video'
      });
      setCameraStream(stream);
      setIsCameraActive(true);
    } catch (err) {
      console.error(err);
      setError("Camera access denied or not available.");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
    setIsVideoReady(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && isVideoReady) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      setSelectedImage(canvas.toDataURL('image/jpeg', 0.9));
      setVideoFrames([]);
      stopCamera();
    }
  };

  const startVideoRecording = async () => {
    setError(null);
    setIsVideoReady(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, 
        audio: true 
      });
      setCameraStream(stream);
      setIsCameraActive(true);
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'video/webm' });
        setVideoPreview(URL.createObjectURL(blob));
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error(err);
      setError("Camera or Microphone access denied.");
    }
  };

  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      stopCamera();
    }
  };

  const extractFramesFromVideo = async (url: string): Promise<string[]> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.src = url;
      video.load();
      video.onloadedmetadata = async () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const frames: string[] = [];
        const capturePoints = [0.1, video.duration / 2, video.duration - 0.2];
        
        for (const time of capturePoints) {
          video.currentTime = time;
          await new Promise(r => (video.onseeked = r));
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx?.drawImage(video, 0, 0);
          frames.push(canvas.toDataURL('image/jpeg', 0.8).split(',')[1]);
        }
        resolve(frames);
      };
    });
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setIsAnalyzing(true);
          try {
            const data = await identifyFromAudio(base64Audio, lang);
            setResult(data);
          } catch (err) {
            setError(t('analyzing') + " error");
          } finally {
            setIsAnalyzing(false);
          }
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setError("Mic access denied.");
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const analyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    setProcessingStatus(null);
    try {
      let data;
      if (mode === 'text') {
        data = await identifyFromTextOnly(textDescription, lang);
      } else if (selectedImage) {
        data = await identifyPlantAndDiagnose([{ data: selectedImage.split(',')[1], mimeType: 'image/jpeg' }], lang);
      } else if (videoPreview) {
        setProcessingStatus("Extracting video frames...");
        const frames = await extractFramesFromVideo(videoPreview);
        setVideoFrames(frames); // Save frames for thumbnail use later
        setProcessingStatus("Analyzing video sequence...");
        data = await identifyPlantAndDiagnose(
          frames.map(f => ({ data: f, mimeType: 'image/jpeg' })), 
          lang
        );
      }
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Analysis failed. Please try a clearer view.");
    } finally {
      setIsAnalyzing(false);
      setProcessingStatus(null);
    }
  };

  const handleSave = () => {
    if (!result) return;
    
    // Normalize Health Status to Enum
    const statusMap: Record<string, HealthStatus> = {
      'Healthy': HealthStatus.HEALTHY,
      'Diseased': HealthStatus.DISEASED,
      'Recovering': HealthStatus.RECOVERING,
      'Unknown': HealthStatus.UNKNOWN
    };
    
    // Default fallback if AI returns lowercase or different string
    let normalizedStatus = HealthStatus.UNKNOWN;
    if (result.healthStatus) {
      const matched = Object.keys(statusMap).find(k => k.toLowerCase() === result.healthStatus.toLowerCase());
      if (matched) normalizedStatus = statusMap[matched];
    }

    // Ensure Care Guide is complete
    const safeCareGuide = {
      watering: result.careGuide?.watering || "As needed",
      light: result.careGuide?.light || "Indirect sunlight",
      temperature: result.careGuide?.temperature || "18-24°C",
      soil: result.careGuide?.soil || "Well-draining"
    };

    // If analyzed via video, use the first frame as the plant image
    const finalImageUrl = selectedImage || (videoFrames.length > 0 ? `data:image/jpeg;base64,${videoFrames[0]}` : 'https://images.unsplash.com/photo-1545239351-ef35f43d514b?q=80&w=300&auto=format&fit=crop');

    const newPlant: Plant = {
      id: Math.random().toString(36).substr(2, 9),
      species: result.species || "Unknown Species",
      commonName: result.commonName || "My Plant",
      imageUrl: finalImageUrl,
      healthStatus: normalizedStatus,
      lastWatered: new Date().toISOString(),
      nextWatering: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
      careGuide: safeCareGuide,
      diagnoses: [{
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        result: result.diagnosis || (normalizedStatus === HealthStatus.HEALTHY ? t('healthy') : "Identified"),
        confidence: result.confidence || 0.5,
        treatmentPlan: result.treatmentPlan || []
      }],
      tasks: []
    };

    onSave(newPlant);
    
    // Reset state
    setResult(null);
    setSelectedImage(null);
    setVideoFrames([]);
    setVideoPreview(null);
    setTextDescription('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="text-center space-y-2">
        <h3 className="text-3xl font-bold text-slate-800">{t('identify_title')}</h3>
        <p className="text-slate-500">{t('identify_desc')}</p>
      </div>

      <div className="flex justify-center p-1 bg-slate-200/50 rounded-2xl w-fit mx-auto gap-1">
        {(['photo', 'video', 'text', 'voice'] as const).map((m) => (
          <button 
            key={m}
            onClick={() => { stopCamera(); setMode(m); setResult(null); setError(null); setSelectedImage(null); setVideoPreview(null); setVideoFrames([]); }}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${mode === m ? `bg-white ${accentColor} shadow-sm` : 'text-slate-500 hover:text-slate-700'}`}
          >
            {m === 'photo' && <Camera className="w-4 h-4" />}
            {m === 'video' && <Film className="w-4 h-4" />}
            {m === 'text' && <Type className="w-4 h-4" />}
            {m === 'voice' && <Mic className="w-4 h-4" />}
            {t(`mode_${m}`)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        <div className={`bg-white p-8 rounded-[2.5rem] border-2 border-dashed ${primaryColor.replace('bg-', 'border-').replace('600', '100')} min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden`}>
          
          {mode === 'photo' && (
            isCameraActive ? (
              <div className="w-full h-full flex flex-col items-center gap-4">
                <video ref={videoRef} autoPlay playsInline muted className="w-full aspect-square object-cover rounded-3xl bg-black shadow-2xl" />
                <div className="flex gap-2 w-full">
                  <button onClick={capturePhoto} className={`flex-1 py-4 ${primaryColor} text-white rounded-2xl font-bold hover:scale-[1.02] transition-transform shadow-lg`}>{t('capture_photo')}</button>
                  <button onClick={stopCamera} className="px-4 py-4 bg-slate-100 text-slate-500 rounded-2xl hover:bg-slate-200"><X className="w-6 h-6" /></button>
                </div>
              </div>
            ) : selectedImage ? (
              <div className="w-full space-y-4">
                <img src={selectedImage} className="w-full h-72 object-cover rounded-3xl shadow-lg animate-in zoom-in" />
                <button onClick={() => setSelectedImage(null)} className="w-full py-2 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-red-500 transition-colors">{t('back_to_upload')}</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 w-full animate-in fade-in">
                <button onClick={startCamera} className={`w-full py-10 ${lightBgColor} ${accentColor} rounded-3xl font-bold flex flex-col items-center gap-4 border-2 border-transparent hover:border-slate-200 transition-all`}>
                  <Camera className="w-10 h-10" /> {t('open_camera')}
                </button>
                <button onClick={() => fileInputRef.current?.click()} className="w-full py-10 bg-slate-50 text-slate-500 rounded-3xl font-bold flex flex-col items-center gap-4 border-2 border-transparent hover:border-slate-200 transition-all">
                  <Upload className="w-10 h-10" /> {t('upload_photo')}
                </button>
              </div>
            )
          )}

          {mode === 'video' && (
            isCameraActive ? (
              <div className="w-full h-full flex flex-col items-center gap-4">
                <video ref={videoRef} autoPlay playsInline muted className="w-full aspect-video object-cover rounded-3xl bg-black shadow-2xl" />
                <div className="flex gap-2 w-full">
                  <button onClick={isRecording ? stopVideoRecording : startVideoRecording} className={`flex-1 py-4 ${isRecording ? 'bg-red-500 animate-pulse' : primaryColor} text-white rounded-2xl font-bold shadow-lg`}>
                    {isRecording ? t('stop_recording') : t('record_video')}
                  </button>
                  <button onClick={stopCamera} className="px-4 py-4 bg-slate-100 text-slate-500 rounded-2xl hover:bg-slate-200"><X className="w-6 h-6" /></button>
                </div>
              </div>
            ) : videoPreview ? (
              <div className="w-full space-y-4">
                <video src={videoPreview} controls className="w-full rounded-3xl shadow-lg border border-slate-100 animate-in zoom-in" />
                <button onClick={() => {setVideoPreview(null); setVideoFrames([]);}} className="w-full py-2 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-red-500 transition-colors">{t('back_to_upload')}</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 w-full animate-in fade-in">
                <button onClick={startVideoRecording} className={`w-full py-10 ${lightBgColor} ${accentColor} rounded-3xl font-bold flex flex-col items-center gap-4 border-2 border-transparent hover:border-slate-200 transition-all`}>
                  <Video className="w-10 h-10" /> {t('record_video')}
                </button>
                <button onClick={() => fileInputRef.current?.click()} className="w-full py-10 bg-slate-50 text-slate-500 rounded-3xl font-bold flex flex-col items-center gap-4 border-2 border-transparent hover:border-slate-200 transition-all">
                  <Film className="w-10 h-10" /> {t('upload_photo').replace('photo', 'video')}
                </button>
              </div>
            )
          )}

          {mode === 'text' && (
            <div className="w-full space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between px-2">
                 <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                    <Palette className="w-3.5 h-3.5 text-slate-400" />
                    <div className="flex gap-1.5">
                      {colors.map(c => (
                        <button key={c.id} onClick={() => setInputColor(c.id)} className={`w-4 h-4 rounded-full ${c.bg} ${inputColor === c.id ? 'ring-2 ring-offset-2 ring-slate-300' : ''}`} />
                      ))}
                    </div>
                 </div>
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('input_color')}</span>
              </div>
              <textarea 
                value={textDescription}
                onChange={(e) => setTextDescription(e.target.value)}
                placeholder={t('describe_plant')}
                className={`w-full h-64 p-6 bg-white border-2 ${activeInputColor.border} rounded-3xl outline-none resize-none text-base leading-relaxed text-slate-700 shadow-inner ${activeInputColor.ring} focus:ring-4 transition-all`}
              />
            </div>
          )}

          {mode === 'voice' && (
            <div className="text-center space-y-8 animate-in fade-in">
              <button onClick={isRecording ? stopVoiceRecording : startVoiceRecording} className={`w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-all ${isRecording ? 'bg-red-500 animate-pulse scale-110' : primaryColor + ' hover:scale-105'}`}>
                {isRecording ? <MicOff className="w-12 h-12 text-white" /> : <Mic className="w-12 h-12 text-white" />}
              </button>
              <p className={`font-bold transition-colors ${isRecording ? 'text-red-500' : 'text-slate-500'}`}>{isRecording ? t('voice_stop') : t('voice_start')}</p>
            </div>
          )}

          <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileChange} accept={mode === 'photo' ? "image/*" : "video/*"} />
          
          {(selectedImage || textDescription || videoPreview) && mode !== 'voice' && !isCameraActive && (
            <button 
              onClick={analyze} 
              disabled={isAnalyzing} 
              className={`mt-8 w-full py-5 ${primaryColor} text-white rounded-2xl font-bold flex flex-col items-center justify-center gap-1 shadow-xl hover:opacity-90 disabled:opacity-50 transition-all`}
            >
              <div className="flex items-center gap-3">
                {isAnalyzing ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
                <span>{isAnalyzing ? t('analyzing') : t('run_ai')}</span>
              </div>
              {processingStatus && <span className="text-[10px] font-medium opacity-70 animate-pulse">{processingStatus}</span>}
            </button>
          )}
          {error && <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-semibold border border-red-100 shadow-sm animate-in shake duration-500"><AlertCircle className="w-5 h-5" /> {error}</div>}
        </div>

        <div className="space-y-6">
          {result ? (
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center justify-between">
                <span className={`${lightBgColor} ${accentColor} px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider`}>{t('confidence')}: {(result.confidence * 100).toFixed(0)}%</span>
                <div className={`flex items-center gap-2 font-bold text-sm ${result.healthStatus?.toLowerCase().includes('healthy') ? 'text-emerald-600' : 'text-amber-500'}`}>
                  {result.healthStatus?.toLowerCase().includes('healthy') ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                  {result.healthStatus?.toLowerCase().includes('healthy') ? t('healthy') : t('issues_found')}
                </div>
              </div>
              <h4 className="text-3xl font-black text-slate-800 leading-tight">{result.commonName || "Identified Plant"}</h4>
              <p className="text-slate-400 italic font-medium">{result.species || "Genus unknown"}</p>
              
              {/* Production Layer: Safety Warning Overlay */}
              <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-2xl space-y-2 animate-in slide-in-from-top-2 duration-500">
                <div className="flex items-center gap-2 text-amber-800">
                  <ShieldAlert className="w-4 h-4" />
                  <span className="text-xs font-black uppercase tracking-widest">Important Safety Note</span>
                </div>
                <p className="text-[11px] text-amber-900/70 font-medium leading-relaxed">
                  AI analysis is for informational purposes. Always wear gloves when handling unknown plants. If ingestion occurs, contact poison control immediately.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <CareStat label={t('watering')} value={result.careGuide?.watering || "Standard"} primaryColor={primaryColor} />
                <CareStat label={t('light')} value={result.careGuide?.light || "Indirect"} primaryColor={primaryColor} />
              </div>

              {result.treatmentPlan && result.treatmentPlan.length > 0 && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{t('treatment')}</h5>
                  <ul className="text-sm text-slate-600 space-y-1">
                    {result.treatmentPlan.map((step: string, i: number) => (
                      <li key={i} className="flex gap-2"><span className="text-emerald-500 font-bold">•</span> {step}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button onClick={handleSave} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all hover:scale-[1.01]">
                <Save className="w-6 h-6" /> {t('save_collection')}
              </button>
              
              <p className="text-center text-[9px] text-slate-400 font-medium px-4">
                * By saving, you acknowledge that FloraAI results are assisted and should be verified by a professional for critical care.
              </p>
            </div>
          ) : (
            <div className="bg-slate-100/30 p-10 rounded-[2.5rem] border-2 border-dashed flex flex-col items-center justify-center opacity-60 min-h-[400px] text-center">
              <Sparkles className="w-10 h-10 text-slate-200 mb-4 animate-pulse" />
              <p className="text-slate-400 text-sm font-medium">{isAnalyzing ? t('analyzing') : "Visual analysis results will appear here."}</p>
              <div className="mt-8 flex items-center gap-2 text-[10px] text-slate-300 font-bold uppercase tracking-[0.2em]">
                <Info className="w-3 h-3" /> Professional Grade AI Engine
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CareStat: React.FC<{ label: string, value: string, primaryColor: string }> = ({ label, value, primaryColor }) => (
  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 group transition-all hover:bg-white hover:shadow-md">
    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{label}</p>
    <p className="text-xs text-slate-700 font-bold truncate" title={value}>{value || "---"}</p>
  </div>
);

export default IdentifyPlant;
