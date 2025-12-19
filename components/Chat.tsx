
import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader2, Palette, User, Bot, RefreshCcw, Mic, MicOff, Square } from 'lucide-react';
import { GoogleGenAI, Chat as GeminiChat, GenerateContentResponse } from "@google/genai";
import { useLanguage } from '../App';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

interface ChatProps {
  primaryColor: string;
}

const Chat: React.FC<ChatProps> = ({ primaryColor }) => {
  const { t, lang } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: t('chat_welcome'),
      sender: 'ai',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [inputColor, setInputColor] = useState('emerald');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<GeminiChat | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const colors = [
    { id: 'emerald', bg: 'bg-emerald-600', text: 'text-emerald-600', light: 'bg-emerald-50', border: 'border-emerald-500' },
    { id: 'blue', bg: 'bg-blue-600', text: 'text-blue-600', light: 'bg-blue-50', border: 'border-blue-500' },
    { id: 'rose', bg: 'bg-rose-600', text: 'text-rose-600', light: 'bg-rose-50', border: 'border-rose-500' },
    { id: 'amber', bg: 'bg-amber-500', text: 'text-amber-500', light: 'bg-amber-50', border: 'border-amber-400' },
    { id: 'purple', bg: 'bg-purple-600', text: 'text-purple-600', light: 'bg-purple-50', border: 'border-purple-500' },
    { id: 'slate', bg: 'bg-slate-700', text: 'text-slate-700', light: 'bg-slate-100', border: 'border-slate-500' },
  ];

  const activeColor = colors.find(c => c.id === inputColor) || colors[0];

  // Initialize the GenAI client and chat session.
  useEffect(() => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatRef.current = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `You are FloraAI Assistant, a friendly and expert plant care specialist. Respond to the user strictly in the language: ${lang}. Provide concise, accurate, and helpful gardening advice in a professional yet warm tone. If audio is provided, it is a user speaking to you about their plants.`,
      },
    });
  }, [lang]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Process text and audio input through the chat stream.
  const handleSend = async (messageText: string, audioData?: string) => {
    if ((!messageText.trim() && !audioData) || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText || (audioData ? "🎤 " + t('mode_voice') : ""),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      if (!chatRef.current) throw new Error("Chat not initialized");

      let aiResponseText = '';
      const aiMessageId = (Date.now() + 1).toString();
      
      // Setup parts for Gemini: support both text and audio input.
      const parts: any[] = [];
      if (messageText) parts.push({ text: messageText });
      if (audioData) parts.push({ inlineData: { data: audioData, mimeType: 'audio/webm' } });

      const responseStream = await chatRef.current.sendMessageStream({ 
        message: messageText || "Please respond to my voice message."
      });

      setMessages(prev => [...prev, { id: aiMessageId, text: '', sender: 'ai', timestamp: new Date() }]);

      for await (const chunk of responseStream) {
        const c = chunk as GenerateContentResponse;
        // Use .text property directly.
        aiResponseText += c.text;
        
        setMessages(prev => {
          const newMessages = [...prev];
          const lastIdx = newMessages.length - 1;
          if (newMessages[lastIdx].sender === 'ai') {
            newMessages[lastIdx] = { ...newMessages[lastIdx], text: aiResponseText };
          }
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        text: "I encountered an error. Please try again later.", 
        sender: 'ai', 
        timestamp: new Date() 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const startRecording = async () => {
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
          handleSend("", base64Audio);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic access denied", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Reset the chat history and the Gemini chat session.
  const resetChat = () => {
    setMessages([{
      id: '1',
      text: t('chat_welcome'),
      sender: 'ai',
      timestamp: new Date(),
    }]);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatRef.current = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `You are FloraAI Assistant, a friendly and expert plant care specialist. Respond in ${lang}.`,
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-160px)] flex flex-col gap-4 animate-in fade-in duration-500">
      
      <div className="bg-white px-6 py-4 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl ${primaryColor.replace('600', '50')} ${primaryColor.replace('bg-', 'text-')}`}>
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 leading-tight">FloraAssistant</h3>
            <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Always Active • {lang.toUpperCase()}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
             <Palette className="w-3.5 h-3.5 text-slate-400" />
             <div className="flex gap-1.5">
               {colors.map(c => (
                 <button 
                  key={c.id} 
                  onClick={() => setInputColor(c.id)}
                  className={`w-4 h-4 rounded-full ${c.bg} ${inputColor === c.id ? 'ring-2 ring-offset-2 ring-slate-300' : 'hover:scale-110'} transition-all`}
                  title={c.id}
                 />
               ))}
             </div>
          </div>
          <button onClick={resetChat} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all">
            <RefreshCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-white/50 backdrop-blur-sm rounded-[2.5rem] border border-slate-100 p-6 space-y-6 scrollbar-thin">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? (lang === 'ar' ? 'flex-row' : 'flex-row-reverse') : (lang === 'ar' ? 'flex-row-reverse' : 'flex-row')}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-sm ${msg.sender === 'user' ? activeColor.bg : 'bg-slate-200'}`}>
                {msg.sender === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-slate-500" />}
              </div>
              <div className={`px-5 py-3.5 rounded-2xl shadow-sm text-sm leading-relaxed ${
                msg.sender === 'user' 
                ? `${activeColor.bg} text-white font-medium ${lang === 'ar' ? 'rounded-tl-none' : 'rounded-tr-none'}` 
                : `bg-white text-slate-700 border border-slate-100 ${lang === 'ar' ? 'rounded-tr-none' : 'rounded-tl-none'}`
              }`}>
                {msg.text || (msg.sender === 'ai' && <Loader2 className="w-4 h-4 animate-spin opacity-50" />)}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="relative group">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(input); }} className={`flex items-center gap-3 bg-white p-3 rounded-[2rem] shadow-xl border-2 ${activeColor.border} transition-colors duration-500`}>
          <button 
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            className={`p-3 rounded-2xl transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
          >
            {isRecording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isRecording ? t('voice_stop') : t('type_message')}
            className={`flex-1 bg-transparent px-2 py-2 text-sm outline-none font-medium placeholder:text-slate-300 text-slate-700`}
            disabled={isTyping || isRecording}
          />
          
          <button 
            type="submit" 
            disabled={(!input.trim() && !isRecording) || isTyping}
            className={`${activeColor.bg} text-white p-3 rounded-2xl shadow-lg hover:opacity-90 disabled:opacity-50 disabled:grayscale transition-all hover:scale-105 active:scale-95`}
          >
            {isTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180' : ''}`} />}
          </button>
        </form>
        {isRecording && (
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-red-500 text-white px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg animate-bounce">
            {t('analyzing').replace('...', '')}
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
