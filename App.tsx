import React, { useState, useEffect } from 'react';
import { Game, NewsItem, ChatMessage, GroundingSource } from './types';
import { CURATED_GAMES } from './gamesData';
import GameCard from './components/GameCard';
import GameDetailModal from './components/GameDetailModal';
import { getGameNews, chatWithAI } from './services/geminiClient';
import { 
  Gamepad2, Search, Sparkles, BookOpen, Newspaper, Send, 
  MessageSquare, User, Check, Flame, ChevronRight, AlertCircle, 
  RefreshCw, Layers, ExternalLink, HelpCircle 
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'games' | 'news' | 'chat'>('games');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('All');
  
  // Game states
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  // News states
  const [newsCategory, setNewsCategory] = useState<'all' | 'steam' | 'switch' | 'ps5'>('all');
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [newsContent, setNewsContent] = useState<string>('');
  const [newsSources, setNewsSources] = useState<GroundingSource[]>([]);
  const [newsLastUpdated, setNewsLastUpdated] = useState<string>('');

  // Chat states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'こんにちは！ゲームシェルジュAIです。🎮\n\n今売れているゲーム、これから発売される期待の最新ゲーム、開催中のセール情報、または「こんなジャンルのゲームが遊びたい！」といったおすすめのご提案など、なんでもお尋ねください。リアルタイム検索でお答えします！',
      timestamp: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Load news automatically when news tab is selected
  useEffect(() => {
    if (activeTab === 'news') {
      fetchLatestNews(newsCategory);
    }
  }, [activeTab, newsCategory]);

  const fetchLatestNews = async (category: 'all' | 'steam' | 'switch' | 'ps5') => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      const data = await getGameNews(category);
      setNewsContent(data.summary);
      setNewsSources(data.sources || []);
      setNewsLastUpdated(data.lastUpdated || '');
    } catch (err: any) {
      setNewsError(err.message || '通信エラーが発生しました。');
    } finally {
      setNewsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || chatLoading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: 'user',
      text: userInput,
      timestamp: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setChatLoading(true);

    try {
      const historyToSend = [...chatMessages, userMsg].map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      const data = await chatWithAI(historyToSend);
      const modelMsg: ChatMessage = {
        id: Math.random().toString(),
        role: 'model',
        text: data.text,
        timestamp: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
        groundingMetadata: data.sources
      };

      setChatMessages(prev => [...prev, modelMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        role: 'model',
        text: `⚠️ エラーが発生しました: ${err.message || 'お答えを取得できませんでした。再度送信してください。'}`,
        timestamp: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  // Filter games based on search query & platform category
  const filteredGames = CURATED_GAMES.filter(game => {
    const matchesSearch = 
      game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.developer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.genre.some(g => g.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPlatform = 
      selectedPlatform === 'All' || 
      game.platforms.some(p => p.toLowerCase().includes(selectedPlatform.toLowerCase()));

    return matchesSearch && matchesPlatform;
  });

  // Simple Markdown Renderer for News
  const renderNewsMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="text-md font-bold text-white mt-4 mb-2 flex items-center gap-2 border-l-2 border-[#7c3aed] pl-2">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="text-lg font-bold text-[#7c3aed] mt-5 mb-3 border-b border-[#1a1a1a] pb-1.5">{line.replace('## ', '')}</h3>;
      }
      if (line.startsWith('# ')) {
        return <h2 key={idx} className="text-xl font-bold text-white mt-6 mb-4">{line.replace('# ', '')}</h2>;
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const cleanLine = line.substring(2);
        return (
          <li key={idx} className="text-zinc-300 text-sm ml-4 list-disc mb-1.5 leading-relaxed">
            {parseBoldText(cleanLine)}
          </li>
        );
      }
      const numMatch = line.match(/^(\d+)\.\s(.*)/);
      if (numMatch) {
        return (
          <div key={idx} className="flex gap-2 text-zinc-300 text-sm ml-2 mb-2 leading-relaxed">
            <span className="font-bold text-[#7c3aed]">{numMatch[1]}.</span>
            <div>{parseBoldText(numMatch[2])}</div>
          </div>
        );
      }
      if (line.trim() === '') {
        return <div key={idx} className="h-2" />;
      }
      return (
        <p key={idx} className="text-zinc-300 text-sm mb-2.5 leading-relaxed">
          {parseBoldText(line)}
        </p>
      );
    });
  };

  const parseBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-[#a78bfa] font-semibold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="w-full min-h-screen bg-[#050505] text-[#e5e5e5] flex flex-col md:flex-row overflow-x-hidden font-sans antialiased">
      
      {/* LEFT SIDEBAR */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-[#1a1a1a] bg-[#0a0a0a] flex flex-col shrink-0">
        <div className="p-6 md:p-8 flex items-center justify-between md:block">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#7c3aed] to-[#3b82f6] flex items-center justify-center shadow-lg shadow-[#7c3aed]/20">
              <Gamepad2 className="w-4.5 h-4.5 text-white" />
            </div>
            <h1 className="text-xl font-black tracking-tighter text-white">
              GAME<span className="text-[#7c3aed]">PULSE</span>
            </h1>
          </div>
          <span className="md:hidden text-[10px] font-mono px-2 py-0.5 rounded border border-[#1a1a1a] bg-[#141414] text-zinc-400">
            v2.6 Live
          </span>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 px-4 py-2 space-y-1 md:block">
          <div className="text-[10px] uppercase tracking-widest text-[#525252] font-semibold px-4 mb-2 hidden md:block">メニュー</div>
          
          <button
            onClick={() => setActiveTab('games')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              activeTab === 'games'
                ? 'bg-[#1a1a1a] text-white'
                : 'text-[#a3a3a3] hover:text-white hover:bg-[#111]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full mr-3 transition-colors ${activeTab === 'games' ? 'bg-[#7c3aed]' : 'border border-[#404040]'}`}></span>
            最新リリース図鑑
          </button>

          <button
            onClick={() => setActiveTab('news')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              activeTab === 'news'
                ? 'bg-[#1a1a1a] text-white'
                : 'text-[#a3a3a3] hover:text-white hover:bg-[#111]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full mr-3 transition-colors ${activeTab === 'news' ? 'bg-[#7c3aed]' : 'border border-[#404040]'}`}></span>
            旬のゲームニュース
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-[#1a1a1a] text-white'
                : 'text-[#a3a3a3] hover:text-white hover:bg-[#111]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full mr-3 transition-colors ${activeTab === 'chat' ? 'bg-[#7c3aed]' : 'border border-[#404040]'}`}></span>
            AIゲーム相談室
          </button>

          <div className="pt-6 text-[10px] uppercase tracking-widest text-[#525252] font-semibold px-4 mb-2 hidden md:block">プラットフォーム別</div>
          <div className="hidden md:block space-y-0.5">
            {[
              { id: 'All', name: '全プラットフォーム' },
              { id: 'Steam', name: 'PC / Steam' },
              { id: 'PS5', name: 'PlayStation 5' },
              { id: 'Xbox', name: 'Xbox Series X/S' },
              { id: 'Switch', name: 'Nintendo Switch' },
            ].map(platform => (
              <button
                key={platform.id}
                onClick={() => {
                  setSelectedPlatform(platform.id);
                  if (activeTab !== 'games') setActiveTab('games');
                }}
                className={`w-full text-left px-4 py-2 text-xs rounded-lg transition-all ${
                  selectedPlatform === platform.id && activeTab === 'games'
                    ? 'text-white bg-[#141414] font-medium'
                    : 'text-[#737373] hover:text-zinc-200'
                }`}
              >
                {platform.name}
              </button>
            ))}
          </div>
        </nav>

        {/* User Card (Static elegant representation for luxury feel) */}
        <div className="p-6 border-t border-[#1a1a1a] bg-[#070707] mt-auto hidden md:block">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#3b82f6] shadow-lg shadow-[#7c3aed]/20 flex items-center justify-center font-bold text-white text-sm">
              GA
            </div>
            <div>
              <div className="text-sm font-medium text-zinc-200">ゲームアドバイザー</div>
              <div className="text-[10px] font-mono text-[#525252]">PREMIUM USER</div>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="h-20 border-b border-[#1a1a1a] flex items-center justify-between px-6 md:px-10 bg-[#0a0a0a]/50 backdrop-blur-md sticky top-0 z-30">
          <div className="relative w-full max-w-xs md:max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-[#737373]" />
            </div>
            <input
              type="text"
              placeholder="ゲームタイトル、ジャンル、開発元を検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#141414] border border-[#262626] rounded-full py-2.5 pl-10 pr-4 text-xs text-[#e5e5e5] placeholder-[#525252] focus:outline-none focus:border-[#7c3aed] transition-colors"
            />
          </div>

          <div className="flex space-x-6 text-xs font-medium text-[#737373] shrink-0 ml-4">
            <button 
              onClick={() => { setActiveTab('games'); setSelectedPlatform('All'); }} 
              className={`pb-1 transition-all ${activeTab === 'games' ? 'text-white border-b-2 border-[#7c3aed]' : 'hover:text-zinc-200'}`}
            >
              特選カタログ
            </button>
            <button 
              onClick={() => setActiveTab('news')} 
              className={`pb-1 transition-all ${activeTab === 'news' ? 'text-white border-b-2 border-[#7c3aed]' : 'hover:text-zinc-200'}`}
            >
              最新トレンド
            </button>
            <button 
              onClick={() => setActiveTab('chat')} 
              className={`pb-1 transition-all ${activeTab === 'chat' ? 'text-white border-b-2 border-[#7c3aed]' : 'hover:text-zinc-200'}`}
            >
              AI相談室
            </button>
          </div>
        </header>

        {/* Scrollable Stage Content */}
        <div className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto">
          
          {/* Featured Hero (Static spotlight representing editor's current top recommended game, matching the elegant design format) */}
          <section className="relative min-h-[220px] md:h-64 rounded-2xl overflow-hidden bg-[#111] flex items-end border border-[#262626]">
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent z-10" />
            
            {/* Ambient Background Matrix Dots */}
            <div className="absolute inset-0 bg-[#0c0c0c] opacity-30 z-0" style={{ backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            
            {/* Visual gradient accent */}
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#7c3aed] opacity-10 blur-3xl" />

            <div className="relative z-20 p-6 md:p-8 w-full">
              <div className="flex items-center space-x-2 mb-2">
                <span className="bg-[#7c3aed] text-white text-[9px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">EDITOR'S CHOICE</span>
                <span className="text-xs text-[#a3a3a3]">ハンティングアクション / 2025年期待の超大作</span>
              </div>
              
              <h2 className="text-2xl md:text-4xl font-extrabold mb-2 tracking-tight text-white uppercase">
                Monster Hunter Wilds
              </h2>
              
              <p className="text-[#a3a3a3] text-xs md:text-sm max-w-xl mb-4 leading-relaxed">
                カプコンが贈る最高峰のハンティング。過酷な自然に生きるモンスターたちの生態系を圧倒的映像表現で完全シミュレート。新感覚の「集中モード」を搭載。
              </p>

              <div className="flex space-x-3">
                <button 
                  onClick={() => {
                    const wildGame = CURATED_GAMES.find(g => g.id === 'mh-wilds');
                    if (wildGame) setSelectedGame(wildGame);
                  }}
                  className="bg-white text-black hover:bg-zinc-200 px-5 py-2 rounded-lg font-bold text-xs transition-colors cursor-pointer"
                >
                  AI最新情報を見る
                </button>
                <a 
                  href="https://www.monsterhunter.com/wilds/" 
                  target="_blank" 
                  referrerPolicy="no-referrer"
                  rel="noopener noreferrer"
                  className="border border-[#404040] hover:border-white px-5 py-2 rounded-lg font-bold text-xs text-zinc-300 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  公式サイト <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </section>

          {/* DYNAMIC TAB SWITCHING VIEW */}
          
          {/* TAB 1: GAMES GRID VIEW */}
          {activeTab === 'games' && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg md:text-xl font-bold tracking-tight text-white">注目タイトル一覧</h3>
                  <p className="text-xs text-[#737373] mt-0.5">現在発売中および今後注目の厳選ラインナップ（AI詳細解説対応）</p>
                </div>

                {/* Mobile Platform Pills Selector */}
                <div className="flex md:hidden gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {['All', 'Steam', 'PS5', 'Xbox', 'Switch'].map(p => (
                    <button
                      key={p}
                      onClick={() => setSelectedPlatform(p)}
                      className={`px-3 py-1 rounded-full text-xs shrink-0 border ${
                        selectedPlatform === p 
                          ? 'bg-[#7c3aed] border-transparent text-white' 
                          : 'bg-[#0a0a0a] border-[#1a1a1a] text-zinc-400'
                      }`}
                    >
                      {p === 'All' ? 'すべて' : p}
                    </button>
                  ))}
                </div>
              </div>

              {filteredGames.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredGames.map(game => (
                    <GameCard 
                      key={game.id} 
                      game={game} 
                      onSelect={(g) => setSelectedGame(g)} 
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 border border-dashed border-[#1a1a1a] bg-[#070707] rounded-2xl">
                  <p className="text-zinc-500 text-sm">該当するゲームが見つかりませんでした。</p>
                  <button 
                    onClick={() => { setSearchQuery(''); setSelectedPlatform('All'); }}
                    className="mt-3 text-xs text-[#7c3aed] font-medium hover:underline cursor-pointer"
                  >
                    検索条件をクリアする
                  </button>
                </div>
              )}
            </section>
          )}

          {/* TAB 2: NEWS VIEW */}
          {activeTab === 'news' && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1a1a1a] pb-4">
                <div>
                  <h3 className="text-lg md:text-xl font-bold tracking-tight text-white">最新ゲームニュース</h3>
                  <p className="text-xs text-[#737373] mt-0.5">Google リアルタイム検索連携による最新トレンド・セール速報</p>
                </div>

                {/* News Category Pickers */}
                <div className="flex bg-[#0a0a0a] border border-[#1a1a1a] p-1 rounded-xl shrink-0">
                  {[
                    { id: 'all', label: '総合ゲーム' },
                    { id: 'steam', label: 'Steam/PC' },
                    { id: 'switch', label: 'Nintendo Switch' },
                    { id: 'ps5', label: 'PlayStation 5' },
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setNewsCategory(cat.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        newsCategory === cat.id
                          ? 'bg-[#1a1a1a] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* News Board Area */}
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-6 min-h-[400px] relative">
                
                {newsLoading && (
                  <div className="absolute inset-0 bg-[#0a0a0a]/95 backdrop-blur-xs flex flex-col items-center justify-center rounded-2xl">
                    <div className="w-8 h-8 border-4 border-[#7c3aed] border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-sm text-zinc-300">業界ニュースをGoogleから収集・解析中...</p>
                    <p className="text-xs text-zinc-500 mt-1 font-mono">GEMINI SEARCH GROUNDING ONBOARD</p>
                  </div>
                )}

                {newsError && (
                  <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                    <AlertCircle className="w-10 h-10 text-rose-500" />
                    <div>
                      <p className="text-sm font-semibold text-zinc-300">{newsError}</p>
                      <button
                        onClick={() => fetchLatestNews(newsCategory)}
                        className="mt-4 px-4 py-2 bg-[#1a1a1a] hover:bg-[#222] rounded-xl text-xs font-semibold text-zinc-400 hover:text-white transition-all border border-[#262626]"
                      >
                        ニュースを再読み込み
                      </button>
                    </div>
                  </div>
                )}

                {!newsLoading && !newsError && newsContent && (
                  <div className="space-y-6">
                    <div className="prose prose-invert max-w-none">
                      {renderNewsMarkdown(newsContent)}
                    </div>

                    {/* Citations block */}
                    {newsSources && newsSources.length > 0 && (
                      <div className="pt-6 border-t border-[#1a1a1a] mt-8">
                        <span className="block text-[10px] font-bold text-zinc-500 font-mono uppercase tracking-widest mb-3">
                          ニュース検証元ソース
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {newsSources.map((src, idx) => (
                            <a
                              key={idx}
                              href={src.uri}
                              target="_blank"
                              referrerPolicy="no-referrer"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between p-3 rounded-xl bg-[#050505]/60 hover:bg-[#0c0c0c] border border-[#1a1a1a] text-xs text-zinc-400 hover:text-[#a78bfa] transition-all"
                            >
                              <span className="truncate pr-4 font-medium">{src.title}</span>
                              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 text-[#525252]" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end pt-2 text-[10px] font-mono text-zinc-600">
                      配信日付: {newsLastUpdated} (Gemini AI Web Aggregator)
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* TAB 3: CHAT VIEW */}
          {activeTab === 'chat' && (
            <section className="space-y-6">
              <div>
                <h3 className="text-lg md:text-xl font-bold tracking-tight text-white">AIゲームコンシェルジュ</h3>
                <p className="text-xs text-[#737373] mt-0.5">欲しいゲーム、気になるジャンル、開催中のセール情報などについて何でもリアルタイム検索で相談できます</p>
              </div>

              {/* Chat Canvas Layout */}
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl h-[500px] flex flex-col overflow-hidden">
                
                {/* Scrollable Messages container */}
                <div className="flex-1 p-6 overflow-y-auto space-y-4">
                  {chatMessages.map(msg => (
                    <div 
                      key={msg.id} 
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-[#7c3aed] text-white rounded-tr-none'
                          : 'bg-[#141414] border border-[#222] text-zinc-200 rounded-tl-none'
                      }`}>
                        
                        {/* Render text with basic breaks or parsed formatting if system message */}
                        <div className="whitespace-pre-line prose prose-invert prose-sm">
                          {msg.role === 'model' ? renderNewsMarkdown(msg.text) : msg.text}
                        </div>

                        {/* Sources linked to this chat item */}
                        {msg.groundingMetadata && msg.groundingMetadata.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-[#222] text-[11px]">
                            <span className="block text-[10px] text-[#525252] font-mono uppercase font-bold tracking-wider mb-1">
                              参照した検索情報:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.groundingMetadata.map((src, i) => (
                                <a
                                  key={i}
                                  href={src.uri}
                                  target="_blank"
                                  referrerPolicy="no-referrer"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/40 border border-zinc-800 text-zinc-400 hover:text-[#a78bfa] hover:border-[#7c3aed]/50 transition-all text-[10px] max-w-[180px]"
                                >
                                  <span className="truncate">{src.title}</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className={`text-[10px] mt-1.5 font-mono text-right ${msg.role === 'user' ? 'text-purple-200' : 'text-zinc-500'}`}>
                          {msg.timestamp}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Chat Loading Indicator */}
                  {chatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-[#141414] border border-[#222] rounded-2xl rounded-tl-none px-4 py-3 flex items-center space-x-2">
                        <span className="w-2 h-2 bg-[#7c3aed] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-[#7c3aed] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-[#7c3aed] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        <span className="text-xs text-zinc-500 font-mono ml-1.5">REAL-TIME WEB SEARCHING...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick suggestions block */}
                <div className="px-6 py-2.5 bg-[#080808] border-t border-[#161616] flex gap-2 overflow-x-auto scrollbar-none">
                  <span className="text-xs text-zinc-500 font-mono py-1 shrink-0">人気の質問:</span>
                  {[
                    'Steamで今一番売れてるおすすめゲームは？',
                    '2026年に一番評価の高いインディーゲームは？',
                    '現在PS Storeで注目されているセールタイトルは？',
                    'ゼルダの伝説の続編や最新アプデの評判は？',
                  ].map((phrase, i) => (
                    <button
                      key={i}
                      onClick={() => setUserInput(phrase)}
                      className="text-xs px-3 py-1 rounded-full bg-[#111] hover:bg-[#1a1a1a] border border-[#222] text-zinc-400 hover:text-white transition-all shrink-0 cursor-pointer"
                    >
                      {phrase}
                    </button>
                  ))}
                </div>

                {/* Message input interface */}
                <form onSubmit={handleSendMessage} className="p-4 bg-[#0c0c0c] border-t border-[#161616] flex gap-3">
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="ゲームのセール情報、評判、おすすめを聞く..."
                    className="flex-1 bg-[#141414] border border-[#262626] rounded-xl px-4 py-3 text-sm text-white placeholder-[#525252] focus:outline-none focus:border-[#7c3aed] transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!userInput.trim() || chatLoading}
                    className="bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-45 text-white px-5 py-3 rounded-xl transition-all flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </div>
            </section>
          )}

        </div>

        {/* Global Footer info */}
        <footer className="h-16 border-t border-[#1a1a1a] bg-[#0a0a0a]/80 px-6 md:px-10 flex items-center justify-between text-[11px] font-mono text-[#525252]">
          <span>SYSTEM ONLINE • SECURE PROXY CONNECTION</span>
          <span>© 2026 GAMEPULSE ALL RIGHTS RESERVED.</span>
        </footer>

      </main>

      {/* GAME DETAIL MODAL DIALOG */}
      {selectedGame && (
        <GameDetailModal 
          game={selectedGame} 
          onClose={() => setSelectedGame(null)} 
        />
      )}

    </div>
  );
}
