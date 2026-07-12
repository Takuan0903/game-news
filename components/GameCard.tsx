import React from 'react';
import { Game } from '../types';
import { Star, Terminal, Calendar, Layers, ExternalLink } from 'lucide-react';

interface GameCardProps {
  key?: string;
  game: Game;
  onSelect: (game: Game) => void;
}

export default function GameCard({ game, onSelect }: GameCardProps) {
  // Map platform names to colors for visual feedback
  const getPlatformBadge = (platform: string) => {
    let colorClasses = "bg-zinc-800 text-zinc-300 border-zinc-700";
    if (platform === 'Steam') colorClasses = "bg-sky-950 text-sky-400 border-sky-800";
    if (platform === 'Switch') colorClasses = "bg-rose-950 text-rose-400 border-rose-800";
    if (platform.startsWith('PS')) colorClasses = "bg-blue-950 text-blue-400 border-blue-800";
    if (platform.startsWith('Xbox')) colorClasses = "bg-green-950 text-green-400 border-green-800";

    return (
      <span key={platform} className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium border ${colorClasses}`}>
        {platform}
      </span>
    );
  };

  return (
    <div className="group relative bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl overflow-hidden hover:border-[#7c3aed]/40 transition-all duration-300 hover:shadow-lg hover:shadow-[#7c3aed]/5 flex flex-col h-full p-3">
      
      {/* Visual Header / Ambient Banner */}
      <div className={`h-28 bg-gradient-to-b ${game.backgroundClass || 'from-[#111] to-[#0a0a0a]'} relative rounded-lg p-3 flex items-end justify-between overflow-hidden`}>
        {/* Glow Element */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#7c3aed]/10 to-transparent opacity-40 group-hover:opacity-100 transition-opacity" />
        
        {/* Game Icon Emoji styling */}
        <div className="w-10 h-10 rounded-lg bg-[#050505] border border-[#262626] flex items-center justify-center text-xl shadow-lg transform group-hover:scale-105 transition-transform z-10">
          {game.imageUrl}
        </div>

        {/* Rating badge */}
        <div className="flex items-center gap-1 px-2 py-0.5 bg-black/80 backdrop-blur-md rounded border border-yellow-500/20 text-[10px] font-bold text-yellow-500 z-10">
          <Star className="w-3 h-3 fill-yellow-500" />
          <span>{game.rating.toFixed(1)}</span>
        </div>
      </div>

      {/* Content Area */}
      <div className="pt-4 flex-1 flex flex-col">
        {/* Title & Developer */}
        <div className="mb-2">
          <span className="text-[9px] font-mono text-[#525252] uppercase tracking-wider font-semibold">{game.developer}</span>
          <h3 className="text-sm font-bold text-white group-hover:text-[#a78bfa] transition-colors line-clamp-1">
            {game.title}
          </h3>
        </div>

        {/* Description */}
        <p className="text-[#a3a3a3] text-xs leading-relaxed mb-4 line-clamp-3 flex-1">
          {game.description}
        </p>

        {/* Platform list */}
        <div className="flex flex-wrap gap-1 mb-4">
          {game.platforms.map(platform => getPlatformBadge(platform))}
        </div>

        {/* Genres */}
        <div className="flex flex-wrap gap-1 mb-4">
          {game.genre.map(g => (
            <span key={g} className="px-1.5 py-0.5 rounded bg-[#161616] text-[#737373] text-[9px] font-mono">
              #{g}
            </span>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-[#1a1a1a] my-3" />

        {/* Footer info: price + CTA */}
        <div className="flex items-center justify-between mt-auto pt-1">
          <div>
            <span className="block text-[8px] font-mono text-[#525252] uppercase font-semibold">参考価格</span>
            <span className="text-xs font-bold text-[#e5e5e5]">{game.price}</span>
          </div>

          <button
            onClick={() => onSelect(game)}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-[#141414] hover:bg-[#7c3aed] text-[#a3a3a3] hover:text-white rounded-lg text-[11px] font-bold border border-[#262626] hover:border-transparent transition-all cursor-pointer"
          >
            <Terminal className="w-3 h-3" />
            AI最新情報
          </button>
        </div>
      </div>
    </div>
  );
}
