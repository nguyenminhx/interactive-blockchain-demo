
import React, { useEffect, useState } from 'react';
import { Block } from '../services/blockchain';
import { sha256 } from '../utils/crypto';
import { ShieldCheck, ShieldAlert, Pickaxe, Link as LinkIcon, Clock, Fingerprint, Database } from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface BlockCardProps {
  block: Block;
  prevBlock: Block | null;
  onUpdateData: (index: number, newData: string) => void;
  isMining?: boolean;
  lang: Language;
}

const BlockCard: React.FC<BlockCardProps> = ({ block, prevBlock, onUpdateData, isMining = false, lang }) => {
  const [calculatedHash, setCalculatedHash] = useState<string>('');
  const [isValidHash, setIsValidHash] = useState(true);
  const [isValidLink, setIsValidLink] = useState(true);
  const t = translations[lang];

  // Detect tampering in real-time
  useEffect(() => {
    const validate = async () => {
      // Re-calculate hash based on CURRENT fields (including potentially edited data)
      const rawData = block.index + block.previousHash + block.timestamp + block.data + block.nonce;
      const currentHash = await sha256(rawData);
      setCalculatedHash(currentHash);

      // Check if the stored hash (from mining) matches the current calculated hash
      // If user changed data, these won't match unless they re-mine.
      setIsValidHash(currentHash === block.hash);

      // Check previous hash link
      if (prevBlock) {
        setIsValidLink(block.previousHash === prevBlock.hash);
      } else {
        setIsValidLink(true); // Genesis
      }
    };

    validate();
  }, [block.data, block.nonce, block.previousHash, block.timestamp, block.index, block.hash, prevBlock?.hash, prevBlock]);

  const isGenesis = block.index === 0;
  
  return (
    <div className={`relative flex flex-col w-full md:w-80 shrink-0 transition-all duration-500 ${isMining ? 'scale-105 ring-4 ring-blue-400 shadow-xl' : ''}`}>
      
      {/* Connection Line (Horizontal for Desktop) */}
      {!isGenesis && (
        <div className={`hidden md:flex absolute top-1/2 -left-12 w-12 h-2 items-center justify-center ${isValidLink ? 'bg-slate-300' : 'bg-red-500 animate-pulse'}`}>
           {!isValidLink && <LinkIcon size={16} className="text-white" />}
        </div>
      )}
      {/* Connection Line (Vertical for Mobile) */}
      {!isGenesis && (
        <div className={`md:hidden absolute -top-12 left-1/2 w-2 h-12 -ml-1 ${isValidLink ? 'bg-slate-300' : 'bg-red-500'}`} />
      )}

      <div className={`rounded-xl border-2 shadow-lg bg-white overflow-hidden flex flex-col h-full
        ${!isValidHash || !isValidLink ? 'border-red-500 shadow-red-100' : 'border-slate-200 shadow-slate-100'}
      `}>
        
        {/* Header */}
        <div className={`px-4 py-3 border-b flex justify-between items-center
          ${!isValidHash || !isValidLink ? 'bg-red-50' : 'bg-slate-50'}
        `}>
          <span className="font-bold text-lg text-slate-700 font-mono">{t.block} #{block.index}</span>
          <div className="flex items-center gap-2">
             {isMining && <span className="text-xs font-bold text-blue-600 uppercase tracking-wider animate-pulse">Mining</span>}
             {!isValidHash || !isValidLink ? <ShieldAlert className="text-red-500" size={20}/> : <ShieldCheck className="text-emerald-500" size={20}/>}
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 flex-grow font-mono text-sm">
          
          {/* Nonce */}
          <div className="bg-slate-100 p-2 rounded">
            <div className="flex items-center text-xs text-slate-500 mb-1 gap-1 uppercase">
              <Pickaxe size={12} /> {t.nonce}
            </div>
            <div className="text-slate-800 font-bold">{block.nonce}</div>
          </div>

          {/* Data (Editable) */}
          <div>
            <div className="flex items-center text-xs text-slate-500 mb-1 gap-1 uppercase">
              <Database size={12} /> {t.data}
            </div>
            <textarea 
              value={block.data}
              onChange={(e) => onUpdateData(block.index, e.target.value)}
              className={`w-full p-2 rounded border text-sm transition-colors resize-none h-20 focus:outline-none focus:ring-2
                ${!isValidHash ? 'bg-red-50 border-red-300 focus:ring-red-200 text-red-900' : 'bg-white border-slate-200 focus:ring-blue-200'}
              `}
            />
          </div>

           {/* Timestamp */}
           <div>
            <div className="flex items-center text-xs text-slate-500 mb-1 gap-1 uppercase">
              <Clock size={12} /> {t.timestamp}
            </div>
            <div className="text-slate-600 text-xs truncate">
              {new Date(block.timestamp).toLocaleString()} <span className='opacity-50'>({block.timestamp})</span>
            </div>
          </div>

          {/* Previous Hash */}
          <div>
            <div className="flex items-center text-xs text-slate-500 mb-1 gap-1 uppercase">
              <LinkIcon size={12} /> {t.prevHash}
            </div>
            <div className={`text-xs break-all p-1 rounded ${!isValidLink ? 'bg-red-100 text-red-700 font-bold' : 'text-slate-400'}`}>
              {block.previousHash || "0"}
            </div>
          </div>

          {/* Hash */}
          <div>
            <div className="flex items-center text-xs text-slate-500 mb-1 gap-1 uppercase">
              <Fingerprint size={12} /> {t.hash}
            </div>
            <div className={`text-xs break-all p-1 rounded border
               ${isValidHash ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}
            `}>
              {block.hash}
            </div>
            {!isValidHash && (
               <div className="mt-1 text-[10px] text-red-500">
                 {t.actual}: {calculatedHash.substring(0, 20)}...
               </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default BlockCard;
