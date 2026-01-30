"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createSandbox as createMockSandbox, createEmptySandbox, type SandboxData } from "@/lib/sandbox-data";
import * as api from "@/lib/api";
import AgentChat from "@/components/AgentChat";

// Live code preview component for each sandbox
function LiveCodePreview({ sandbox, isSelected }: { sandbox: SandboxData; isSelected: boolean }) {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const lineIndexRef = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const allLines = useMemo(() =>
    sandbox.fullCode.map(line => {
      if (line.type === 'output') return `>>> ${line.text.replace('>>> ', '')}`;
      if (line.type === 'comment') return line.text;
      return line.text;
    }).filter(line => line.trim() !== ''),
    [sandbox.fullCode]
  );

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (sandbox.status === 'paused') {
      const frozenIndex = Math.floor(allLines.length * 0.6);
      setVisibleLines(allLines.slice(Math.max(0, frozenIndex - 3), frozenIndex + 1));
      return;
    }

    lineIndexRef.current = 0;
    setVisibleLines([]);

    const startDelay = (sandbox.id % 6) * 400;

    const timeout = setTimeout(() => {
      const interval = 600 + (sandbox.id % 5) * 100;
      intervalRef.current = setInterval(() => {
        if (lineIndexRef.current < allLines.length) {
          const currentIndex = lineIndexRef.current;
          setVisibleLines(prev => [...prev, allLines[currentIndex]].slice(-4));
          lineIndexRef.current++;
        } else {
          lineIndexRef.current = 0;
          setVisibleLines([]);
        }
      }, interval);
    }, startDelay);

    return () => {
      clearTimeout(timeout);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [sandbox.id, sandbox.status, allLines]);

  const isPaused = sandbox.status === 'paused';

  return (
    <div className={`text-[10px] font-mono leading-tight overflow-hidden h-16 ${
      isPaused ? 'opacity-50' : ''
    } ${
      isSelected ? 'text-cyber-cyan' : 'text-cyber-text/50'
    }`}>
      {visibleLines.map((line, i) => (
        <div key={`${sandbox.id}-${i}`} className={`truncate ${!isPaused ? 'animate-fade-in' : ''}`}>
          {line.startsWith('>>>') ? (
            <>
              <span className="text-cyber-green/60">&gt;&gt;&gt;</span>
              <span className={isSelected ? 'text-cyber-green/60' : 'text-cyber-green/40'}>
                {line.slice(3)}
              </span>
            </>
          ) : line.startsWith('#') || line.startsWith('//') ? (
            <span className="text-cyber-text/40">{line}</span>
          ) : (
            <span>{line}</span>
          )}
        </div>
      ))}
      {visibleLines.length === 0 && !isPaused && (
        <div className="text-cyber-text/20 animate-pulse">initializing...</div>
      )}
    </div>
  );
}

