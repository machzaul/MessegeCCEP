import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Contribution, SpatialWordItem } from '../../types';
import { ApiService } from '../../services/api';
import { getSocket } from '../../services/socket';
import { SpatialLayoutManager } from '../../three/layout/SpatialLayoutManager';
import { WallScene } from '../../three/scene/WallScene';
import { WallFallback2D } from './WallFallback2D';
import {
  CenturyWallV5Canvas,
  CenturyWallHandle,
  fakeVisitorName,
  pickRandomWord,
} from './CenturyWallV5Canvas';
import { NetworkQrModal } from '../../components/NetworkQrModal';
import { PauseCircle, QrCode, Play, Monitor } from 'lucide-react';

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export type ResolutionPreset = 'auto' | '2560x1024' | '5906x2362' | '5376x1536' | '1920x1152' | '1920x1080';

export const WordWall: React.FC = () => {
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [latestIncoming, setLatestIncoming] = useState<Contribution | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [viewMode, setViewMode] = useState<'v6' | '3d' | '2d'>('v6');
  const [showTechHUD, setShowTechHUD] = useState(false);
  const [showToolbar, setShowToolbar] = useState(false);
  const [showMockup, setShowMockup] = useState(false);
  const [isAuto, setIsAuto] = useState(false);
  const [activeScenario, setActiveScenario] = useState<'live' | number>('live');
  const [resolutionPreset, setResolutionPreset] = useState<ResolutionPreset>('auto');
  const [ccepLogoScaleX, setCcepLogoScaleX] = useState<number>(0.76);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);

  const [windowSize, setWindowSize] = useState({
    w: window.innerWidth,
    h: window.innerHeight,
  });

  const canvasHandleRef = useRef<CenturyWallHandle>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const autoTimerRef = useRef<number | null>(null);

  // Track window resizing
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        w: window.innerWidth,
        h: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Compute responsive dimensions and scale factor
  const dimensions = useMemo(() => {
    const winW = windowSize.w;
    const winH = windowSize.h - (showToolbar ? 62 : 0);

    if (resolutionPreset === '2560x1024') {
      const targetW = 2560;
      const targetH = 1024;
      const scale = Math.min(winW / targetW, winH / targetH);
      return { width: targetW, height: targetH, scaleFactor: scale };
    }

    if (resolutionPreset === '5906x2362') {
      const targetW = 5906;
      const targetH = 2362;
      const scale = Math.min(winW / targetW, winH / targetH);
      return { width: targetW, height: targetH, scaleFactor: scale };
    }

    if (resolutionPreset === '5376x1536') {
      const targetW = 5376;
      const targetH = 1536;
      const scale = Math.min(winW / targetW, winH / targetH);
      return { width: targetW, height: targetH, scaleFactor: scale };
    }

    if (resolutionPreset === '1920x1152') {
      const targetW = 1920;
      const targetH = 1152;
      const scale = Math.min(winW / targetW, winH / targetH);
      return { width: targetW, height: targetH, scaleFactor: scale };
    }

    if (resolutionPreset === '1920x1080') {
      const targetW = 1920;
      const targetH = 1080;
      const scale = Math.min(winW / targetW, winH / targetH);
      return { width: targetW, height: targetH, scaleFactor: scale };
    }

    // Default 'auto' mode:
    // If the physical viewport is ultra-wide (e.g. 5906x2362 on LED 5x2m, or 5376x1536 on LED 5x3m),
    // it runs 1:1 natively at the exact resolution!
    return {
      width: Math.max(1280, winW),
      height: Math.max(720, winH),
      scaleFactor: 1,
    };
  }, [resolutionPreset, windowSize, showToolbar]);

  // Sync contributions from API for live mode
  const syncState = useCallback(async () => {
    try {
      const data = await ApiService.getContributions({ limit: 250, respect_watermark: true });
      setContributions(data.contributions);
      setIsPaused(data.wallState.isPaused);
    } catch (err) {
      console.error('[WordWall] Sync error:', err);
    }
  }, []);

  useEffect(() => {
    syncState();
    const pollInterval = setInterval(syncState, 15000);
    return () => clearInterval(pollInterval);
  }, [syncState]);

  // Socket.IO event listeners
  useEffect(() => {
    const socket = getSocket();

    const handleNewContribution = (contribution: Contribution) => {
      setContributions((prev) => [contribution, ...prev]);
      setLatestIncoming(contribution);
    };

    const handleWallState = (state: { isPaused: boolean }) => {
      setIsPaused(state.isPaused);
    };

    socket.on('contribution:new', handleNewContribution);
    socket.on('wall:state', handleWallState);

    return () => {
      socket.off('contribution:new', handleNewContribution);
      socket.off('wall:state', handleWallState);
    };
  }, []);

  // Auto arrival simulation loop
  useEffect(() => {
    if (isAuto) {
      autoTimerRef.current = window.setInterval(() => {
        canvasHandleRef.current?.arrive({
          name: fakeVisitorName(),
          word: pickRandomWord(),
        });
      }, 8000);
    } else if (autoTimerRef.current) {
      clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    return () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    };
  }, [isAuto]);

  // Manual arrival trigger
  const triggerSimulation = useCallback(() => {
    canvasHandleRef.current?.arrive({
      name: fakeVisitorName(),
      word: pickRandomWord(),
    });
  }, []);

  // Keyboard shortcuts:
  // - Shift + D: tech telemetry HUD
  // - F or double click: toggle native browser fullscreen
  // - P: toggle Network QR Code modal
  // - S or Space: trigger simulated entry
  // - M: toggle TV mockup frame
  // - T: toggle operator scenario toolbar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        setShowTechHUD((prev) => !prev);
      } else if (e.key === 'f' || e.key === 'F') {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      } else if (e.key === 'p' || e.key === 'P') {
        setShowQrModal((prev) => !prev);
      } else if (e.key === 's' || e.key === 'S' || e.key === ' ') {
        triggerSimulation();
      } else if (e.key === 'm' || e.key === 'M') {
        setShowMockup((prev) => !prev);
      } else if (e.key === 't' || e.key === 'T') {
        setShowToolbar((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerSimulation]);

  // WebGL Fallback detection
  useEffect(() => {
    if (!isWebGLAvailable() && viewMode === '3d') {
      setViewMode('v6');
    }
  }, [viewMode]);

  // Convert contributions to spatial word items for fallback 3D scene
  const spatialItems: SpatialWordItem[] = useMemo(() => {
    if (viewMode !== '3d') return [];
    return SpatialLayoutManager.calculateLayout(contributions);
  }, [contributions, viewMode]);

  const handleDoubleClick = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleScenarioChange = (sc: 'live' | number) => {
    setActiveScenario(sc);
    canvasHandleRef.current?.setScenario(sc);
  };

  return (
    <div
      ref={stageContainerRef}
      onDoubleClick={handleDoubleClick}
      className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#050001] select-none flex flex-col"
      title="Double click or press F for Fullscreen · Press S to simulate · Press P for Network QR · Press T for Menu"
    >
      {/* Optional Operator / Review Toolbar (Press T or toggle from corner) */}
      {showToolbar && (
        <div className="wall-bar animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="name">
            <b>Century Wall (30 Words)</b>
            <span>LED {dimensions.width === 2560 ? '2560×1024 (5×2m)' : dimensions.width === 5906 ? '5×2 m' : dimensions.width === 5376 ? '5×3 m' : 'Auto Responsif'} · {dimensions.width}×{dimensions.height} px · CCEP Sales Rally 2027</span>
          </div>

          {/* Resolution Selector */}
          <div className="wall-group">
            <label>Resolusi:</label>
            <div className="wall-seg">
              <button
                type="button"
                aria-pressed={resolutionPreset === 'auto'}
                onClick={() => setResolutionPreset('auto')}
                title="Menyesuaikan otomatis ke ukuran layar penuh / monitor yang digunakan"
              >
                Auto <small>Responsif</small>
              </button>
              <button
                type="button"
                aria-pressed={resolutionPreset === '2560x1024'}
                onClick={() => setResolutionPreset('2560x1024')}
                title="Preset LED Wall 2560×1024 px (5×2m)"
              >
                2560×1024 <small>LED 5×2m</small>
              </button>
              <button
                type="button"
                aria-pressed={resolutionPreset === '5906x2362'}
                onClick={() => setResolutionPreset('5906x2362')}
                title="Khusus LED Wall 5×2 meter (5906×2362 px)"
              >
                5906×2362 <small>LED 5×2m</small>
              </button>
              <button
                type="button"
                aria-pressed={resolutionPreset === '5376x1536'}
                onClick={() => setResolutionPreset('5376x1536')}
                title="Khusus LED Wall 5×3 meter (5376×1536 px)"
              >
                5376×1536 <small>LED 5×3m</small>
              </button>
              <button
                type="button"
                aria-pressed={resolutionPreset === '1920x1152'}
                onClick={() => setResolutionPreset('1920x1152')}
              >
                1920×1152 <small>5:3 LED</small>
              </button>
              <button
                type="button"
                aria-pressed={resolutionPreset === '1920x1080'}
                onClick={() => setResolutionPreset('1920x1080')}
              >
                1920×1080 <small>16:9 FHD</small>
              </button>
            </div>
          </div>

          {/* Skenario Selector */}
          <div className="wall-group">
            <label>Skenario:</label>
            <div className="wall-seg">
              <button
                type="button"
                aria-pressed={activeScenario === 'live'}
                onClick={() => handleScenarioChange('live')}
              >
                Live <small>Database</small>
              </button>
              <button
                type="button"
                aria-pressed={activeScenario === 0}
                onClick={() => handleScenarioChange(0)}
              >
                Kosong <small>0 kata</small>
              </button>
              <button
                type="button"
                aria-pressed={activeScenario === 1}
                onClick={() => handleScenarioChange(1)}
              >
                1 kata
              </button>
              <button
                type="button"
                aria-pressed={activeScenario === 2}
                onClick={() => handleScenarioChange(2)}
              >
                2 kata
              </button>
              <button
                type="button"
                aria-pressed={activeScenario === 650}
                onClick={() => handleScenarioChange(650)}
              >
                Ramai <small>650</small>
              </button>
              <button
                type="button"
                aria-pressed={activeScenario === 2400}
                onClick={() => handleScenarioChange(2400)}
              >
                Sangat ramai <small>2.4k</small>
              </button>
            </div>
          </div>

          {/* Logo Condensation Selector */}
          <div className="wall-group">
            <label>Logo CCEP:</label>
            <div className="wall-seg">
              <button
                type="button"
                aria-pressed={ccepLogoScaleX === 0.7}
                onClick={() => setCcepLogoScaleX(0.7)}
                title="Padatkan lebar logo 30% (untuk LED yang sangat ketarik lebar)"
              >
                70% <small>Ekstra</small>
              </button>
              <button
                type="button"
                aria-pressed={ccepLogoScaleX === 0.76}
                onClick={() => setCcepLogoScaleX(0.76)}
                title="Padatkan lebar logo 24% agar tidak bantet/ketarik"
              >
                76% <small>Padat</small>
              </button>
              <button
                type="button"
                aria-pressed={ccepLogoScaleX === 0.85}
                onClick={() => setCcepLogoScaleX(0.85)}
                title="Padatkan lebar logo 15%"
              >
                85% <small>Sedang</small>
              </button>
              <button
                type="button"
                aria-pressed={ccepLogoScaleX === 1}
                onClick={() => setCcepLogoScaleX(1)}
                title="Proporsi file asli 100%"
              >
                100% <small>Asli</small>
              </button>
            </div>
          </div>

          <div className="wall-group">
            <button
              type="button"
              className="wall-tbtn primary cursor-pointer"
              onClick={triggerSimulation}
              title="Shortcut: S atau Spasi"
            >
              <Play className="w-4 h-4 fill-current" />
              Simulasi kata masuk
            </button>

            <button
              type="button"
              className="wall-tbtn cursor-pointer"
              aria-pressed={isAuto}
              onClick={() => setIsAuto(!isAuto)}
            >
              Auto (8s)
            </button>

            <button
              type="button"
              className="wall-tbtn cursor-pointer"
              aria-pressed={showMockup}
              onClick={() => setShowMockup(!showMockup)}
            >
              <Monitor className="w-4 h-4" />
              Mockup
            </button>

            <button
              type="button"
              className="wall-tbtn cursor-pointer"
              onClick={() => setShowQrModal(true)}
            >
              <QrCode className="w-4 h-4" />
              [P] QR Kiosk
            </button>
          </div>
        </div>
      )}

      {/* Main Responsive Stage */}
      <div
        className={`wall-stage ${!showMockup ? 'bare' : ''}`}
        style={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          className="wall-fit"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
            transform: `translate(-50%, -50%) scale(${dimensions.scaleFactor})`,
            transformOrigin: 'center center',
          }}
        >
          <div
            className="wall-tv"
            style={{
              padding: showMockup ? '22px' : '0',
            }}
          >
            <div
              className="scr"
              style={{
                width: `${dimensions.width}px`,
                height: `${dimensions.height}px`,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* V6 Canvas Stage (30 Slots · Dynamic Stage Dimensions) */}
              {viewMode === 'v6' && (
                <CenturyWallV5Canvas
                  ref={canvasHandleRef}
                  contributions={contributions}
                  latestIncoming={latestIncoming}
                  activeScenario={activeScenario}
                  stageWidth={dimensions.width}
                  stageHeight={dimensions.height}
                  logoScaleX={ccepLogoScaleX}
                />
              )}

              {/* 3D Fallback Scene */}
              {viewMode === '3d' && (
                <WallScene
                  items={spatialItems}
                  highlightId={null}
                  quality="high"
                />
              )}

              {/* 2D Fallback */}
              {viewMode === '2d' && (
                <WallFallback2D contributions={contributions} />
              )}
            </div>

            {/* TV Bezel Logo Dot (hidden in bare stage) */}
            <div className="logo-dot" />
          </div>

          {/* TV Stand (hidden in bare stage) */}
          <div className="wall-stand" />
        </div>

        {/* Display Resolution Footnote in Mockup mode */}
        {showMockup && (
          <div className="wall-size">
            LED {dimensions.width === 2560 || dimensions.width === 5906 ? '5×2 m' : dimensions.width === 5376 ? '5×3 m' : 'Display'} · {dimensions.width}×{dimensions.height} px
          </div>
        )}
      </div>

      {/* Network QR Code Access Modal (Press P to toggle) */}
      <NetworkQrModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
      />

      {/* Operator Paused Notice */}
      {isPaused && (
        <div className="absolute top-16 inset-x-0 flex justify-center pointer-events-none z-50">
          <div className="px-6 py-2.5 rounded-[2px] bg-[rgba(10,0,2,0.85)] border border-[#E4000F] text-[#EFECEB] font-label text-sm uppercase tracking-[3px] flex items-center gap-2.5 shadow-2xl">
            <PauseCircle className="w-4 h-4 text-[#E4000F]" />
            <span>INSTALLATION PAUSED BY OPERATOR</span>
          </div>
        </div>
      )}

      {/* Technician Telemetry (Shift + D) */}
      {showTechHUD && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[rgba(10,0,2,0.85)] px-4 py-2 rounded-[2px] border border-white/15 z-50 flex items-center gap-4 text-xs font-mono text-[#A59B9C]">
          <span>Resolution: {dimensions.width}×{dimensions.height}</span>
          <span>&bull;</span>
          <span>Scale: {dimensions.scaleFactor.toFixed(3)}</span>
          <span>&bull;</span>
          <span>Preset: {resolutionPreset.toUpperCase()}</span>
          <span>&bull;</span>
          <span>{contributions.length} WORDS</span>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'v6' ? '3d' : 'v6')}
            className="hover:text-white underline cursor-pointer"
          >
            Mode: {viewMode.toUpperCase()}
          </button>
        </div>
      )}
    </div>
  );
};
