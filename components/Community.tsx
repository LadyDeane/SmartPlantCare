
import React, { useState } from 'react';
import { 
  MessageSquare, ThumbsUp, Share2, Search, Filter, Send, 
  Loader2, Twitter, Facebook, Link as LinkIcon, Check, ChevronDown, ChevronUp, ExternalLink 
} from 'lucide-react';
import { useLanguage } from '../App';

interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
}

interface CommunityPost {
  id: number;
  author: string;
  title: string;
  content: string;
  likes: number;
  replies: number;
  tags: string[];
  comments: Comment[];
}

const Community: React.FC<{ primaryColor?: string }> = ({ primaryColor = 'bg-emerald-600' }) => {
  const { t, lang } = useLanguage();
  const [activeShareMenu, setActiveShareMenu] = useState<number | null>(null);
  const [expandedPostId, setExpandedPostId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState<{ [key: number]: string }>({});
  const [showCopySuccess, setShowCopySuccess] = useState(false);

  const [posts, setPosts] = useState<CommunityPost[]>([
    {
      id: 1,
      author: "UrbanGardener92",
      title: "Saving a yellowing Monstera",
      content: "I think I overwatered my baby. Yellow tips on lower leaves. Any recovery tips? I've already tried letting the soil dry out, but I'm worried about the roots.",
      likes: 24,
      replies: 2,
      tags: ["Monstera", "Help"],
      comments: [
        { id: 'c1', author: 'GreenThumb_Jane', content: 'Check the roots for rot! If they are mushy, trim them back.', timestamp: '2h ago' },
        { id: 'c2', author: 'CactusKing', content: 'Less is more with Monsteras. Good luck!', timestamp: '1h ago' }
      ]
    },
    {
      id: 2,
      author: "PlantLover_Wei",
      title: "Succulent propagation success!",
      content: "Propagated these from single leaves. 3 weeks on dry soil. It works! Look at those tiny pink roots starting to emerge.",
      likes: 156,
      replies: 1,
      tags: ["Succulents", "Tips"],
      comments: [
        { id: 'c3', author: 'FloraFanatic', content: 'Amazing! What was the lighting condition?', timestamp: '5h ago' }
      ]
    }
  ]);

  const handleLike = (id: number) => {
    setPosts(posts.map(post => 
      post.id === id ? { ...post, likes: post.likes + 1 } : post
    ));
  };

  const handleAddComment = (postId: number) => {
    const text = commentText[postId];
    if (!text?.trim()) return;

    const newComment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      author: "You",
      content: text,
      timestamp: "Just now"
    };

    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, comments: [...post.comments, newComment], replies: post.replies + 1 } 
        : post
    ));
    setCommentText({ ...commentText, [postId]: '' });
  };

  const handleShare = (post: CommunityPost, platform: 'twitter' | 'facebook' | 'copy') => {
    const url = window.location.href;
    const text = `Check out this post from ${post.author} on FloraAI: "${post.title}"`;

    if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
    } else if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
    } else {
      navigator.clipboard.writeText(`${text} ${url}`);
      setShowCopySuccess(true);
      setTimeout(() => setShowCopySuccess(false), 2000);
    }
    setActiveShareMenu(null);
  };

  const toggleComments = (id: number) => {
    setExpandedPostId(expandedPostId === id ? null : id);
  };

  const accentColor = primaryColor.replace('bg-', 'text-');
  const lightBgColor = primaryColor.replace('bg-', 'bg-').replace('600', '50');

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10 pb-12">
      <div className="lg:col-span-2 space-y-8 animate-in slide-in-from-left-4 duration-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
          <h3 className="text-3xl font-black text-slate-800 tracking-tight">{t('community')}</h3>
          <div className="flex gap-2">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Search posts..." className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-white border border-slate-100 rounded-2xl text-sm outline-none shadow-sm focus:ring-2 focus:ring-slate-100 transition-all" />
            </div>
            <button className="p-2.5 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 shadow-sm transition-all"><Filter className="w-5 h-5 text-slate-500" /></button>
          </div>
        </div>

        <div className="space-y-6">
          {posts.map(post => (
            <div key={post.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col group">
              {/* Post Content */}
              <div className="p-8 pb-4">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-2xl ${lightBgColor} flex items-center justify-center text-sm font-black ${accentColor} shadow-inner`}>
                      {post.author[0]}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm leading-none mb-1">{post.author}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Master Gardener</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {post.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 bg-slate-50 text-slate-400 rounded-full text-[10px] font-bold uppercase tracking-tighter">#{tag}</span>
                    ))}
                  </div>
                </div>

                <h4 className="text-xl font-black text-slate-800 mb-3 leading-tight group-hover:text-emerald-700 transition-colors">{post.title}</h4>
                <p className="text-slate-600 text-base leading-relaxed mb-6 font-medium opacity-80">{post.content}</p>
                
                <div className="flex items-center gap-6 pt-4 border-t border-slate-50">
                  <button 
                    onClick={() => handleLike(post.id)}
                    className="flex items-center gap-2 text-slate-400 hover:text-red-500 transition-all active:scale-125"
                  >
                    <ThumbsUp className="w-5 h-5" /> 
                    <span className="text-sm font-black">{post.likes}</span>
                  </button>
                  <button 
                    onClick={() => toggleComments(post.id)}
                    className={`flex items-center gap-2 transition-all ${expandedPostId === post.id ? accentColor : 'text-slate-400 hover:text-blue-500'}`}
                  >
                    <MessageSquare className="w-5 h-5" /> 
                    <span className="text-sm font-black">{post.replies}</span>
                  </button>
                  
                  {/* Share Menu Trigger */}
                  <div className="relative ml-auto">
                    <button 
                      onClick={() => setActiveShareMenu(activeShareMenu === post.id ? null : post.id)}
                      className="flex items-center gap-2 text-slate-400 hover:text-emerald-600 transition-all p-2 hover:bg-slate-50 rounded-xl"
                    >
                      <Share2 className="w-5 h-5" />
                      <span className="hidden sm:inline text-xs font-bold uppercase tracking-widest">{t('share')}</span>
                    </button>
                    
                    {activeShareMenu === post.id && (
                      <div className={`absolute bottom-full right-0 mb-3 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200`}>
                        <button onClick={() => handleShare(post, 'twitter')} className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-xl transition-all">
                          <Twitter className="w-4 h-4 fill-current" /> <span className="text-xs font-bold">Twitter</span>
                        </button>
                        <button onClick={() => handleShare(post, 'facebook')} className="w-full flex items-center gap-3 p-3 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-xl transition-all">
                          <Facebook className="w-4 h-4 fill-current" /> <span className="text-xs font-bold">Facebook</span>
                        </button>
                        <button onClick={() => handleShare(post, 'copy')} className="w-full flex items-center gap-3 p-3 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 rounded-xl transition-all">
                          <LinkIcon className="w-4 h-4" /> <span className="text-xs font-bold">{t('copy_link')}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Comments Section */}
              {expandedPostId === post.id && (
                <div className="bg-slate-50/50 p-8 border-t border-slate-50 animate-in slide-in-from-top-4 duration-300">
                  <div className="space-y-6 mb-8">
                    {post.comments.map(comment => (
                      <div key={comment.id} className="flex gap-4">
                        <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[10px] font-black text-slate-400 shadow-sm shrink-0">
                          {comment.author[0]}
                        </div>
                        <div className="flex-1 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-xs font-black text-slate-800">{comment.author}</p>
                            <p className="text-[9px] font-bold text-slate-300 uppercase">{comment.timestamp}</p>
                          </div>
                          <p className="text-sm text-slate-600 font-medium leading-relaxed">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 relative">
                      <input 
                        type="text" 
                        value={commentText[post.id] || ''}
                        onChange={(e) => setCommentText({ ...commentText, [post.id]: e.target.value })}
                        placeholder={t('write_comment')}
                        className="w-full pl-5 pr-14 py-3.5 bg-white border border-slate-100 rounded-2xl text-sm outline-none shadow-inner focus:ring-2 focus:ring-emerald-100 transition-all font-medium"
                      />
                      <button 
                        onClick={() => handleAddComment(post.id)}
                        className={`absolute right-2 top-2 p-2 ${primaryColor} text-white rounded-xl shadow-lg hover:opacity-90 disabled:opacity-30 transition-all`}
                        disabled={!commentText[post.id]?.trim()}
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
        <div className={`p-8 rounded-[2.5rem] bg-slate-900 text-white shadow-2xl relative overflow-hidden flex flex-col justify-center min-h-[200px]`}>
          <div className="relative z-10">
            <h4 className="text-xl font-black mb-4 flex items-center gap-2">
               <ArrowUpRight className="w-5 h-5 text-emerald-400" />
               {t('trending')}
            </h4>
            <div className="space-y-3">
               <TrendingItem label="Monstera Propagation" views="2.4k" color="text-emerald-400" />
               <TrendingItem label="Spring Soil Prep" views="1.8k" color="text-amber-400" />
               <TrendingItem label="Hydroponics for Beginners" views="940" color="text-blue-400" />
               <TrendingItem label="Organic Pesticides" views="720" color="text-rose-400" />
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl -mr-16 -mt-16 rounded-full"></div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <div className="flex items-center gap-3 mb-6">
              <CheckCircle className={`w-6 h-6 ${accentColor}`} />
              <h4 className="text-lg font-black text-slate-800">Guidelines</h4>
           </div>
           <div className="space-y-4">
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                1. Be respectful to fellow gardeners.<br/>
                2. Share advice based on experience.<br/>
                3. High-quality photos help diagnosis.<br/>
                4. Always double-check edible plant IDs.
              </p>
              <button className={`w-full py-4 ${lightBgColor} ${accentColor} rounded-2xl text-xs font-black uppercase tracking-widest hover:opacity-80 transition-all`}>
                Read Full Rules
              </button>
           </div>
        </div>
      </div>

      {/* Copy Success Toast */}
      {showCopySuccess && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300 z-[200]">
          <Check className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-bold">{t('link_copied')}</span>
        </div>
      )}
    </div>
  );
};

const TrendingItem: React.FC<{ label: string, views: string, color: string }> = ({ label, views, color }) => (
  <div className="flex items-center justify-between group cursor-pointer">
    <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">#{label}</span>
    <span className={`text-[10px] font-black ${color} opacity-60 group-hover:opacity-100`}>{views} posts</span>
  </div>
);

const ArrowUpRight: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
);

const CheckCircle: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
);

export default Community;
