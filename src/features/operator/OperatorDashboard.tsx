import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ApiService } from '../../services/api';
import { Word, Contribution, WallState } from '../../types';
import {
  Lock,
  Pause,
  Play,
  RotateCcw,
  Download,
  Database,
  Eye,
  EyeOff,
  ShieldCheck,
  FileText,
  Activity,
  Layers,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  LogOut,
  Search,
} from 'lucide-react';

export const OperatorDashboard: React.FC = () => {
  const [pin, setPin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'overview' | 'contributions' | 'words' | 'database' | 'logs'>('overview');
  const [wallState, setWallState] = useState<WallState | null>(null);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [words, setWords] = useState<Word[]>([]);
  const [backups, setBackups] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);

  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Search filter states for mobile convenience
  const [contribSearch, setContribSearch] = useState('');
  const [wordSearch, setWordSearch] = useState('');

  // Authentication
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setAuthError(null);
      await ApiService.operatorLogin(pin);
      setIsAuthenticated(true);
      sessionStorage.setItem('operator_pin', pin);
    } catch (err: any) {
      setAuthError(err.message || 'PIN salah');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPin('');
    sessionStorage.removeItem('operator_pin');
  };

  // Check saved session PIN
  useEffect(() => {
    const savedPin = sessionStorage.getItem('operator_pin');
    if (savedPin) {
      setPin(savedPin);
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch operator data
  const loadData = useCallback(async () => {
    if (!isAuthenticated || !pin) return;
    try {
      const [wordsData, contribsData, statsData, backupsData, logsData] = await Promise.all([
        ApiService.getWords(true),
        ApiService.getContributions({ limit: 200, active_only: false, respect_watermark: false }),
        ApiService.operatorGetStats(pin),
        ApiService.operatorGetBackups(pin),
        ApiService.operatorGetLogs(pin),
      ]);

      setWords(wordsData);
      setContributions(contribsData.contributions);
      setWallState(contribsData.wallState);
      setStats(statsData);
      setBackups(backupsData);
      setLogs(logsData);
    } catch (err: any) {
      console.error('[Operator] Load data error:', err);
    }
  }, [isAuthenticated, pin]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  const showNotification = (msg: string, isError = false) => {
    if (isError) {
      setActionError(msg);
      setTimeout(() => setActionError(null), 4000);
    } else {
      setActionSuccess(msg);
      setTimeout(() => setActionSuccess(null), 4000);
    }
  };

  // Actions
  const handleTogglePause = async () => {
    try {
      if (wallState?.isPaused) {
        await ApiService.operatorResume(pin);
        showNotification('Dinding 3D berhasil dilanjutkan (RESUMED).');
      } else {
        await ApiService.operatorPause(pin);
        showNotification('Dinding 3D berhasil dijeda (PAUSED).');
      }
      loadData();
    } catch (err: any) {
      showNotification(err.message, true);
    }
  };

  const handleClearWall = async () => {
    if (!window.confirm('Bersihkan tampilan komposisi 3D dinding sekarang?\n(Semua data tetap tersimpan aman di database SQLite)')) {
      return;
    }
    try {
      await ApiService.operatorClearWall(pin);
      showNotification('Tampilan visual dinding 3D berhasil dibersihkan. Riwayat database aman.');
      loadData();
    } catch (err: any) {
      showNotification(err.message, true);
    }
  };

  const handleModerate = async (id: number, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'approved' ? 'hidden' : 'approved';
      await ApiService.operatorModerate(pin, id, newStatus);
      showNotification(`Kontribusi #${id} status diubah menjadi: ${newStatus}`);
      loadData();
    } catch (err: any) {
      showNotification(err.message, true);
    }
  };

  const handleToggleWord = async (id: number, currentEnabled: number) => {
    try {
      const newEnabled = currentEnabled === 1 ? 0 : 1;
      await ApiService.operatorToggleWord(pin, id, newEnabled);
      showNotification(`Kata #${id} status diubah menjadi: ${newEnabled === 1 ? 'Aktif' : 'Nonaktif'}`);
      loadData();
    } catch (err: any) {
      showNotification(err.message, true);
    }
  };

  const handleCreateBackup = async () => {
    try {
      const res = await ApiService.operatorCreateBackup(pin);
      showNotification(`Backup berhasil dibuat: ${res.filename}`);
      loadData();
    } catch (err: any) {
      showNotification(err.message, true);
    }
  };

  const handleRestoreBackup = async (filename: string) => {
    if (!window.confirm(`PERINGATAN: Pulihkan database dari file "${filename}"?\nData saat ini akan digantikan dengan isi backup ini.`)) {
      return;
    }
    try {
      await ApiService.operatorRestoreBackup(pin, filename);
      showNotification(`Database berhasil dipulihkan dari ${filename}`);
      loadData();
    } catch (err: any) {
      showNotification(err.message, true);
    }
  };

  // Filtered lists
  const filteredContributions = useMemo(() => {
    if (!contribSearch.trim()) return contributions;
    const query = contribSearch.toLowerCase();
    return contributions.filter(
      (c) =>
        c.visitor_name.toLowerCase().includes(query) ||
        c.word_text.toLowerCase().includes(query) ||
        String(c.id).includes(query)
    );
  }, [contributions, contribSearch]);

  const filteredWords = useMemo(() => {
    if (!wordSearch.trim()) return words;
    const query = wordSearch.toLowerCase();
    return words.filter(
      (w) =>
        w.text.toLowerCase().includes(query) ||
        w.category.toLowerCase().includes(query)
    );
  }, [words, wordSearch]);

  const navItems = [
    { id: 'overview', label: 'Ringkasan', icon: Activity },
    { id: 'contributions', label: 'Moderasi', icon: Layers },
    { id: 'words', label: '50 Kata', icon: FileText },
    { id: 'database', label: 'Backup & CSV', icon: Database },
    { id: 'logs', label: 'Log Audit', icon: ShieldCheck },
  ] as const;

  // PIN Login Screen
  if (!isAuthenticated) {
    return (
      <div className="w-full min-h-[100dvh] bg-obsidian-950 flex items-center justify-center p-4 sm:p-6 select-none arch-grid-subtle">
        <div className="w-full max-w-sm sm:max-w-md p-6 sm:p-10 rounded-2xl sm:rounded-3xl tactile-surface border border-white/10 flex flex-col items-center shadow-2xl">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl tactile-key flex items-center justify-center mb-5 sm:mb-6 text-amber-accent">
            <Lock className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>

          <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-monumental text-amber-accent font-semibold mb-1 text-center">
            AKSES TERLINDUNGI
          </p>
          <h2 className="text-xl sm:text-2xl font-black text-platinum-50 tracking-wide mb-2 text-center">
            PANEL OPERATOR
          </h2>
          <p className="text-xs text-platinum-400 mb-6 sm:mb-8 text-center font-light leading-relaxed">
            Masukkan PIN Operator untuk mengontrol instalasi Interactive Word Wall 3D.
          </p>

          <form onSubmit={handleLogin} className="w-full flex flex-col gap-3.5 sm:gap-4">
            <div>
              <input
                type="password"
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN"
                autoFocus
                className="w-full h-12 sm:h-14 px-4 rounded-xl tactile-well text-center text-xl sm:text-2xl font-mono tracking-widest text-platinum-50 border border-white/10 focus:border-amber-accent/40 outline-none"
              />
            </div>

            {authError && (
              <p className="text-rose-400 text-xs font-semibold text-center font-mono">{authError}</p>
            )}

            <button
              type="submit"
              className="tactile-btn-primary w-full h-12 sm:h-14 rounded-xl text-xs sm:text-sm font-bold tracking-wider uppercase"
            >
              Masuk Dashboard
            </button>
          </form>

          <p className="text-[10px] sm:text-[11px] font-mono text-platinum-500 mt-6 sm:mt-8 text-center">
            INSTALASI OFFLINE MANDIRI &bull; VERSI 1.0.0
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[100dvh] md:h-screen bg-obsidian-950 text-platinum-100 flex flex-col md:overflow-hidden">
      {/* Top Header */}
      <header className="h-14 sm:h-16 border-b border-white/10 px-3.5 sm:px-6 md:px-8 flex items-center justify-between tactile-surface z-20 shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg tactile-key flex items-center justify-center text-amber-accent shrink-0">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm font-extrabold text-platinum-50 tracking-wide truncate">
              PANEL KONTROL OPERATOR
            </h1>
            <p className="text-[9px] sm:text-[10px] font-mono text-platinum-500 hidden sm:block">SISTEM OFFLINE FISIK</p>
          </div>
        </div>

        {/* Global Notifications on Desktop */}
        <div className="hidden lg:flex items-center gap-2">
          {actionSuccess && (
            <div className="flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{actionSuccess}</span>
            </div>
          )}
          {actionError && (
            <div className="flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{actionError}</span>
            </div>
          )}
        </div>

        {/* Top Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={loadData}
            className="p-2 rounded-xl glass-button text-slate-400 hover:text-white"
            title="Muat Ulang Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl glass-button text-xs text-rose-400 hover:text-rose-300 border-rose-500/20"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      {/* Mobile Global Toast Notification */}
      {(actionSuccess || actionError) && (
        <div className="lg:hidden px-3.5 py-2 bg-black/60 border-b border-white/10 shrink-0">
          {actionSuccess && (
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span className="truncate">{actionSuccess}</span>
            </div>
          )}
          {actionError && (
            <div className="flex items-center gap-2 text-rose-400 text-xs font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="truncate">{actionError}</span>
            </div>
          )}
        </div>
      )}

      {/* Mobile Horizontal Navigation Tabs (< md) */}
      <nav className="flex md:hidden overflow-x-auto no-scrollbar border-b border-white/10 bg-black/40 px-2 py-1.5 gap-1.5 shrink-0 z-10">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Layout Body */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Desktop Sidebar (>= md) */}
        <aside className="hidden md:flex w-60 lg:w-64 border-r border-white/10 p-4 flex-col gap-2 glass-panel shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Quick Stats Pill at Bottom of Desktop Sidebar */}
          <div className="mt-auto p-4 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 flex flex-col gap-1.5">
            <div className="flex justify-between">
              <span>Total DB:</span>
              <span className="font-mono text-cyan-300 font-bold">{wallState?.totalCount || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Di Dinding 3D:</span>
              <span className="font-mono text-emerald-400 font-bold">{wallState?.activeCount || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <span className={wallState?.isPaused ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                {wallState?.isPaused ? 'PAUSED' : 'ACTIVE'}
              </span>
            </div>
          </div>
        </aside>

        {/* Tab Content Area */}
        <main className="flex-1 p-3.5 sm:p-6 md:p-8 overflow-y-auto w-full">
          {/* TAB 1: OVERVIEW & WALL CONTROLS */}
          {activeTab === 'overview' && (
            <div className="max-w-5xl flex flex-col gap-5 sm:gap-8">
              {/* Telemetry Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
                <div className="p-3.5 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl glass-panel-elevated border border-cyan-500/20">
                  <p className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-wider mb-1 truncate">
                    Total Kontribusi
                  </p>
                  <p className="text-xl sm:text-2xl md:text-3xl font-black text-white font-mono">
                    {wallState?.totalCount || 0}
                  </p>
                </div>
                <div className="p-3.5 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl glass-panel-elevated border border-emerald-500/20">
                  <p className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-wider mb-1 truncate">
                    Tampil di Dinding
                  </p>
                  <p className="text-xl sm:text-2xl md:text-3xl font-black text-emerald-400 font-mono">
                    {wallState?.activeCount || 0}
                  </p>
                </div>
                <div className="p-3.5 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl glass-panel-elevated border border-violet-500/20">
                  <p className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-wider mb-1 truncate">
                    Uptime Server
                  </p>
                  <p className="text-xl sm:text-2xl md:text-3xl font-black text-violet-300 font-mono">
                    {stats ? `${Math.floor(stats.systemUptime / 60)}m` : '0m'}
                  </p>
                </div>
                <div className="p-3.5 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl glass-panel-elevated border border-white/10">
                  <p className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-wider mb-1 truncate">
                    Memori RAM (RSS)
                  </p>
                  <p className="text-xl sm:text-2xl md:text-3xl font-black text-slate-200 font-mono">
                    {stats ? `${Math.round(stats.memoryUsage.rss / 1024 / 1024)} MB` : '-'}
                  </p>
                </div>
              </div>

              {/* Master Action Buttons */}
              <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl glass-panel-elevated border border-white/10 flex flex-col gap-3.5 sm:gap-4">
                <h3 className="text-base sm:text-lg font-bold text-white">Kontrol Langsung Dinding 3D</h3>
                <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-4">
                  {/* Pause / Resume Button */}
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-4 sm:px-6 py-3 sm:py-3.5 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all shadow-lg ${
                      wallState?.isPaused
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/30'
                        : 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-500/30'
                    }`}
                  >
                    {wallState?.isPaused ? (
                      <>
                        <Play className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                        <span>Lanjutkan Dinding (Resume Wall)</span>
                      </>
                    ) : (
                      <>
                        <Pause className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                        <span>Jeda Dinding Sementara (Pause Wall)</span>
                      </>
                    )}
                  </button>

                  {/* Clear Wall Visual State */}
                  <button
                    type="button"
                    onClick={handleClearWall}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-4 sm:px-6 py-3 sm:py-3.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-rose-300 font-bold text-xs sm:text-sm tracking-wide transition-all"
                  >
                    <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                    <span>Bersihkan Tampilan Visual Dinding (Clear Visual)</span>
                  </button>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-400 italic leading-relaxed">
                  *Catatan: Tombol &ldquo;Bersihkan Tampilan Visual&rdquo; hanya mengosongkan kanvas 3D untuk sesi baru. Seluruh data pengunjung tetap tersimpan utuh di SQLite dan dapat diekspor kapan saja.
                </p>
              </div>

              {/* Dual Screen Launch Links */}
              <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl glass-panel border border-white/10 flex flex-col gap-3">
                <h3 className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-wider">
                  Akses Tampilan Layar:
                </h3>
                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4">
                  <a
                    href="/input"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto text-center px-4 py-2.5 rounded-xl glass-button text-cyan-400 font-semibold text-xs sm:text-sm hover:underline"
                  >
                    Buka Layar 1 (Kiosk Input /input) &rarr;
                  </a>
                  <a
                    href="/wall"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto text-center px-4 py-2.5 rounded-xl glass-button text-violet-400 font-semibold text-xs sm:text-sm hover:underline"
                  >
                    Buka Layar 2 (3D Word Wall /wall) &rarr;
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MODERATION */}
          {activeTab === 'contributions' && (
            <div className="max-w-6xl flex flex-col gap-3.5 sm:gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white">Moderasi Kontribusi Pengunjung</h2>
                  <p className="text-xs text-slate-400">
                    Sembunyikan nama atau kata yang tidak pantas secara instan tanpa menghapus dari database.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-400 self-start sm:self-auto">
                  Total: {contributions.length} catatan
                </span>
              </div>

              {/* Search Bar */}
              <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={contribSearch}
                  onChange={(e) => setContribSearch(e.target.value)}
                  placeholder="Cari nama pengunjung atau kata..."
                  className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              {/* Mobile View: Card List (< sm) */}
              <div className="flex flex-col gap-2.5 sm:hidden">
                {filteredContributions.map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-xl glass-panel border border-white/10 flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm truncate">{c.visitor_name}</span>
                          <span className="font-mono text-[10px] text-slate-500">#{c.id}</span>
                        </div>
                        <p className="font-black text-cyan-300 text-base uppercase tracking-wider">{c.word_text}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                          c.moderation_status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {c.moderation_status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-white/5 pt-2">
                      <span className="font-mono">{c.created_at.replace('T', ' ').substring(0, 16)}</span>
                      <button
                        type="button"
                        onClick={() => handleModerate(c.id, c.moderation_status)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          c.moderation_status === 'approved'
                            ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30'
                        }`}
                      >
                        {c.moderation_status === 'approved' ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Sembunyikan</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Tampilkan</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
                {filteredContributions.length === 0 && (
                  <p className="text-center py-6 text-xs text-slate-500">Tidak ada kontribusi yang cocok.</p>
                )}
              </div>

              {/* Tablet & Desktop View: Table (>= sm) */}
              <div className="hidden sm:block overflow-x-auto rounded-2xl glass-panel border border-white/10">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5 text-xs uppercase tracking-wider text-slate-400">
                      <th className="p-3.5 sm:p-4">ID</th>
                      <th className="p-3.5 sm:p-4">Nama Pengunjung</th>
                      <th className="p-3.5 sm:p-4">Kata Terpilih</th>
                      <th className="p-3.5 sm:p-4">Kategori</th>
                      <th className="p-3.5 sm:p-4">Waktu</th>
                      <th className="p-3.5 sm:p-4">Status</th>
                      <th className="p-3.5 sm:p-4 text-right">Aksi Moderasi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContributions.map((c) => (
                      <tr key={c.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="p-3.5 sm:p-4 font-mono text-slate-400">#{c.id}</td>
                        <td className="p-3.5 sm:p-4 font-semibold text-white">{c.visitor_name}</td>
                        <td className="p-3.5 sm:p-4 font-bold text-cyan-300">{c.word_text}</td>
                        <td className="p-3.5 sm:p-4 text-xs text-slate-400">{c.word_category}</td>
                        <td className="p-3.5 sm:p-4 font-mono text-xs text-slate-400">
                          {c.created_at.replace('T', ' ').substring(0, 19)}
                        </td>
                        <td className="p-3.5 sm:p-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                              c.moderation_status === 'approved'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            {c.moderation_status}
                          </span>
                        </td>
                        <td className="p-3.5 sm:p-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleModerate(c.id, c.moderation_status)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                              c.moderation_status === 'approved'
                                ? 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 border border-rose-500/20'
                                : 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/20'
                            }`}
                          >
                            {c.moderation_status === 'approved' ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>Sembunyikan</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>Tampilkan</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredContributions.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-xs text-slate-500">
                          Tidak ada kontribusi yang cocok dengan pencarian.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: WORDS VOCABULARY */}
          {activeTab === 'words' && (
            <div className="max-w-6xl flex flex-col gap-3.5 sm:gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white">Kelola 50 Kata Pilihan</h2>
                  <p className="text-xs text-slate-400">
                    Aktifkan atau nonaktifkan kata tertentu dari daftar pilihan pengunjung di Kiosk.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-400 self-start sm:self-auto">
                  Total: {words.length} Kata
                </span>
              </div>

              {/* Search Bar */}
              <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={wordSearch}
                  onChange={(e) => setWordSearch(e.target.value)}
                  placeholder="Cari kata atau kategori..."
                  className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                {filteredWords.map((w) => (
                  <div
                    key={w.id}
                    className={`p-3.5 sm:p-4 rounded-xl border flex items-center justify-between transition-all ${
                      w.enabled === 1
                        ? 'glass-panel border-white/10'
                        : 'bg-rose-950/20 border-rose-500/20 opacity-60'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-white text-sm sm:text-base truncate">{w.text}</p>
                      <p className="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider">{w.category}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleWord(w.id, w.enabled)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                        w.enabled === 1
                          ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                          : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                      }`}
                    >
                      {w.enabled === 1 ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: DATABASE & BACKUP & EXPORT */}
          {activeTab === 'database' && (
            <div className="max-w-4xl flex flex-col gap-5 sm:gap-8">
              {/* Export CSV Section */}
              <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl glass-panel-elevated border border-white/10 flex flex-col gap-3.5 sm:gap-4">
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Download className="w-5 h-5 text-cyan-400 shrink-0" />
                  <span>Ekspor Kontribusi ke CSV</span>
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Unduh seluruh rekaman kontribusi pengunjung dalam format file CSV standar (kompatibel Excel & Google Sheets).
                </p>
                <div>
                  <a
                    href={ApiService.getExportCsvUrl(pin)}
                    download
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-cyan-500/20 transition-all"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Unduh File CSV Sekarang</span>
                  </a>
                </div>
              </div>

              {/* Database Backup Section */}
              <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl glass-panel-elevated border border-white/10 flex flex-col gap-3.5 sm:gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-violet-400 shrink-0" />
                    <span>Cadangan Database SQLite (Backups)</span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleCreateBackup}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs tracking-wide transition-all shadow-md text-center"
                  >
                    + Buat Backup Sekarang
                  </button>
                </div>
                <p className="text-xs text-slate-400">
                  File cadangan disimpan secara lokal di folder <code className="font-mono text-cyan-300">/backups</code>.
                </p>

                {/* Backup List */}
                <div className="flex flex-col gap-2 mt-2">
                  {backups.map((b) => (
                    <div
                      key={b.filename}
                      className="p-3.5 sm:p-4 rounded-xl glass-panel border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-slate-200 font-semibold text-xs sm:text-sm truncate">{b.filename}</p>
                        <p className="text-[11px] sm:text-xs text-slate-400">
                          Ukuran: {Math.round(b.sizeBytes / 1024)} KB &bull; Dibuat:{' '}
                          {b.createdAt.replace('T', ' ').substring(0, 16)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRestoreBackup(b.filename)}
                        className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-semibold text-center"
                      >
                        Pulihkan (Restore)
                      </button>
                    </div>
                  ))}

                  {backups.length === 0 && (
                    <p className="text-xs text-slate-500 italic py-4">Belum ada file cadangan yang dibuat.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: AUDIT LOGS */}
          {activeTab === 'logs' && (
            <div className="max-w-5xl flex flex-col gap-3.5 sm:gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white">Log Audit Operasional</h2>
                  <p className="text-xs text-slate-400">
                    Catatan peristiwa sistem, pengiriman kontribusi, dan aksi operator.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-400">{logs.length} catatan log</span>
              </div>

              <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl glass-panel border border-white/10 font-mono text-xs flex flex-col gap-2 max-h-[60vh] sm:max-h-[600px] overflow-y-auto">
                {logs.map((l) => (
                  <div key={l.id} className="pb-2 border-b border-white/5 flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
                    <span className="text-slate-500 flex-shrink-0 text-[11px]">
                      {l.timestamp.replace('T', ' ').substring(0, 19)}
                    </span>
                    <span className="text-cyan-400 font-bold flex-shrink-0 text-[11px]">[{l.action}]</span>
                    <span className="text-slate-300 break-words">{l.details}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
