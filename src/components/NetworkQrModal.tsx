import React, { useEffect, useState, useMemo } from 'react';
import QRCode from 'qrcode';
import { ApiService } from '../services/api';
import { QrCode, Wifi, Copy, Check, X, RefreshCw, Smartphone, Globe, Edit2 } from 'lucide-react';

interface NetworkQrModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NetworkQrModal: React.FC<NetworkQrModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'kiosk' | 'wifi'>('kiosk');
  const [localIps, setLocalIps] = useState<string[]>([]);
  const [selectedIp, setSelectedIp] = useState<string>(() => {
    if (typeof window !== 'undefined' && window.location.hostname && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return window.location.hostname;
    }
    return '';
  });
  const [port, setPort] = useState<string>('5173');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isEditingIp, setIsEditingIp] = useState<boolean>(false);

  // Wi-Fi QR Helper state (saved in localStorage for venue convenience)
  const [wifiSsid, setWifiSsid] = useState<string>(() => {
    const saved = localStorage.getItem('event_wifi_ssid');
    return saved && saved.trim() !== '' ? saved : 'ccep-shakeshake';
  });
  const [wifiPass, setWifiPass] = useState<string>(() => {
    const saved = localStorage.getItem('event_wifi_pass');
    return saved && saved.trim() !== '' ? saved : 'ccep12345678';
  });
  const [wifiQrUrl, setWifiQrUrl] = useState<string>('');

  // Fetch local network info from server API
  const fetchNetworkInfo = async () => {
    setIsLoading(true);
    try {
      const info = await ApiService.getNetworkInfo();
      // Filter out localhost and 127.0.0.1 so the QR is strictly for local network (HP/mobile access)
      const validLanIps = (info.localIps || []).filter(
        (ip) => ip && ip !== 'localhost' && ip !== '127.0.0.1' && !ip.startsWith('127.')
      );

      if (validLanIps.length > 0) {
        setLocalIps(validLanIps);
        setSelectedIp(validLanIps[0]);
      } else if (info.primaryIp && info.primaryIp !== 'localhost' && info.primaryIp !== '127.0.0.1') {
        setLocalIps([info.primaryIp]);
        setSelectedIp(info.primaryIp);
      } else {
        const fallback = (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1')
          ? window.location.hostname
          : '127.0.0.1';
        setLocalIps([fallback]);
        setSelectedIp(fallback);
      }

      // Default to client dev port 5173 (or current window port)
      const activePort = window.location.port || '5173';
      setPort(activePort);
    } catch (err) {
      console.error('[NetworkQrModal] Failed to fetch network info:', err);
      const fallback = (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1')
        ? window.location.hostname
        : '127.0.0.1';
      setLocalIps([fallback]);
      setSelectedIp(fallback);
      setPort(window.location.port || '5173');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNetworkInfo();
    }
  }, [isOpen]);

  // Compute target URL to open kiosk page on mobile
  const targetKioskUrl = useMemo(() => {
    const protocol = window.location.protocol || 'http:';
    const host = selectedIp || (typeof window !== 'undefined' ? window.location.hostname : '') || '127.0.0.1';
    const portPart = port ? `:${port}` : '';
    return `${protocol}//${host}${portPart}/`;
  }, [selectedIp, port]);

  // Generate QR for Kiosk URL
  useEffect(() => {
    if (!targetKioskUrl) return;
    QRCode.toDataURL(targetKioskUrl, {
      width: 400,
      margin: 1,
      color: {
        dark: '#140003',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('[QR] Generation error:', err));
  }, [targetKioskUrl]);

  // Generate QR for Wi-Fi Quick Connect
  useEffect(() => {
    if (!wifiSsid) {
      setWifiQrUrl('');
      return;
    }
    const wifiString = `WIFI:T:WPA;S:${wifiSsid};P:${wifiPass};;`;
    QRCode.toDataURL(wifiString, {
      width: 400,
      margin: 1,
      color: {
        dark: '#140003',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        setWifiQrUrl(url);
        localStorage.setItem('event_wifi_ssid', wifiSsid);
        localStorage.setItem('event_wifi_pass', wifiPass);
      })
      .catch((err) => console.error('[QR Wi-Fi] Error:', err));
  }, [wifiSsid, wifiPass]);

  // Copy to clipboard handler
  const handleCopy = () => {
    navigator.clipboard.writeText(targetKioskUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Close on Escape or P
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-xl p-4 sm:p-6 transition-all duration-300"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[580px] rounded-2xl bg-gradient-to-b from-[#1c080b] to-[#0c0204] border-2 border-[#E4000F]/60 shadow-[0_20px_80px_rgba(228,0,15,0.35)] overflow-hidden text-white flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-[#E4000F]/20 border border-[#E4000F]/50 flex items-center justify-center text-[#ff2b36]">
              <QrCode className="size-5" />
            </div>
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold tracking-wide uppercase text-white">
                Akses Jaringan Wi-Fi / LAN
              </h3>
              <p className="text-xs text-[#b3a8a9] font-medium">
                Pindai QR dengan HP untuk langsung membuka halaman input kata
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors"
            title="Tutup (ESC / P)"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex px-6 pt-4 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('kiosk')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
              activeTab === 'kiosk'
                ? 'bg-[#E4000F] text-white shadow-lg shadow-[#E4000F]/30'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Smartphone className="size-4" />
            <span>QR Input Kata (HP)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wifi')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
              activeTab === 'wifi'
                ? 'bg-[#E4000F] text-white shadow-lg shadow-[#E4000F]/30'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Wifi className="size-4" />
            <span>Info & QR Wi-Fi</span>
          </button>
        </div>

        {/* Tab 1: Kiosk URL QR Code */}
        {activeTab === 'kiosk' && (
          <div className="p-6 flex flex-col items-center">
            {/* QR Card Container */}
            <div className="relative p-3.5 bg-white rounded-2xl shadow-2xl border-4 border-[#E4000F]/20 flex items-center justify-center">
              {isLoading || !qrDataUrl ? (
                <div className="size-[280px] flex items-center justify-center text-gray-500 gap-2">
                  <RefreshCw className="size-6 animate-spin text-[#E4000F]" />
                  <span className="text-sm font-semibold">Memuat QR Code...</span>
                </div>
              ) : (
                <img
                  src={qrDataUrl}
                  alt="QR Code Input Station"
                  className="size-[260px] sm:size-[290px] rounded-lg block"
                />
              )}
            </div>

            {/* URL Display Box */}
            <div className="mt-5 w-full bg-black/50 border border-white/20 rounded-xl p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Globe className="size-4 text-[#ff2b36] shrink-0" />
                <span className="text-xs sm:text-sm font-mono text-emerald-300 font-bold truncate">
                  {targetKioskUrl}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#E4000F] text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="size-3.5 text-green-400" />
                    <span className="text-green-300">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>

            {/* IP Control Box (Ensure never stuck on localhost) */}
            <div className="mt-3.5 w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-white/70 font-medium flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
                  Alamat IP Wi-Fi Server:
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingIp(!isEditingIp)}
                  className="text-white/50 hover:text-white flex items-center gap-1 text-[11px] underline"
                >
                  <Edit2 className="size-3" />
                  <span>{isEditingIp ? 'Selesai' : 'Ubah IP/Port'}</span>
                </button>
              </div>

              {isEditingIp ? (
                <div className="grid grid-cols-3 gap-2 mt-1">
                  <input
                    type="text"
                    value={selectedIp}
                    onChange={(e) => setSelectedIp(e.target.value)}
                    placeholder="IP (misal 10.10.99.226)"
                    className="col-span-2 bg-[#250a0f] border border-[#E4000F]/60 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none"
                  />
                  <input
                    type="text"
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    placeholder="Port (5173)"
                    className="bg-[#250a0f] border border-[#E4000F]/60 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none"
                  />
                </div>
              ) : (
                <div className="flex items-center justify-between text-white/90">
                  <span className="font-mono text-emerald-400 font-bold bg-black/40 px-2 py-0.5 rounded">
                    {selectedIp}:{port}
                  </span>
                  {localIps.length > 1 && (
                    <select
                      value={selectedIp}
                      onChange={(e) => setSelectedIp(e.target.value)}
                      className="bg-[#250a0f] border border-white/20 rounded px-2 py-1 text-white font-mono text-[11px] focus:outline-none"
                    >
                      {localIps.map((ip) => (
                        <option key={ip} value={ip}>
                          Pilih: {ip}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
            </div>

            {/* Instruction Tip */}
            <p className="mt-4 text-center text-xs text-[#b3a8a9] leading-relaxed">
              Pastikan smartphone pengunjung terhubung ke Wi-Fi yang sama dengan laptop. Kamera HP akan langsung membuka link lokal di atas.
            </p>
          </div>
        )}

        {/* Tab 2: Wi-Fi Quick Connect */}
        {activeTab === 'wifi' && (
          <div className="p-6 flex flex-col items-center">
            <p className="text-xs text-[#b3a8a9] text-center mb-4">
              Ketik nama & password Wi-Fi lokasi acara agar pengunjung dapat langsung terhubung ke Wi-Fi dengan sekali scan kamera HP.
            </p>

            <div className="w-full grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-white/60 mb-1">
                  Nama Wi-Fi (SSID)
                </label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="Nama Wi-Fi Venue..."
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#E4000F]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-white/60 mb-1">
                  Password Wi-Fi
                </label>
                <input
                  type="text"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  placeholder="Password Wi-Fi..."
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#E4000F]"
                />
              </div>
            </div>

            {wifiQrUrl ? (
              <div className="p-3 bg-white rounded-2xl shadow-xl border-4 border-[#E4000F]/20">
                <img
                  src={wifiQrUrl}
                  alt="QR Code Wi-Fi"
                  className="size-[220px] rounded-lg block"
                />
              </div>
            ) : (
              <div className="size-[220px] rounded-2xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center p-4 text-center text-white/40">
                <Wifi className="size-8 mb-2 text-[#E4000F]" />
                <span className="text-xs">Ketik nama Wi-Fi di atas untuk membuat QR Code otomatis</span>
              </div>
            )}
          </div>
        )}

        {/* Modal Footer Note */}
        <div className="px-6 py-3 bg-black/50 border-t border-white/10 flex items-center justify-between text-[11px] text-[#b3a8a9]">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="size-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
            IP Aktif: <b className="text-emerald-400 font-mono">{selectedIp}</b>
          </span>
          <span className="font-mono text-white/60 bg-white/10 px-2 py-0.5 rounded">
            Tekan [ P ] untuk tutup
          </span>
        </div>
      </div>
    </div>
  );
};