// Live terminal output for inspector
function LiveTerminal({ sandbox, realOutput }: { sandbox: SandboxData; realOutput?: string }) {
  const [visibleLines, setVisibleLines] = useState<typeof sandbox.fullCode>([]);
  const lineIndexRef = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fullCode = useMemo(() => sandbox.fullCode, [sandbox.fullCode]);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (sandbox.status === 'paused') {
      setVisibleLines(fullCode);
      return;
    }

    lineIndexRef.current = 0;
    setVisibleLines([]);

    intervalRef.current = setInterval(() => {
      if (lineIndexRef.current < fullCode.length) {
        const currentIndex = lineIndexRef.current;
        setVisibleLines(prev => [...prev, fullCode[currentIndex]]);
        lineIndexRef.current++;
      } else {
        lineIndexRef.current = 0;
        setVisibleLines([]);
      }
    }, 400);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [sandbox.id, sandbox.status, fullCode]);

  return (
    <div className="flex-1 overflow-y-auto space-y-1 text-[11px] leading-relaxed">
      {realOutput && (
        <div className="mb-4 pb-4 border-b border-cyber-border/20">
          <div className="text-cyber-cyan/60 mb-2">Real Output:</div>
          <pre className="text-cyber-green/80 whitespace-pre-wrap">{realOutput}</pre>
        </div>
      )}
      {visibleLines.map((line, i) => (
        <div key={i} className={sandbox.status === 'running' ? 'animate-fade-in' : ''}>
          {line.type === 'comment' && <span className="text-cyber-text/30">{line.text}</span>}
          {line.type === 'code' && <span className="text-white/60">{line.text}</span>}
          {line.type === 'output' && <span className="text-cyber-green/60">{line.text}</span>}
          {line.type === 'variable' && <span className="text-cyber-cyan/80">{line.text}</span>}
          {line.type === 'string' && <span className="text-cyber-purple/60">{line.text}</span>}
        </div>
      ))}
      {sandbox.status === 'running' && (
        <div className="pt-4 flex items-center gap-2 opacity-30">
          <span className="text-cyber-purple">➜</span>
          <div className="w-1.5 h-3 bg-cyber-purple animate-pulse" />
        </div>
      )}
      {sandbox.status === 'paused' && (
        <div className="pt-4 flex items-center gap-2 opacity-20">
          <span className="text-cyber-purple">➜</span>
          <span className="text-cyber-text/40 text-[9px]">paused</span>
        </div>
      )}
    </div>
  );
}

// Icons
const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <line x1="12" x2="12" y1="8" y2="16" />
    <line x1="8" x2="16" y1="12" y2="12" />
  </svg>
);

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const TerminateIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const SpawnIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const BoltIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
  </svg>
);

const PlayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const LoadingSpinner = () => (
  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

// Extended sandbox type that includes real sandbox ID
interface ExtendedSandbox extends SandboxData {
  realId?: string; // Real Daytona sandbox ID
  isReal?: boolean;
  agentStatus?: "not_installed" | "running" | "starting" | "error";
}

// Tab type for inspector panel
type InspectorTab = "terminal" | "agent";

export default function Home() {
  const [sandboxes, setSandboxes] = useState<ExtendedSandbox[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [cpu, setCpu] = useState(0);
  const [ram, setRam] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpawning, setIsSpawning] = useState(false);
  const [realOutput, setRealOutput] = useState<string>('');
  const [error, setError] = useState<string>('');

  const selectedSandbox = sandboxes.find(s => s.id === selectedId) ?? null;
  const runningSandboxes = sandboxes.filter(s => s.status === 'running');
  const realSandboxCount = sandboxes.filter(s => s.isReal).length;

  // Load real sandboxes on mount
  useEffect(() => {
    loadRealSandboxes();
  }, []);

  const loadRealSandboxes = async () => {
    setIsLoading(true);
    try {
      const realSandboxes = await api.listSandboxes();

      // Convert real sandboxes to our format
      const converted: ExtendedSandbox[] = realSandboxes.map((rs, i) => {
        const mock = createMockSandbox('running');
        return {
          ...mock,
          id: i + 1000, // Use high IDs for real sandboxes
          name: rs.name.toUpperCase(),
          realId: rs.id,
          isReal: true,
          status: rs.status === 'running' ? 'running' : 'paused',
        };
      });

      // Add some empty slots
      const emptySlots: ExtendedSandbox[] = [];
      for (let i = 0; i < 4; i++) {
        const empty = createEmptySandbox();
        emptySlots.push({ ...empty, id: empty.id + 2000 });
      }

      setSandboxes([...converted, ...emptySlots]);

      if (converted.length > 0) {
        setSelectedId(converted[0].id);
      }
    } catch (err: any) {
      console.error('Failed to load sandboxes:', err);
      setError(err.message);

      // Fall back to mock sandboxes
      initMockSandboxes();
    } finally {
      setIsLoading(false);
    }
  };

  const initMockSandboxes = () => {
    const initial: ExtendedSandbox[] = [];
    const emptySlots = [1, 5, 8, 15];
    const pausedSlots = [2, 6, 11];

    for (let i = 0; i < 16; i++) {
      if (emptySlots.includes(i)) {
        initial.push(createEmptySandbox());
      } else if (pausedSlots.includes(i)) {
        initial.push(createMockSandbox('paused'));
      } else {
        initial.push(createMockSandbox('running'));
      }
    }
    setSandboxes(initial);
    const lastRunning = initial.filter(s => s.status === 'running').pop();
    if (lastRunning) setSelectedId(lastRunning.id);
  };

  // Fluctuate metrics
  useEffect(() => {
    if (!selectedSandbox) return;
    setCpu(selectedSandbox.cpu);
    setRam(selectedSandbox.ram);

    const interval = setInterval(() => {
      setCpu(prev => Math.min(100, Math.max(5, prev + (Math.random() - 0.5) * 10)));
      setRam(prev => Math.min(1024, Math.max(50, prev + (Math.random() - 0.5) * 50)));
    }, 2000);

    return () => clearInterval(interval);
  }, [selectedSandbox]);

  const spawnSandbox = useCallback(async () => {
    setIsSpawning(true);
    setError('');
    try {
      const realSandbox = await api.createSandbox();
      const mock = createMockSandbox('running');
      const newSandbox: ExtendedSandbox = {
        ...mock,
        id: Date.now(),
        name: realSandbox.name.toUpperCase(),
        realId: realSandbox.id,
        isReal: true,
      };
      setSandboxes(prev => [...prev, newSandbox]);
      setSelectedId(newSandbox.id);
    } catch (err: any) {
      console.error('Failed to create sandbox:', err);
      setError(err.message);
      // Fall back to mock
      const newSandbox = createMockSandbox('running');
      setSandboxes(prev => [...prev, newSandbox]);
      setSelectedId(newSandbox.id);
    } finally {
      setIsSpawning(false);
    }
  }, []);

  const spawnMultiple = useCallback(async () => {
    setIsSpawning(true);
    setError('');
    for (let i = 0; i < 5; i++) {
      try {
        const realSandbox = await api.createSandbox();
        const mock = createMockSandbox('running');
        const newSandbox: ExtendedSandbox = {
          ...mock,
          id: Date.now() + i,
          name: realSandbox.name.toUpperCase(),
          realId: realSandbox.id,
          isReal: true,
        };
        setSandboxes(prev => [...prev, newSandbox]);
        if (i === 4) setSelectedId(newSandbox.id);
      } catch (err: any) {
        console.error('Failed to create sandbox:', err);
      }
    }
    setIsSpawning(false);
  }, []);

  const terminateSandbox = useCallback(async () => {
    if (!selectedId || !selectedSandbox) return;

    if (selectedSandbox.isReal && selectedSandbox.realId) {
      try {
        await api.deleteSandbox(selectedSandbox.realId);
      } catch (err: any) {
        console.error('Failed to delete sandbox:', err);
      }
    }

    setSandboxes(prev => prev.filter(s => s.id !== selectedId));
    setSelectedId(null);
    setRealOutput('');
  }, [selectedId, selectedSandbox]);

  const [isStarting, setIsStarting] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("terminal");

  const startSandbox = useCallback(async () => {
    if (!selectedSandbox?.isReal || !selectedSandbox.realId) {
      setRealOutput('// This is a mock sandbox');
      return;
    }

    setIsStarting(true);
    setRealOutput('Starting sandbox...');
    try {
      await api.startSandbox(selectedSandbox.realId);
      // Update local state to running
      setSandboxes(prev => prev.map(s =>
        s.id === selectedSandbox.id ? { ...s, status: 'running' as const } : s
      ));
      setRealOutput('Sandbox started! Ready to execute code.');
    } catch (err: any) {
      setRealOutput(`Error: ${err.message}`);
    } finally {
      setIsStarting(false);
    }
  }, [selectedSandbox]);

  const executeCode = useCallback(async () => {
    if (!selectedSandbox?.isReal || !selectedSandbox.realId) {
      setRealOutput('// This is a mock sandbox - no real execution');
      return;
    }

    setRealOutput('Executing...');
    try {
      const code = selectedSandbox.executableCode || `print("Hello from Daytona sandbox!")
import sys
print(f"Python version: {sys.version}")`;

      const result = await api.executeCode(selectedSandbox.realId, code);
      setRealOutput(result.output || '(no output)');
    } catch (err: any) {
      setRealOutput(`Error: ${err.message}`);
    }
  }, [selectedSandbox]);

  const togglePause = (id: number) => {
    setSandboxes(prev => prev.map(s => {
      if (s.id === id && s.status !== 'empty') {
        const newStatus = s.status === 'paused' ? 'running' : 'paused';
        return {
          ...s,
          status: newStatus as 'running' | 'paused',
          cpu: newStatus === 'running' ? Math.floor(Math.random() * 30) + 5 : 0,
        };
      }
      return s;
    }));
  };

  const activateEmpty = async (sandbox: ExtendedSandbox) => {
    setIsSpawning(true);
    try {
      const realSandbox = await api.createSandbox();
      const mock = createMockSandbox('running');
      const activated: ExtendedSandbox = {
        ...mock,
        id: sandbox.id,
        name: realSandbox.name.toUpperCase(),
        realId: realSandbox.id,
        isReal: true,
      };
      setSandboxes(prev => prev.map(s => s.id === sandbox.id ? activated : s));
      setSelectedId(sandbox.id);
    } catch (err: any) {
      const activated = createMockSandbox('running');
      activated.id = sandbox.id;
      activated.name = sandbox.name;
      setSandboxes(prev => prev.map(s => s.id === sandbox.id ? activated : s));
      setSelectedId(sandbox.id);
    } finally {
      setIsSpawning(false);
    }
  };

  return (
    <>
      {/* Header */}
      <header className="h-16 border-b border-cyber-border/40 bg-cyber-black/95 backdrop-blur-md flex items-center justify-between px-8 z-20">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-cyber-cyan rounded-full opacity-80" />
          <h1 className="text-xl font-bold tracking-widest text-white/90">DAYTONA TV</h1>
          {realSandboxCount > 0 && (
            <span className="text-[9px] bg-cyber-green/20 text-cyber-green px-2 py-0.5 rounded tracking-wider">
              LIVE
            </span>
          )}
        </div>

        <div className="flex items-center gap-12 text-sm">
          <div className="flex flex-col items-center group cursor-pointer">
            <span className="text-cyber-green font-medium text-lg">{runningSandboxes.length}</span>
            <span className="text-[10px] text-cyber-text tracking-widest group-hover:text-white/70 transition-colors">SANDBOXES</span>
          </div>
          <div className="flex flex-col items-center group cursor-pointer">
            <span className="text-cyber-purple font-medium text-lg">&lt;90ms</span>
            <span className="text-[10px] text-cyber-text tracking-widest group-hover:text-white/70 transition-colors">STARTUP</span>
          </div>
          <div className="flex flex-col items-center group cursor-pointer">
            <span className="text-cyber-cyan font-medium text-lg">100%</span>
            <span className="text-[10px] text-cyber-text tracking-widest group-hover:text-white/70 transition-colors">ISOLATED</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <div className="w-1.5 h-1.5 rounded-full bg-cyber-green/60" />
          )}
          <span className="text-[10px] text-cyber-text font-medium">
            {isLoading ? 'CONNECTING...' : error ? 'DEMO MODE' : 'SYSTEM ONLINE'}
          </span>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Grid Section */}
        <div className="flex-1 p-8 flex flex-col relative z-10">
          <div className="text-center mb-10 relative">
            <h2 className="text-cyber-purple/80 text-xs tracking-[0.3em] font-bold inline-block border-b border-cyber-purple/20 pb-2 px-10">
              LIVE AGENT GRID
            </h2>
          </div>

          <div className="grid grid-cols-4 gap-6 overflow-y-auto pr-2 pb-20">
            {sandboxes.map((sandbox) => (
              sandbox.status === 'empty' ? (
                <div
                  key={sandbox.id}
                  onClick={() => activateEmpty(sandbox)}
                  className="group relative bg-cyber-dark/20 border border-dashed border-cyber-border/40 hover:border-cyber-text/30 transition-all duration-300 rounded-lg p-4 h-32 flex flex-col justify-center items-center cursor-pointer"
                >
                  {isSpawning ? (
                    <LoadingSpinner />
                  ) : (
                    <div className="text-cyber-text/30 group-hover:text-cyber-text/50 transition-colors">
                      <PlusIcon />
                    </div>
                  )}
                  <span className="text-[10px] text-cyber-text/30 mt-2 group-hover:text-cyber-text/50">{sandbox.name}</span>
                </div>
              ) : (
                <div
                  key={sandbox.id}
                  onClick={() => setSelectedId(sandbox.id)}
                  className={`group relative border transition-all duration-500 rounded-lg p-4 h-32 flex flex-col justify-between cursor-pointer ${
                    selectedId === sandbox.id
                      ? 'bg-cyber-dark border-cyber-green/50 shadow-glow-green z-20'
                      : sandbox.status === 'paused'
                        ? 'bg-cyber-dark/30 border-cyber-border/40 hover:border-cyber-purple/40'
                        : 'bg-cyber-dark/40 border-cyber-border/60 hover:border-cyber-cyan/40'
                  }`}
                >
                  <LiveCodePreview sandbox={sandbox} isSelected={selectedId === sandbox.id} />
                  <div className="flex justify-between items-end mt-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold transition-colors ${
                        selectedId === sandbox.id ? 'text-cyber-green' : 'text-cyber-text/50 group-hover:text-cyber-cyan'
                      }`}>
                        {sandbox.name}
                      </span>
                      {sandbox.isReal && (
                        <span className="text-[7px] text-cyber-cyan/40 tracking-wider">REAL</span>
                      )}
                      {sandbox.status === 'paused' && (
                        <span className="text-[8px] text-cyber-purple/60 tracking-wider">PAUSED</span>
                      )}
                    </div>
                    <div className={`rounded-full ${
                      selectedId === sandbox.id
                        ? 'w-2 h-2 bg-cyber-green opacity-80'
                        : sandbox.status === 'paused'
                          ? 'w-1.5 h-1.5 bg-cyber-purple/40'
                          : 'w-1 h-1 bg-cyber-green/40'
                    }`} />
                  </div>
                </div>
              )
            ))}
          </div>

          {/* Buttons */}
          <div className="absolute bottom-0 left-0 right-0 pb-8 pt-16 px-8 flex gap-4 pointer-events-none z-50 bg-gradient-to-t from-cyber-black via-cyber-black/80 to-transparent">
            <div className="flex-1" />
            <button
              onClick={spawnSandbox}
              disabled={isSpawning}
              className="pointer-events-auto px-8 py-2.5 bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan font-bold tracking-wider text-[11px] hover:bg-cyber-cyan/20 transition-all shadow-glow-cyan flex items-center gap-2 rounded disabled:opacity-50"
            >
              {isSpawning ? <LoadingSpinner /> : <SpawnIcon />}
              SPAWN
            </button>
            <button
              onClick={spawnMultiple}
              disabled={isSpawning}
              className="pointer-events-auto px-8 py-2.5 bg-cyber-purple/10 border border-cyber-purple/30 text-cyber-purple font-bold tracking-wider text-[11px] hover:bg-cyber-purple/20 transition-all shadow-glow-purple flex items-center gap-2 rounded disabled:opacity-50"
            >
              {isSpawning ? <LoadingSpinner /> : <BoltIcon />}
              SPAWN x5
            </button>
            <div className="flex-1" />
          </div>
        </div>

        {/* Inspector Panel */}
        <div className="w-[450px] p-8 border-l border-cyber-border/30 bg-cyber-panel/40 backdrop-blur-xl shadow-glow-panel z-20 flex flex-col relative">
          <div className="absolute inset-0 border-l border-cyber-purple/10 pointer-events-none" />

          {selectedSandbox ? (
            <>
              {/* Header */}
              <div className="flex justify-between items-start mb-10">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white/90 tracking-widest">{selectedSandbox.name}</h2>
                    {selectedSandbox.isReal && (
                      <span className="text-[8px] bg-cyber-cyan/20 text-cyber-cyan px-1.5 py-0.5 rounded">REAL</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <div className={`w-1.5 h-1.5 rounded-full opacity-60 ${
                      selectedSandbox.status === 'paused' ? 'bg-cyber-purple' : 'bg-cyber-green'
                    }`} />
                    <span className={`text-[9px] tracking-[0.2em] uppercase font-bold ${
                      selectedSandbox.status === 'paused' ? 'text-cyber-purple' : 'text-cyber-green'
                    }`}>
                      {selectedSandbox.status === 'paused' ? 'Paused' : 'Running'}
                    </span>
                    <button
                      onClick={() => togglePause(selectedSandbox.id)}
                      className={`text-[8px] px-2 py-1 rounded border transition-all ${
                        selectedSandbox.status === 'paused'
                          ? 'border-cyber-green/30 text-cyber-green/70 hover:bg-cyber-green/10'
                          : 'border-cyber-purple/30 text-cyber-purple/70 hover:bg-cyber-purple/10'
                      }`}
                    >
                      {selectedSandbox.status === 'paused' ? '▶ RESUME' : '⏸ PAUSE'}
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="text-cyber-text/40 hover:text-white/60 transition-colors"
                >
                  <CloseIcon />
                </button>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-cyber-dark/30 p-4 border border-cyber-border/40 rounded-lg">
                  <div className="text-[9px] text-cyber-text/60 mb-3 tracking-widest font-bold">CPU USAGE</div>
                  <div className="h-1 w-full bg-cyber-border/30 rounded-full overflow-hidden mb-2">
                    <div className="h-full bg-cyber-cyan/50 transition-all duration-500" style={{ width: `${cpu}%` }} />
                  </div>
                  <div className="text-xs text-cyber-cyan/80 font-bold">{Math.round(cpu)}%</div>
                </div>
                <div className="bg-cyber-dark/30 p-4 border border-cyber-border/40 rounded-lg">
                  <div className="text-[9px] text-cyber-text/60 mb-3 tracking-widest font-bold">MEMORY</div>
                  <div className="h-1 w-full bg-cyber-border/30 rounded-full overflow-hidden mb-2">
                    <div className="h-full bg-cyber-green/50 transition-all duration-500" style={{ width: `${(ram / 1024) * 100}%` }} />
                  </div>
                  <div className="text-xs text-cyber-green/80 font-bold">{Math.round(ram)} MB</div>
                </div>
              </div>

              {/* Action Button (for real sandboxes) */}
              {selectedSandbox.isReal && (
                selectedSandbox.status === 'paused' ? (
                  <button
                    onClick={startSandbox}
                    disabled={isStarting}
                    className="mb-4 w-full py-2 bg-cyber-green/10 border border-cyber-green/30 text-cyber-green font-bold tracking-wider text-[10px] hover:bg-cyber-green/20 transition-all rounded flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isStarting ? <LoadingSpinner /> : <PlayIcon />}
                    {isStarting ? 'STARTING...' : 'START SANDBOX'}
                  </button>
                ) : (
                  <button
                    onClick={executeCode}
                    className="mb-4 w-full py-2 bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan font-bold tracking-wider text-[10px] hover:bg-cyber-cyan/20 transition-all rounded flex items-center justify-center gap-2"
                  >
                    <BoltIcon />
                    EXECUTE CODE
                  </button>
                )
              )}

              {/* Tab Switcher */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setInspectorTab("terminal")}
                  className={`flex-1 py-2 text-[10px] font-bold tracking-wider rounded transition-all ${
                    inspectorTab === "terminal"
                      ? "bg-cyber-cyan/20 border border-cyber-cyan/40 text-cyber-cyan"
                      : "bg-cyber-dark/20 border border-cyber-border/30 text-cyber-text/50 hover:text-cyber-text/70"
                  }`}
                >
                  TERMINAL
                </button>
                <button
                  onClick={() => setInspectorTab("agent")}
                  className={`flex-1 py-2 text-[10px] font-bold tracking-wider rounded transition-all flex items-center justify-center gap-2 ${
                    inspectorTab === "agent"
                      ? "bg-cyber-purple/20 border border-cyber-purple/40 text-cyber-purple"
                      : "bg-cyber-dark/20 border border-cyber-border/30 text-cyber-text/50 hover:text-cyber-text/70"
                  }`}
                >
                  AGENT
                  {selectedSandbox.agentStatus === "running" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse" />
                  )}
                </button>
              </div>

              {/* Terminal Tab */}
              {inspectorTab === "terminal" && (
                <div className="flex-1 bg-black/40 border border-cyber-border/40 rounded-xl p-5 font-mono text-sm relative overflow-hidden flex flex-col">
                  <div className="flex items-center gap-2 mb-5 pb-3 border-b border-cyber-border/20">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 rounded-full bg-cyber-red/40" />
                      <div className="w-2 h-2 rounded-full bg-yellow-500/20" />
                      <div className="w-2 h-2 rounded-full bg-cyber-green/40" />
                    </div>
                    <div className="ml-3 text-[10px] text-cyber-text/40 tracking-wider">
                      {selectedSandbox.name.toLowerCase()} — {selectedSandbox.language}
                    </div>
                  </div>

                  <LiveTerminal sandbox={selectedSandbox} realOutput={realOutput} />
                </div>
              )}

              {/* Agent Tab */}
              {inspectorTab === "agent" && (
                <div className="flex-1 bg-black/40 border border-cyber-border/40 rounded-xl relative overflow-hidden flex flex-col">
                  {selectedSandbox.isReal && selectedSandbox.realId ? (
                    <AgentChat
                      sandboxId={selectedSandbox.realId}
                      onStatusChange={(status) => {
                        setSandboxes(prev => prev.map(s =>
                          s.id === selectedSandbox.id ? { ...s, agentStatus: status } : s
                        ));
                      }}
                    />
                  ) : (
                    <div className="flex-1 flex items-center justify-center p-6">
                      <div className="text-center">
                        <p className="text-[11px] text-cyber-text/40 mb-2">
                          Agent only available for real sandboxes
                        </p>
                        <p className="text-[9px] text-cyber-text/30">
                          Create a real sandbox to use the agent
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Terminate Button */}
              <div className="mt-6">
                <button
                  onClick={terminateSandbox}
                  className="w-full py-3.5 bg-cyber-red/5 border border-cyber-red/20 text-cyber-red/70 font-bold tracking-widest hover:bg-cyber-red/10 hover:text-cyber-red transition-all duration-300 rounded-lg uppercase text-[10px] flex items-center justify-center gap-3 group"
                >
                  <span className="opacity-60"><TerminateIcon /></span>
                  Terminate Sandbox
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="text-cyber-text/20 text-6xl mb-4">⬚</div>
                <p className="text-cyber-text/40 text-xs tracking-widest">SELECT A SANDBOX</p>
              </div>
            </div>
          )}

          {/* Corner decorations */}
          <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-cyber-purple/10 opacity-30" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-cyber-purple/10 opacity-30" />
        </div>
      </main>
    </>
  );
}
