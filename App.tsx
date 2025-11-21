
import React, { useState, useEffect, useRef } from 'react';
import { Block, Blockchain } from './services/blockchain';
import BlockCard from './components/BlockCard';
import { Plus, RefreshCw, Settings, CheckCircle2, XCircle, Database, Globe } from 'lucide-react';
import { translations, Language } from './utils/translations';

// Initialize a global blockchain instance
const blockchainInstance = new Blockchain(3); // Default difficulty 3

export default function App() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [difficulty, setDifficulty] = useState(3);
  const [isMining, setIsMining] = useState(false);
  const [status, setStatus] = useState<'VALID' | 'INVALID'>('VALID');
  const [newData, setNewData] = useState('');
  const [lang, setLang] = useState<Language>('en');
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const t = translations[lang];

  // Initialize Genesis Block
  useEffect(() => {
    const init = async () => {
      // Reset global chain if empty
      if (blockchainInstance.chain.length === 0) {
         const genesis = blockchainInstance.createGenesisBlock();
         // Use localized genesis data if needed, or just standard "Genesis Block"
         // We keep it English standard for consistency, or you could use t.genesis but 
         // changing language dynamically shouldn't change historical block data usually.
         // For demo purposes, let's stick to what was created.
         await genesis.mineBlock(difficulty);
         blockchainInstance.chain.push(genesis);
      }
      setBlocks([...blockchainInstance.chain]);
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to right when new block added
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
    }
  }, [blocks.length]);

  // Check chain validity whenever blocks change
  useEffect(() => {
    const validate = async () => {
      const isValid = await blockchainInstance.isChainValid();
      setStatus(isValid ? 'VALID' : 'INVALID');
    };
    validate();
  }, [blocks]);

  const handleMineBlock = async () => {
    if (!newData) return;
    setIsMining(true);

    const prevBlock = blockchainInstance.getLatestBlock();
    const newBlock = new Block(
      prevBlock.index + 1,
      Date.now(),
      newData,
      prevBlock.hash
    );

    // Simulate mining delay for visualization
    setTimeout(async () => {
        await newBlock.mineBlock(difficulty, (currentNonce) => {
           // Mining progress callback
        });
        
        blockchainInstance.chain.push(newBlock);
        setBlocks([...blockchainInstance.chain]);
        setNewData('');
        setIsMining(false);
    }, 100);
  };

  const handleUpdateBlockData = async (index: number, data: string) => {
    const targetBlock = blockchainInstance.chain[index];
    targetBlock.data = data;
    setBlocks([...blockchainInstance.chain]);
  };

  const handleReset = async () => {
    blockchainInstance.chain = [];
    const genesis = blockchainInstance.createGenesisBlock();
    // Optional: translate genesis block data based on current lang
    genesis.data = lang === 'vn' ? "Khối Nguyên Thủy" : "Genesis Block";
    await genesis.mineBlock(difficulty);
    blockchainInstance.chain.push(genesis);
    setBlocks([...blockchainInstance.chain]);
    setNewData('');
  };

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'vn' : 'en');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900">
      
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-lg shadow-blue-200 shadow-lg">
            <Database size={24} />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight text-slate-800">CryptoViz</h1>
            <p className="text-xs text-slate-500 font-medium">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-4">
          {/* Language Toggle */}
          <button 
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition-colors"
            title="Switch Language"
          >
            <Globe size={16} />
            <span>{lang === 'en' ? 'EN' : 'VN'}</span>
          </button>

          <div className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-colors border
            ${status === 'VALID' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200 animate-pulse'}
          `}>
            {status === 'VALID' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            <span>{status === 'VALID' ? t.chainValid : t.chainBroken}</span>
          </div>
          
          <button 
            onClick={handleReset}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            title={t.reset}
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </nav>
      
      {/* Mobile Status Bar (Visible only on small screens) */}
      <div className={`md:hidden w-full py-2 text-center text-xs font-bold border-b
         ${status === 'VALID' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}
      `}>
         {status === 'VALID' ? t.chainValid : t.chainBroken}
      </div>

      {/* Controls */}
      <div className="bg-white border-b border-slate-200 px-6 py-6 shadow-sm z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 items-end md:items-center justify-between">
          
          <div className="flex flex-col md:flex-row gap-6 flex-1 w-full">
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.newDataLabel}</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newData}
                  onChange={(e) => setNewData(e.target.value)}
                  placeholder={t.placeholder}
                  className="flex-1 border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                  onKeyDown={(e) => e.key === 'Enter' && handleMineBlock()}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full md:w-48">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Settings size={12} /> {t.difficulty}
              </label>
              <select 
                value={difficulty}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setDifficulty(val);
                  blockchainInstance.difficulty = val;
                }}
                className="border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={1}>{t.level1}</option>
                <option value={2}>{t.level2}</option>
                <option value={3}>{t.level3}</option>
                <option value={4}>{t.level4}</option>
                <option value={5}>{t.level5}</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleMineBlock}
            disabled={isMining || !newData}
            className={`flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-white shadow-lg transition-all transform active:scale-95
              ${isMining || !newData 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-300'}
            `}
          >
            {isMining ? (
              <>
                <RefreshCw className="animate-spin" size={20} />
                {t.mining}
              </>
            ) : (
              <>
                <Plus size={20} />
                {t.addBlock}
              </>
            )}
          </button>

        </div>
      </div>

      {/* Main Display Area */}
      <main className="flex-1 overflow-hidden relative bg-slate-50">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
        </div>

        <div 
          ref={scrollContainerRef}
          className="h-full overflow-x-auto overflow-y-hidden flex items-center p-8 md:p-12 scroll-smooth"
        >
          <div className="flex items-center space-x-12 mx-auto">
            {blocks.map((block, idx) => (
              <BlockCard 
                key={block.index} 
                block={block} 
                prevBlock={idx > 0 ? blocks[idx - 1] : null}
                onUpdateData={handleUpdateBlockData}
                isMining={isMining && idx === blocks.length}
                lang={lang}
              />
            ))}
            {isMining && (
              <div className="w-80 h-64 border-4 border-dashed border-blue-200 rounded-xl flex items-center justify-center text-blue-300 animate-pulse bg-blue-50/50">
                 <div className="text-center">
                    <RefreshCw className="animate-spin mx-auto mb-2" size={32} />
                    <p className="font-bold">{t.miningStatus}{blocks.length}</p>
                    <p className="text-xs">{t.solving}</p>
                 </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
