import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRightLeft, 
  ChevronDown, 
  RefreshCcw, 
  TrendingUp, 
  Globe,
  Info
} from 'lucide-react';
import { cn } from './lib/utils';

interface CurrencyData {
  [key: string]: string;
}

interface ExchangeRates {
  [key: string]: number;
}

export default function App() {
  const [amount, setAmount] = useState<number>(1);
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');
  const [currencies, setCurrencies] = useState<CurrencyData>({});
  const [rates, setRates] = useState<ExchangeRates>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Fetch supported currencies
  useEffect(() => {
    async function fetchCurrencies() {
      try {
        const response = await fetch('https://api.frankfurter.dev/v1/currencies');
        if (!response.ok) throw new Error('Failed to fetch currencies');
        const data = await response.json();
        setCurrencies(data);
      } catch (err) {
        setError('Could not load currencies. Please check your connection.');
        console.error(err);
      }
    }
    fetchCurrencies();
  }, []);

  // Fetch exchange rates
  const fetchRates = useCallback(async () => {
    if (!fromCurrency) return;
    setLoading(true);
    try {
      const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${fromCurrency}`);
      if (!response.ok) throw new Error('Failed to fetch rates');
      const data = await response.json();
      setRates(data.rates);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError('Could not update rates. Using stale data if available.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [fromCurrency]);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const convertedAmount = rates[toCurrency] 
    ? (amount * rates[toCurrency]).toFixed(2) 
    : '---';

  const exchangeRate = rates[toCurrency] 
    ? rates[toCurrency].toFixed(4) 
    : '---';

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-4 md:p-8">
      <div className="mesh-bg" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-5xl flex flex-col gap-6"
      >
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-indigo-500 rounded-xl shadow-[0_0_20px_rgba(56,189,248,0.3)]" />
            <h1 className="text-2xl font-bold tracking-tight">
              FluxRate<span className="text-cyan-400">.io</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-white/50 font-medium">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Market: <span className="text-green-400">Open</span>
            </div>
            <div className="flex items-center gap-2">
              <RefreshCcw className="w-3 h-3" />
              Updated: {lastUpdated ? 'Live' : '---'}
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6">
          {/* Main Converter Card */}
          <div className="glass-panel p-8 md:p-10">
            <div className="space-y-8">
              {/* From Input */}
              <div className="space-y-3">
                <label className="text-[11px] font-bold uppercase tracking-widest text-white/40">From</label>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 md:p-6 flex items-center justify-between group focus-within:border-white/20 transition-all">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="bg-transparent text-3xl md:text-4xl font-bold text-white outline-none w-full"
                    placeholder="0.00"
                  />
                  <div className="flex items-center gap-3 bg-white/10 hover:bg-white/15 cursor-pointer px-4 py-2 rounded-xl transition-colors border border-white/5">
                    <span className="font-bold text-lg">{fromCurrency}</span>
                    <select
                      value={fromCurrency}
                      onChange={(e) => setFromCurrency(e.target.value)}
                      className="absolute opacity-0 cursor-pointer w-20"
                    >
                      {Object.keys(currencies).map(code => <option key={code} value={code} className="bg-slate-900">{code}</option>)}
                    </select>
                    <ChevronDown className="w-4 h-4 text-white/40" />
                  </div>
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center -my-8 relative z-20">
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 180 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleSwap}
                  className="w-12 h-12 bg-cyan-400 border-[4px] border-slate-950 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(56,189,248,0.5)] cursor-pointer"
                >
                  <ArrowRightLeft className="w-5 h-5 text-white" />
                </motion.button>
              </div>

              {/* To Input */}
              <div className="space-y-3">
                <label className="text-[11px] font-bold uppercase tracking-widest text-white/40">To</label>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 md:p-6 flex items-center justify-between group">
                  <div className="text-3xl md:text-4xl font-bold text-white/50">
                    {convertedAmount}
                  </div>
                  <div className="flex items-center gap-3 bg-white/10 hover:bg-white/15 cursor-pointer px-4 py-2 rounded-xl transition-colors border border-white/5">
                    <span className="font-bold text-lg">{toCurrency}</span>
                    <select
                      value={toCurrency}
                      onChange={(e) => setToCurrency(e.target.value)}
                      className="absolute opacity-0 cursor-pointer w-20"
                    >
                      {Object.keys(currencies).map(code => <option key={code} value={code} className="bg-slate-900">{code}</option>)}
                    </select>
                    <ChevronDown className="w-4 h-4 text-white/40" />
                  </div>
                </div>
              </div>

              {/* Rate Summary */}
              <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-end gap-6 text-white/80">
                <div>
                  <p className="text-sm text-white/40 mb-1 font-medium">Exchange Rate</p>
                  <p className="text-xl font-semibold tracking-tight">
                    1 {fromCurrency} = <span className="text-cyan-400 font-bold">{exchangeRate} {toCurrency}</span>
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-5xl font-bold text-cyan-400 tracking-tighter mb-1">
                    {toCurrency === 'EUR' ? '€' : '$'}{convertedAmount}
                  </div>
                  <p className="text-xs text-white/30 font-bold uppercase tracking-widest">Mid-Market Rate</p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fetchRates()}
                className="w-full py-5 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-2xl font-bold text-lg shadow-[0_10px_30px_rgba(56,189,248,0.2)] hover:shadow-[0_15px_40px_rgba(56,189,248,0.3)] transition-all flex items-center justify-center gap-3"
              >
                {loading ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <RefreshCcw className="w-5 h-5" />}
                Sync Market Rates
              </motion.button>
            </div>
          </div>

          {/* Side Panel: Popular Pairs / Stats */}
          <div className="space-y-6">
            <div className="glass-panel p-8">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
                Market Trends
              </h3>
              <div className="space-y-4">
                {[
                  { pair: 'GBP / USD', name: 'British Pound', rate: '1.2642', trend: '-0.12%', up: false, color: 'bg-blue-600' },
                  { pair: 'JPY / USD', name: 'Japanese Yen', rate: '0.0066', trend: '+0.45%', up: true, color: 'bg-red-600' },
                  { pair: 'AUD / USD', name: 'Australian Dollar', rate: '0.6514', trend: '+0.08%', up: true, color: 'bg-green-600' },
                  { pair: 'CAD / USD', name: 'Canadian Dollar', rate: '0.7381', trend: '-0.03%', up: false, color: 'bg-yellow-600' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-full", item.color)} />
                      <div>
                        <p className="font-bold text-sm tracking-tight">{item.pair}</p>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">{item.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold font-mono text-sm">{item.rate}</p>
                      <p className={cn("text-[10px] font-bold", item.up ? "text-green-400" : "text-red-400")}>
                        {item.trend}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel p-8 bg-white/[0.06]">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/30 mb-4">Your Market Status</div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold tracking-tight text-white/90">Verified</p>
                  <p className="text-xs font-medium text-green-400 mt-1 flex items-center gap-1">
                    <Globe className="w-3 h-3" /> Connection Trusted
                  </p>
                </div>
                <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-[10px] font-bold text-green-400 uppercase tracking-widest">
                  Active
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="mt-6 text-center">
          <p className="text-[10px] uppercase font-bold tracking-[0.3em] text-white/20">
            © 2026 FluxRate Financial. Mid-market rates for informational purposes only.
          </p>
        </footer>
      </motion.div>

      {/* Error Toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 glass-panel !bg-red-500/20 !border-red-500/30 text-red-200 px-6 py-4 flex items-center gap-3 z-50 backdrop-blur-xl"
          >
            <Info className="w-5 h-5 text-red-400" />
            <span className="text-sm font-bold tracking-tight">{error}</span>
            <button onClick={() => setError(null)} className="ml-4 opacity-50 hover:opacity-100 transition-opacity">✕</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
