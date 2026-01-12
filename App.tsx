import React, { useState, useEffect, useMemo } from 'react';
import { SolarSystem } from './components/SolarSystem';
import { Stock } from './types';
import { generatePortfolio } from './services/geminiService';
import { 
  Search, 
  Terminal, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  Briefcase,
  Layers,
  Zap,
  ArrowLeft,
  Activity,
  BarChart2,
  LayoutGrid,
  List,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

// Initial Mock Data
const INITIAL_STOCKS: Stock[] = [
  { ticker: 'TCS', name: 'Tata Consultancy Svc', sector: 'Technology', value: 45000, volatility: 0.8, change: 1.2, color: '#4184f3' },
  { ticker: 'INFY', name: 'Infosys Ltd', sector: 'Technology', value: 32000, volatility: 1.1, change: -0.5, color: '#00bcd4' },
  { ticker: 'HDFCBANK', name: 'HDFC Bank', sector: 'Finance', value: 55000, volatility: 0.6, change: 0.8, color: '#27ae60' },
  { ticker: 'SBIN', name: 'State Bank of India', sector: 'Finance', value: 15000, volatility: 1.4, change: 2.1, color: '#f1c40f' },
  { ticker: 'TATAMOTORS', name: 'Tata Motors', sector: 'Auto', value: 28000, volatility: 1.9, change: -1.5, color: '#ff5722' },
  { ticker: 'SUNPHARMA', name: 'Sun Pharma', sector: 'Pharma', value: 12000, volatility: 0.9, change: 0.4, color: '#9b59b6' },
  { ticker: 'RELIANCE', name: 'Reliance Ind', sector: 'Energy', value: 60000, volatility: 1.0, change: 1.1, color: '#e91e63' },
];

const App: React.FC = () => {
  const [stocks, setStocks] = useState<Stock[]>(INITIAL_STOCKS);
  const [prompt, setPrompt] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'positions' | 'holdings'>('holdings');
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);
  
  // Sector View State
  const [groupBySector, setGroupBySector] = useState(false);
  const [collapsedSectors, setCollapsedSectors] = useState<Record<string, boolean>>({});

  // Live Ticker Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setStocks(currentStocks => {
        return currentStocks.map(stock => {
          // Random fluctuation: +/- 2%
          const volatilityFactor = stock.volatility * 0.02; 
          const delta = (Math.random() * 2 - 1) * volatilityFactor;
          
          const newValue = stock.value * (1 + delta);
          const newChange = stock.change + (delta * 100);

          return {
            ...stock,
            value: newValue,
            change: newChange
          };
        });
      });
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  // Calculate Totals and Concentration Risk
  const { totalValue, totalPnL, processedStocks, nudges } = useMemo(() => {
    const totalVal = stocks.reduce((sum, s) => sum + s.value, 0);
    const totalP = stocks.reduce((sum, s) => sum + (s.value * (s.change / 100)), 0); // Approx daily PnL
    
    const riskThreshold = 0.30; // 30% concentration risk
    const nudgesList: string[] = [];

    const processed = stocks.map(s => {
      const weight = s.value / totalVal;
      const isRisk = weight > riskThreshold;
      if (isRisk) {
        nudgesList.push(`${s.ticker} exceeds 30% of portfolio (${(weight * 100).toFixed(1)}%)`);
      }
      return { ...s, isConcentrationRisk: isRisk };
    });

    return { totalValue: totalVal, totalPnL: totalP, processedStocks: processed, nudges: nudgesList };
  }, [stocks]);

  // Derived selected stock (keeps it live with updates)
  const selectedStock = useMemo(() => 
    processedStocks.find(s => s.ticker === selectedTicker) || null,
  [processedStocks, selectedTicker]);

  // Grouping Logic
  const groupedStocks = useMemo(() => {
    if (!groupBySector) return null;
    const groups: Record<string, Stock[]> = {};
    processedStocks.forEach(stock => {
      if (!groups[stock.sector]) groups[stock.sector] = [];
      groups[stock.sector].push(stock);
    });
    return groups;
  }, [processedStocks, groupBySector]);

  const toggleSectorCollapse = (sector: string) => {
    setCollapsedSectors(prev => ({
      ...prev,
      [sector]: !prev[sector]
    }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    try {
      const newStocks = await generatePortfolio(prompt);
      if (newStocks.length > 0) {
        setStocks(newStocks);
        setSearchQuery(''); // Clear search
        setSelectedTicker(null); // Reset selection
        setCollapsedSectors({}); // Reset collapses
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStockSelect = (stock: Stock) => {
    setSelectedTicker(stock.ticker);
  };

  const filteredStocks = processedStocks.filter(stock => 
    stock.ticker.toLowerCase().includes(searchQuery.toLowerCase()) || 
    stock.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stock.sector.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0f0f0f] text-[#e0e0e0] font-sans flex flex-col">
      
      {/* Top Bar - Kite Header */}
      <header className="h-14 bg-[#191919] border-b border-[#333] flex items-center justify-between px-6 z-20 shrink-0 shadow-md">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[#ff5722] font-bold tracking-tight">
            <Zap className="w-5 h-5" fill="#ff5722" />
            <span className="text-lg">ZERODHA</span>
            <span className="text-white font-light text-opacity-80 text-sm tracking-widest uppercase">Universe</span>
          </div>
          <div className="h-6 w-px bg-[#333] mx-2 hidden sm:block"></div>
          <div className="hidden sm:flex items-center gap-4 text-xs font-semibold text-gray-400">
             <span className="text-[#4184f3]">NIFTY 24,500 <span className="text-green-500 text-[10px] ml-1">▲ 0.45%</span></span>
             <span className="text-[#ff5722]">SENSEX 81,200 <span className="text-red-500 text-[10px] ml-1">▼ 0.12%</span></span>
          </div>
        </div>
        
        {/* Omnisearch Input */}
        <div className="flex-1 max-w-lg mx-6 relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
            <Search className="w-4 h-4" />
          </div>
          <input 
            type="text" 
            placeholder="Search eg: infy bse, nifty fut, gold mcx"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#2a2a2a] border border-[#333] text-sm text-gray-200 py-2 pl-10 pr-4 rounded focus:outline-none focus:border-[#4184f3] focus:ring-1 focus:ring-[#4184f3] transition-all placeholder-gray-600 font-mono"
          />
        </div>

        <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
               <div className="text-[10px] text-gray-500 uppercase">Avail Margin</div>
               <div className="text-sm font-mono text-[#4184f3]">₹4,23,00.00</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#ff5722]/20 flex items-center justify-center text-[#ff5722] font-bold text-xs border border-[#ff5722]/40">
              ZP
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 relative flex overflow-hidden">
        
        {/* 3D Viewport */}
        <div className="flex-1 relative bg-black">
          <SolarSystem 
            stocks={filteredStocks} 
            onStockSelect={handleStockSelect} 
            selectedTicker={selectedTicker}
          />
          
          {/* Floating HUD - Total PnL */}
          <div className="absolute top-6 left-6 z-10 pointer-events-none">
            <div className="bg-[#191919]/90 backdrop-blur border border-[#333] p-4 rounded shadow-2xl min-w-[200px]">
              <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Total Portfolio Value</div>
              <div className="text-2xl font-mono text-white mb-2">₹{totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
              
              <div className="flex items-center justify-between border-t border-[#333] pt-2 mt-2">
                <span className="text-xs text-gray-500">Day's P&L</span>
                <span className={`font-mono text-sm font-bold flex items-center gap-1 ${totalPnL >= 0 ? 'text-[#27ae60]' : 'text-[#df514c]'}`}>
                   {totalPnL >= 0 ? <TrendingUp className="w-3 h-3"/> : <TrendingDown className="w-3 h-3"/>}
                   {totalPnL >= 0 ? '+' : ''}{totalPnL.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Nudges */}
            {nudges.length > 0 && (
              <div className="mt-4 space-y-2 animate-in slide-in-from-left fade-in duration-500">
                {nudges.map((nudge, i) => (
                  <div key={i} className="bg-red-900/80 backdrop-blur border border-red-500/50 p-3 rounded flex items-start gap-3 shadow-lg max-w-xs">
                    <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-red-200 uppercase mb-0.5">Nudge: Concentration Risk</div>
                      <div className="text-xs text-white/90 leading-relaxed">{nudge}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Prompt Input (Terminal Style) */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-10">
            <form onSubmit={handleGenerate} className="bg-[#191919] border border-[#333] rounded-lg shadow-2xl flex items-center p-2 gap-2 group focus-within:border-[#4184f3] transition-colors">
              <Terminal className="w-5 h-5 text-[#ff5722]" />
              <input 
                type="text" 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Simulate: 'Tech heavy portfolio with high risk' or 'Conservative blue chips'"
                className="flex-1 bg-transparent border-none text-sm text-white focus:outline-none font-mono placeholder-gray-600"
              />
              <button 
                type="submit" 
                disabled={isLoading}
                className="px-4 py-1.5 bg-[#4184f3] hover:bg-[#357abd] text-white text-xs font-bold rounded uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Simulating...' : 'Execute'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Sidebar - Kite Dashboard (Collapsible on mobile) */}
        <div className="w-80 bg-[#191919] border-l border-[#333] flex flex-col z-20 hidden lg:flex relative transition-all">
          {selectedStock ? (
             // DETAILED VIEW FOR SELECTED STOCK
             <div className="flex flex-col h-full bg-[#1e1e1e]">
                {/* Detail Header */}
                <div className="p-4 border-b border-[#333] flex items-center gap-3">
                   <button 
                     onClick={() => setSelectedTicker(null)}
                     className="p-1 hover:bg-[#333] rounded transition-colors text-gray-400 hover:text-white"
                   >
                     <ArrowLeft className="w-5 h-5" />
                   </button>
                   <div>
                     <h2 className="text-base font-bold tracking-tight">{selectedStock.ticker}</h2>
                     <p className="text-[10px] text-gray-400 uppercase tracking-wide">{selectedStock.sector}</p>
                   </div>
                </div>

                {/* Main Price Info */}
                <div className="p-6">
                    <div className="flex items-baseline gap-2 mb-1">
                      <h1 className="text-3xl font-mono text-white">₹{(selectedStock.value / 100).toFixed(2)}</h1>
                      <span className="text-xs text-gray-500">LTP</span>
                    </div>
                    <div className={`text-sm font-mono flex items-center gap-1 ${selectedStock.change >= 0 ? 'text-[#27ae60]' : 'text-[#df514c]'}`}>
                        {selectedStock.change >= 0 ? <TrendingUp className="w-4 h-4"/> : <TrendingDown className="w-4 h-4"/>}
                        {selectedStock.change > 0 ? '+' : ''}{selectedStock.change.toFixed(2)}%
                        <span className="text-gray-500 ml-1">1D</span>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 px-6 pb-6 border-b border-[#333]">
                   <button className="py-2 bg-[#4184f3] hover:bg-[#357abd] text-white font-bold rounded text-sm transition-colors">BUY</button>
                   <button className="py-2 bg-[#df514c] hover:bg-[#c9302c] text-white font-bold rounded text-sm transition-colors">SELL</button>
                </div>

                {/* Stats Grid */}
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Holdings Value</span>
                    <span className="font-mono text-white">₹{selectedStock.value.toLocaleString()}</span>
                  </div>
                   <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Volatility Index</span>
                    <div className="flex items-center gap-2">
                       <span className="font-mono text-white">{selectedStock.volatility.toFixed(2)}</span>
                       <Activity className={`w-3 h-3 ${selectedStock.volatility > 1.5 ? 'text-orange-500' : 'text-blue-500'}`} />
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Sector Alloc</span>
                    <span className="font-mono text-white">
                       {((selectedStock.value / totalValue) * 100).toFixed(1)}%
                    </span>
                  </div>

                  {/* Market Depth Mock */}
                  <div className="mt-6 pt-4 border-t border-[#333]">
                     <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-3">
                        <BarChart2 className="w-3 h-3" />
                        Market Depth
                     </div>
                     <div className="flex text-[10px] font-mono mb-1 text-gray-500">
                        <div className="flex-1">BID</div>
                        <div className="flex-1 text-right">OFFER</div>
                     </div>
                     <div className="space-y-1">
                        {[1,2,3,4].map(i => (
                           <div key={i} className="flex text-[10px] font-mono">
                              <div className="flex-1 text-[#4184f3] flex justify-between pr-2">
                                 <span>{(selectedStock.value/100 * (1 - i*0.001)).toFixed(2)}</span>
                                 <span>{Math.floor(Math.random() * 500)}</span>
                              </div>
                              <div className="flex-1 text-[#df514c] flex justify-between pl-2 border-l border-[#333]">
                                 <span>{(selectedStock.value/100 * (1 + i*0.001)).toFixed(2)}</span>
                                 <span>{Math.floor(Math.random() * 500)}</span>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
                </div>
             </div>
          ) : (
             // LIST VIEW
             <>
                <div className="flex border-b border-[#333]">
                  <button 
                    onClick={() => setActiveTab('holdings')}
                    className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wide ${activeTab === 'holdings' ? 'text-[#4184f3] border-b-2 border-[#4184f3]' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    Holdings ({processedStocks.length})
                  </button>
                  <button 
                    onClick={() => setActiveTab('positions')}
                    className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wide ${activeTab === 'positions' ? 'text-[#4184f3] border-b-2 border-[#4184f3]' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    Positions
                  </button>
                  {/* View Toggle Button */}
                  <button 
                    onClick={() => setGroupBySector(!groupBySector)} 
                    className="p-3 text-gray-500 hover:text-[#4184f3] border-l border-[#333] transition-colors"
                    title={groupBySector ? "List View" : "Group by Sector"}
                  >
                    {groupBySector ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                  {processedStocks.length === 0 && (
                    <div className="p-8 text-center text-gray-500 text-xs">
                      <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-20" />
                      No holdings found.
                    </div>
                  )}

                  {!groupBySector ? (
                    // NORMAL FLAT LIST
                    processedStocks.map((stock) => (
                      <div 
                        key={stock.ticker} 
                        onClick={() => setSelectedTicker(stock.ticker)}
                        className="p-3 border-b border-[#2a2a2a] hover:bg-[#222] group cursor-pointer transition-colors"
                      >
                        <div className="flex justify-between items-start mb-1">
                            <span className={`text-sm font-semibold ${stock.isConcentrationRisk ? 'text-red-400' : 'text-[#e0e0e0]'}`}>
                              {stock.ticker}
                              {stock.isConcentrationRisk && <span className="ml-2 text-[9px] border border-red-500 text-red-400 px-1 rounded">RISK</span>}
                            </span>
                            <span className={`text-sm font-mono ${stock.change >= 0 ? 'text-[#27ae60]' : 'text-[#df514c]'}`}>
                              {stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)}%
                            </span>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>{stock.sector}</span>
                            <span>{stock.value.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-[#333] h-0.5 rounded-full mt-2 overflow-hidden">
                            <div 
                              className="bg-[#4184f3] h-full" 
                              style={{ width: `${Math.min(100, (stock.value / totalValue) * 100)}%` }} 
                            />
                        </div>
                      </div>
                    ))
                  ) : (
                    // GROUPED BY SECTOR
                    Object.entries(groupedStocks || {}).map(([sector, sectorStocks]) => (
                      <div key={sector} className="border-b border-[#333]">
                        {/* Sector Header */}
                        <div 
                          className="px-3 py-2 bg-[#252525] flex items-center justify-between cursor-pointer hover:bg-[#333] transition-colors"
                          onClick={() => toggleSectorCollapse(sector)}
                        >
                          <div className="flex items-center gap-2">
                             {collapsedSectors[sector] ? <ChevronRight className="w-3 h-3 text-gray-500"/> : <ChevronDown className="w-3 h-3 text-gray-500"/>}
                             <span className="text-xs font-bold text-gray-300 uppercase tracking-wide">{sector}</span>
                             <span className="text-[10px] bg-[#333] px-1.5 rounded text-gray-400">{sectorStocks.length}</span>
                          </div>
                          <span className="text-[10px] font-mono text-gray-400">
                            ₹{sectorStocks.reduce((sum, s) => sum + s.value, 0).toLocaleString()}
                          </span>
                        </div>

                        {/* Collapsible Content */}
                        {!collapsedSectors[sector] && (
                           <div className="bg-[#191919]">
                              {sectorStocks.map((stock) => (
                                <div 
                                  key={stock.ticker} 
                                  onClick={() => setSelectedTicker(stock.ticker)}
                                  className="p-3 pl-8 border-b border-[#2a2a2a] hover:bg-[#222] group cursor-pointer transition-colors"
                                >
                                  <div className="flex justify-between items-start mb-1">
                                      <span className={`text-sm font-semibold ${stock.isConcentrationRisk ? 'text-red-400' : 'text-[#e0e0e0]'}`}>
                                        {stock.ticker}
                                        {stock.isConcentrationRisk && <span className="ml-2 text-[9px] border border-red-500 text-red-400 px-1 rounded">RISK</span>}
                                      </span>
                                      <span className={`text-sm font-mono ${stock.change >= 0 ? 'text-[#27ae60]' : 'text-[#df514c]'}`}>
                                        {stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)}%
                                      </span>
                                  </div>
                                  <div className="w-full bg-[#333] h-0.5 rounded-full mt-2 overflow-hidden">
                                      <div 
                                        className="bg-[#4184f3] h-full" 
                                        style={{ width: `${Math.min(100, (stock.value / totalValue) * 100)}%` }} 
                                      />
                                  </div>
                                </div>
                              ))}
                           </div>
                        )}
                      </div>
                    ))
                  )}
                  
                </div>

                <div className="p-3 bg-[#222] border-t border-[#333] text-[10px] text-gray-500 grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1">
                    <Layers className="w-3 h-3" />
                    <span>Orders</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Briefcase className="w-3 h-3" />
                    <span>Portfolio</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    <span>Apps</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Terminal className="w-3 h-3" />
                    <span>Console</span>
                  </div>
                </div>
             </>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;