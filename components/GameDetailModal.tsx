import React, { useState, useEffect, useRef } from 'react';
import { Game, GameSearchResponse } from '../types';
import { X, Calendar, RefreshCw, Globe, ExternalLink, Sparkles, AlertCircle, MessageSquare, Send } from 'lucide-react';
import { searchGame } from '../services/geminiClient';

interface GameDetailModalProps {
  game: Game;
  onClose: () => void;
}

export default function GameDetailModal({ game, onClose }: GameDetailModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchData, setSearchData] = useState<GameSearchResponse | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const initialized = useRef(false);

  // Function to fetch latest game info from client-side service
  const fetchLatestInfo = async (extra?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchGame(game.title, extra || '');
      setSearchData(data);
    } catch (err: any) {
      setError(err.message || '情報の取得中にエラーが発生しました。');
    } finally {
      setLoading(false);
    }
  };

  // Trigger automatically once when component mounts
  useEffect(() => {
    if (!initialized.current) {
      fetchLatestInfo();
      initialized.current = true;
    }
  }, [game.id]);

  // Simple Markdown parser for stylish rendering
  const renderFormattedText = (text: string) => {
    if (!text) return null;

    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="text-sm font-bold text-zinc-100 mt-4 mb-2 flex items-center gap-1.5 border-l-2 border-[#7c3aed] pl-2">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="text-md font-bold text-[#a78bfa] mt-5 mb-3 border-b border-[#1a1a1a] pb-1.5">{line.replace('## ', '')}</h3>;
      }
      if (line.startsWith('# ')) {
        return <h2 key={idx} className="text-lg font-bold text-white mt-6 mb-4">{line.replace('# ', '')}</h2>;
      }

      // Bullet points
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const cleanLine = line.substring(2);
        return (
          <li key={idx} className="text-zinc-300 text-xs ml-4 list-disc mb-1 leading-relaxed">
            {parseBoldText(cleanLine)}
          </li>
        );
      }

      // Numbers
      const numMatch = line.match(/^(\d+)\.\s(.*)/);
      if (numMatch) {
        return (
          <div key={idx} className="flex gap-2 text-zinc-300 text-xs ml-2 mb-2 leading-relaxed">
            <span className="font-bold text-[#7c3aed]">{numMatch[1]}.</span>
            <div>{parseBoldText(numMatch[2])}</div>
          </div>
        );
      }

      // Standard text line
      if (line.trim() === '') {
        return <div key={idx} className="h-2" />;
      }

      return (
        <p key={idx} className="text-zinc-300 text-xs mb-2 leading-relaxed">
          {parseBoldText(line)}
        </p>
      );
    });
  };

  // Helper to highlight bold tags (**text**)
  const parseBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-[#a78bfa] font-semibold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const handleCustomQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;
    fetchLatestInfo(`【追加の質問】: ${customPrompt}`);
    setCustomPrompt('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-fade-in overflow-y-auto">
      
      {/* Container Card */}
      <div className="bg-[#050505] border border-[#1a1a1a] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl shadow-[#7c3aed]/10 my-8">
        
        {/* Banner with gradient and closing button */}
        <div className={`relative p-5 bg-gradient-to-r ${game.backgroundClass || 'from-[#111] to-[#0a0a0a]'} border-b border-[#1a1a1a] flex items-start justify-between`}>
          <div className="flex gap-4 items-center">
            <div className="w-14 h-14 rounded-xl bg-[#050505] border border-[#262626] flex items-center justify-center text-2xl shadow-lg">
              {game.imageUrl}
            </div>
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">{game.developer} | {game.releaseDate} 発売</span>
              <h2 className="text-lg font-bold text-white tracking-tight">{game.title}</h2>
              <div className="flex flex-wrap gap-1 mt-1">
                {game.platforms.map(p => (
                  <span key={p} className="px-1.5 py-0.5 rounded bg-[#0a0a0a] text-zinc-400 text-[9px] font-mono border border-[#1a1a1a]">{p}</span>
                ))}
              </div>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white bg-[#141414] hover:bg-[#1f1f1f] border border-[#262626] rounded-full transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* Grid: Details on Left, AI Search on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: General metadata */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl p-4 space-y-3">
                <h4 className="text-[10px] font-bold text-[#525252] font-mono tracking-wider uppercase border-b border-[#1a1a1a] pb-2">基本スペック</h4>
                
                <div>
                  <span className="block text-[8px] font-mono text-[#525252] uppercase font-semibold">デベロッパー</span>
                  <span className="text-xs font-semibold text-zinc-300">{game.developer}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-mono text-[#525252] uppercase font-semibold">リリース日</span>
                  <span className="text-xs font-semibold text-zinc-300">{game.releaseDate}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-mono text-[#525252] uppercase font-semibold">プラットフォーム</span>
                  <span className="text-xs font-semibold text-zinc-300">{game.platforms.join(', ')}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-mono text-[#525252] uppercase font-semibold">ジャンル</span>
                  <span className="text-xs font-semibold text-zinc-300">{game.genre.join(', ')}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-mono text-[#525252] uppercase font-semibold">参考価格</span>
                  <span className="text-xs font-bold text-[#a78bfa]">{game.price}</span>
                </div>
              </div>

              {game.officialUrl && (
                <a
                  href={game.officialUrl}
                  target="_blank"
                  referrerPolicy="no-referrer"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2 px-4 bg-[#0a0a0a] hover:bg-[#111] border border-[#1a1a1a] rounded-xl text-xs font-bold text-zinc-300 transition-all"
                >
                  <Globe className="w-4 h-4 text-[#7c3aed]" />
                  <span>公式サイトを開く</span>
                  <ExternalLink className="w-3 h-3 text-zinc-500" />
                </a>
              )}

              {/* Quick Prompt Ideas */}
              <div className="p-4 border border-[#1a1a1a] bg-[#0a0a0a]/40 rounded-xl">
                <h5 className="text-[9px] font-bold text-[#525252] font-mono tracking-widest uppercase mb-2">おすすめの質問</h5>
                <div className="space-y-1 text-xs text-zinc-400">
                  <button
                    onClick={() => fetchLatestInfo('このゲームの最新のセール割引や中古価格、お得に買えるストア情報を探してください。')}
                    className="block w-full text-left py-1 px-1.5 rounded hover:bg-[#141414] hover:text-[#a78bfa] transition-colors cursor-pointer border border-transparent"
                  >
                    💡 セール・価格・ショップ情報
                  </button>
                  <button
                    onClick={() => fetchLatestInfo('このゲームを実際にプレイしたユーザーの主な不満点、改善要望、良い評判を詳しく調べてください。')}
                    className="block w-full text-left py-1 px-1.5 rounded hover:bg-[#141414] hover:text-[#a78bfa] transition-colors cursor-pointer border border-transparent"
                  >
                    💡 ユーザーの評価・口コミ
                  </button>
                  <button
                    onClick={() => fetchLatestInfo('直近のアップデート、追加コンテンツ(DLC)、および修正パッチの詳細を詳しく紹介してください。')}
                    className="block w-full text-left py-1 px-1.5 rounded hover:bg-[#141414] hover:text-[#a78bfa] transition-colors cursor-pointer border border-transparent"
                  >
                    💡 最近のアプデ・パッチ情報
                  </button>
                </div>
              </div>
            </div>

            {/* Right: AI search ground data */}
            <div className="lg:col-span-8 flex flex-col">
              
              {/* Header inside right */}
              <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-2.5 mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-[#7c3aed] animate-pulse" />
                  <h3 className="font-bold text-white text-sm">AI リアルタイム分析情報</h3>
                </div>
                
                <button
                  onClick={() => fetchLatestInfo()}
                  disabled={loading}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-[#0a0a0a] hover:bg-[#111] text-zinc-400 hover:text-white border border-[#1a1a1a] rounded-lg text-[10px] font-mono transition-all disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                  <span>更新</span>
                </button>
              </div>

              {/* Main response window */}
              <div className="bg-[#070707] border border-[#1a1a1a] rounded-xl p-4 min-h-[280px] flex flex-col justify-between">
                
                {/* Loading State */}
                {loading && (
                  <div className="flex flex-col items-center justify-center py-12 space-y-3">
                    <div className="w-8 h-8 border-3 border-[#7c3aed] border-t-transparent rounded-full animate-spin" />
                    <div className="text-center">
                      <p className="text-xs font-semibold text-zinc-300">Googleリアルタイム検索を実行中...</p>
                      <p className="text-[10px] text-zinc-500 mt-1 font-mono">GEMINI SEARCH GROUNDING ACTIVE</p>
                    </div>
                  </div>
                )}

                {/* Error State */}
                {error && !loading && (
                  <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
                    <AlertCircle className="w-8 h-8 text-rose-500" />
                    <div>
                      <p className="text-xs font-semibold text-zinc-300">{error}</p>
                      <button
                        onClick={() => fetchLatestInfo()}
                        className="mt-3 px-3 py-1 bg-[#141414] hover:bg-[#1a1a1a] rounded text-[11px] font-semibold text-zinc-400 hover:text-zinc-200 transition-all border border-[#262626]"
                      >
                        再試行
                      </button>
                    </div>
                  </div>
                )}

                {/* Data display state */}
                {!loading && !error && searchData && (
                  <div className="space-y-4">
                    {/* Summary text */}
                    <div className="prose prose-invert max-w-none text-xs">
                      {renderFormattedText(searchData.summary)}
                    </div>

                    {/* Sources (Citations) */}
                    {searchData.sources && searchData.sources.length > 0 && (
                      <div className="mt-5 pt-3.5 border-t border-[#1a1a1a]">
                        <span className="block text-[8px] font-bold text-[#525252] font-mono uppercase tracking-widest mb-2">検証ソース (リアルタイム検索の参照先)</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                          {searchData.sources.map((src, i) => (
                            <a
                              key={i}
                              href={src.uri}
                              target="_blank"
                              referrerPolicy="no-referrer"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between p-2 rounded bg-[#0a0a0a] hover:bg-[#111] border border-[#1a1a1a] text-[11px] text-zinc-400 hover:text-[#a78bfa] transition-all"
                            >
                              <span className="truncate pr-2 font-medium">{src.title}</span>
                              <ExternalLink className="w-3 h-3 flex-shrink-0 text-[#525252]" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Last Updated Label */}
                    <div className="flex justify-end pt-2">
                      <span className="text-[9px] font-mono text-[#525252]">
                        取得日: {searchData.lastUpdated} (Gemini AI Live Search)
                      </span>
                    </div>
                  </div>
                )}
                
              </div>

              {/* Dynamic Sub-query Input Box */}
              {!loading && (
                <form onSubmit={handleCustomQuerySubmit} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    placeholder={`「${game.title}」についてさらに掘り下げて聞く...（例：セール中？）`}
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    className="flex-1 px-3 py-2 bg-[#141414] border border-[#262626] rounded-xl text-[#e5e5e5] placeholder-[#525252] text-xs focus:outline-none focus:border-[#7c3aed] transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!customPrompt.trim()}
                    className="p-2.5 bg-[#7c3aed] hover:bg-[#6d28d9] text-white rounded-xl transition-all disabled:opacity-40 flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}

            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-[#0a0a0a] border-t border-[#1a1a1a] flex justify-between items-center text-[9px] font-mono text-[#525252]">
          <span>SECURE AI PROXIED ENGINE</span>
          <span>© 2026 GAMEPULSE TRACKER</span>
        </div>

      </div>
    </div>
  );
}
