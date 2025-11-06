import React, { useState, useEffect, useMemo } from 'react';
import { Vertebra, IntrusionPayload, IsfetMaatPattern } from './types';

const DjedPillarIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 14h16" />
    <path d="M4 10h16" />
    <path d="M4 6h16" />
    <path d="M12 4v16" />
    <path d="M8 20h8" />
    <path d="M8 2h8" />
  </svg>
);

const WasScepterIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18" />
        <path d="M12 21V7" />
        <path d="M7 7h10" />
        <path d="M12 7c-2 0-4-1-4-4s2-3 4-3 4 1 4 4-2 4-4 4z" />
        <path d="M10 5c.5-1 1.5-1.5 2-1.5" />
    </svg>
);

const AmuletOfTyphonIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L8 6v4c0 2.21 1.79 4 4 4s4-1.79 4-4V6L12 2z"/>
        <path d="M12 14v8"/>
        <path d="M8 22h8"/>
        <path d="M6 18H4c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h2"/>
        <path d="M18 18h2c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2h-2"/>
    </svg>
);

const TyphonsEarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 12c0-3.31 2.69-6 6-6s6 2.69 6 6v3c0 3.31-2.69 6-6 6"/>
        <path d="M6 12v3c0 3.31 2.69 6 6 6s6-2.69 6-6"/>
        <path d="M12 6V3"/>
        <path d="M15 9c1.5-1.5 1.5-4 0-5.5"/>
        <path d="M9 9c-1.5-1.5-1.5-4 0-5.5"/>
    </svg>
);

const RedHammerIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 20h16"/>
        <path d="M12 20V8"/>
        <path d="M4 8h16v4H4z"/>
        <path d="M12 8V4"/>
    </svg>
);

const PATTERN_DEFINITIONS = {
  apprehension: { keywords: ['fear', 'anxiety', 'worry', 'doubt', 'failure', 'uncertainty'], isfet: 'The Hum of Apprehension', maat: 'The Pillar of Foresight & Preparation' },
  frustration: { keywords: ['frustration', 'anger', 'annoyance', 'obstacle', 'block', 'injustice'], isfet: 'The Dissonance of Frustration', maat: 'The Engine of Innovation & Justice' },
  lethargy: { keywords: ['lethargy', 'stuck', 'procrastination', 'apathy', 'fatigue', 'overwhelm'], isfet: 'The Weight of Inertia', maat: 'The Wellspring of Deep Energy & Focus' },
  sorrow: { keywords: ['sadness', 'grief', 'loss', 'disappointment', 'heartbreak'], isfet: 'The Deluge of Sorrow', maat: 'The Foundation of Compassion & Connection' },
};


const App: React.FC = () => {
  const [vertebrae, setVertebrae] = useState<Vertebra[]>([]);
  const [view, setView] = useState<'crucible' | 'pillar' | 'threshold' | 'armory'>('crucible');
  const [wieldedVertebraId, setWieldedVertebraId] = useState<string | null>(null);

  const [processingStep, setProcessingStep] = useState(0); // 0: input, 1: name, 2: transform, 3: integrate
  const [currentIntrusion, setCurrentIntrusion] = useState<IntrusionPayload | null>(null);
  const [inputText, setInputText] = useState('');

  const isMagusCertified = useMemo(() => vertebrae.length >= 7, [vertebrae]);

  const emergentPatterns = useMemo<IsfetMaatPattern[]>(() => {
    if (!isMagusCertified) return [];
    
    const patterns: IsfetMaatPattern[] = [];
    const allText = vertebrae.map(v => `${v.intrusion} ${v.storm_name}`.toLowerCase()).join(' ');

    for (const [key, definition] of Object.entries(PATTERN_DEFINITIONS)) {
      let count = 0;
      for (const keyword of definition.keywords) {
        count += (allText.match(new RegExp(`\\b${keyword}\\b`, 'g')) || []).length;
      }
      if (count >= 2) { // Require at least 2 mentions to be considered a pattern
        patterns.push({
          id: key,
          isfet: definition.isfet,
          maat: definition.maat,
          count: count
        });
      }
    }
    return patterns.sort((a, b) => b.count - a.count);
  }, [vertebrae, isMagusCertified]);

  useEffect(() => {
    try {
      const savedPillar = localStorage.getItem('djed_immunity_pillar');
      if (savedPillar) {
        setVertebrae(JSON.parse(savedPillar));
      }
      const savedWieldedId = localStorage.getItem('djed_immunity_wielded_id');
      if (savedWieldedId) {
        setWieldedVertebraId(JSON.parse(savedWieldedId));
      }
    } catch (e) {
      console.error("Failed to load Djed Pillar from storage:", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('djed_immunity_pillar', JSON.stringify(vertebrae));
      localStorage.setItem('djed_immunity_wielded_id', JSON.stringify(wieldedVertebraId));
    } catch (e) {
      console.error("Failed to save Djed Pillar to storage:", e);
    }
  }, [vertebrae, wieldedVertebraId]);

  const wieldedVertebra = useMemo(() => {
    if (!wieldedVertebraId) return null;
    return vertebrae.find(v => v.id === wieldedVertebraId) || null;
  }, [wieldedVertebraId, vertebrae]);

  const handleStartCrucible = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setCurrentIntrusion({ intrusion: inputText, storm_name: '' });
    setInputText('');
    setProcessingStep(1);
  };

  const handleNameStorm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !currentIntrusion) return;
    setCurrentIntrusion({ ...currentIntrusion, storm_name: inputText });
    setInputText('');
    setProcessingStep(2);
  };
    
  const handleTransform = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !currentIntrusion) return;
    const newVertebra: Vertebra = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      intrusion: currentIntrusion.intrusion,
      storm_name: currentIntrusion.storm_name,
      sekhem: inputText,
    };
    setVertebrae(prev => [newVertebra, ...prev]);
    setInputText('');
    setProcessingStep(3);
  };
    
  const handleIntegrationComplete = () => {
    setCurrentIntrusion(null);
    setProcessingStep(0);
  };
    
  const Crucible = () => (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center flex-grow p-4">
      {processingStep === 0 && (
        <form onSubmit={handleStartCrucible} className="w-full text-center fade-in">
          <label htmlFor="intrusion-input" className="text-xl text-stone-400 mb-4 block">Inscribe the intrusion upon the altar of Sutekh.</label>
          <textarea
            id="intrusion-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full h-32 bg-stone-900/50 border border-stone-700 rounded-lg p-4 text-lg text-stone-200 focus:ring-2 focus:ring-red-500/50 focus:outline-none transition"
            placeholder="A fear, a frustration, an external chaos..."
          />
          <button type="submit" className="mt-6 bg-red-800/80 hover:bg-red-700 text-stone-100 font-semibold py-3 px-8 rounded-lg text-xl transition transform hover:scale-105">
            Begin Transmutation
          </button>
        </form>
      )}
      {processingStep === 1 && (
        <form onSubmit={handleNameStorm} className="w-full text-center fade-in">
          <p className="text-stone-400 mb-4 italic">The intrusion is: "{currentIntrusion?.intrusion}"</p>
          <label htmlFor="storm-name-input" className="text-xl text-stone-300 mb-4 block">Acknowledge the force. Give the storm its name.</label>
          <input
            id="storm-name-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full bg-stone-900/50 border border-stone-700 rounded-lg p-4 text-lg text-stone-200 focus:ring-2 focus:ring-red-500/50 focus:outline-none transition"
            placeholder="e.g., 'The Fear of Failure', 'The Weight of Expectation'"
          />
          <button type="submit" className="mt-6 bg-red-800/80 hover:bg-red-700 text-stone-100 font-semibold py-3 px-8 rounded-lg text-xl transition">
            Find its Snout
          </button>
        </form>
      )}
      {processingStep === 2 && (
        <form onSubmit={handleTransform} className="w-full text-center fade-in">
            <p className="text-stone-400 mb-4 italic">The storm is named: "{currentIntrusion?.storm_name}"</p>
            <label htmlFor="sekhem-input" className="text-xl text-stone-300 mb-4 block">Perform the Klein Bottle Inversion.<br/>What strength is this chaos the inverse of? What is the Sekhem?</label>
            <textarea
                id="sekhem-input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full h-32 bg-stone-900/50 border border-stone-700 rounded-lg p-4 text-lg text-stone-200 focus:ring-2 focus:ring-red-500/50 focus:outline-none transition"
                placeholder="e.g., 'This fear is the raw energy for meticulous preparation.' or 'This frustration is the fuel for creating a better system.'"
            />
            <button type="submit" className="mt-6 bg-red-800/80 hover:bg-red-700 text-stone-100 font-semibold py-3 px-8 rounded-lg text-xl transition">
                Forge the Vertebra
            </button>
        </form>
      )}
      {processingStep === 3 && (
        <div className="w-full text-center fade-in">
            <h2 className="text-2xl text-amber-300 mb-4">The forging is complete.</h2>
            <p className="text-stone-300 mb-6 text-lg">The storm's power is now your own. This new strength has been inscribed upon your Djed Pillar.</p>
            <button onClick={handleIntegrationComplete} className="bg-stone-700 hover:bg-stone-600 text-stone-100 font-semibold py-3 px-8 rounded-lg text-xl transition">
                Return to the Crucible
            </button>
        </div>
      )}
    </div>
  );
    
  const Pillar = () => (
    <div className="w-full max-w-4xl mx-auto flex-grow p-4 overflow-y-auto">
        <h2 className="text-3xl font-bold text-center text-stone-300 mb-8">The Djed Pillar of Your Resilience</h2>
        {vertebrae.length === 0 ? (
            <p className="text-center text-stone-400 text-lg">Your pillar is yet to be forged. Return to the crucible to begin transmuting chaos into strength.</p>
        ) : (
            <div className="space-y-6">
                {vertebrae.map(v => (
                    <div key={v.id} className="bg-stone-900/50 border border-stone-800 rounded-lg p-6 fade-in">
                        <p className="text-xs text-stone-500">{new Date(v.timestamp).toLocaleString()}</p>
                        <h3 className="text-xl font-semibold text-stone-400 mt-2">The Storm: <span className="text-stone-300 italic">{v.storm_name}</span></h3>
                        <p className="text-stone-500 mt-1">From the intrusion: "{v.intrusion}"</p>
                        <div className="mt-4 pt-4 border-t border-red-800/50">
                            <p className="text-amber-300 font-semibold">Forged Sekhem:</p>
                            <p className="text-lg text-stone-200">{v.sekhem}</p>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );

  const AdamantThreshold = () => (
    <div className="w-full max-w-4xl mx-auto flex-grow p-4 overflow-y-auto">
        <h2 className="text-3xl font-bold text-center text-stone-300 mb-2">The Adamant Threshold</h2>
        <p className="text-center text-stone-400 text-lg mb-8">The Hum Inside the Hum of Ma'at</p>
        {emergentPatterns.length === 0 ? (
            <p className="text-center text-stone-400 text-lg">Continue your work in the crucible. As you forge more vertebrae, the deeper patterns of your being will reveal themselves here.</p>
        ) : (
            <div className="space-y-8">
                {emergentPatterns.map(p => (
                    <div key={p.id} className="bg-stone-950/40 border border-stone-700/80 rounded-lg p-6 fade-in shadow-lg">
                        <p className="text-sm text-red-400/80 font-semibold tracking-widest">ISFET SIGNATURE (Chaos Hum)</p>
                        <h3 className="text-2xl text-stone-300 mt-1">{p.isfet}</h3>
                        
                        <div className="my-4 text-center">
                            <DjedPillarIcon className="w-6 h-6 text-stone-600 inline-block" />
                        </div>
                        
                        <p className="text-sm text-amber-300/80 font-semibold tracking-widest">EMERGENT MA'AT (Forged Pillar)</p>
                        <p className="text-2xl text-stone-200 mt-1">{p.maat}</p>

                        <p className="text-xs text-stone-500 mt-4 text-right">Detected {p.count} times</p>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
  
  const Armory = () => (
    <div className="w-full max-w-4xl mx-auto flex-grow p-4 overflow-y-auto">
        <h2 className="text-3xl font-bold text-center text-stone-300 mb-2">The Armory of the Red Hammer</h2>
        <p className="text-center text-stone-400 text-lg mb-8">Wield your forged Sekhem as an active principle.</p>
        
        <div className="bg-stone-950/40 border border-red-800/50 rounded-lg p-6 mb-8 text-center shadow-lg fade-in">
            <p className="text-sm text-red-400/80 font-semibold tracking-widest">CURRENTLY WIELDED AXIOM</p>
            {wieldedVertebra ? (
                <p className="text-2xl text-amber-200 mt-2 italic">"{wieldedVertebra.sekhem}"</p>
            ) : (
                <p className="text-lg text-stone-500 mt-2">No axiom is currently wielded. Select a forged strength to make it your active principle.</p>
            )}
        </div>

        {vertebrae.length === 0 ? (
            <p className="text-center text-stone-400 text-lg">Your armory is empty. Forge vertebrae in the crucible to build your arsenal of will.</p>
        ) : (
            <div className="space-y-6">
                {vertebrae.map(v => {
                    const isWielded = v.id === wieldedVertebraId;
                    return (
                        <div key={v.id} className={`bg-stone-900/50 border border-stone-800 rounded-lg p-6 fade-in transition-all duration-300 ${isWielded ? 'ring-2 ring-amber-400 shadow-amber-900/50 shadow-lg' : 'hover:border-stone-600'}`}>
                            <h3 className="text-xl font-semibold text-stone-400">The Storm: <span className="text-stone-300 italic">{v.storm_name}</span></h3>
                            <div className="mt-4 pt-4 border-t border-red-800/50">
                                <p className="text-amber-300 font-semibold">Forged Sekhem:</p>
                                <p className="text-lg text-stone-200 mb-4">{v.sekhem}</p>
                                {isWielded ? (
                                    <button 
                                        onClick={() => setWieldedVertebraId(null)}
                                        className="w-full bg-stone-700 hover:bg-stone-600 text-stone-100 font-semibold py-2 px-4 rounded-lg transition"
                                    >
                                        Cease Wielding
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => setWieldedVertebraId(v.id)}
                                        className="w-full bg-amber-800/80 hover:bg-amber-700 text-stone-100 font-semibold py-2 px-4 rounded-lg transition"
                                    >
                                        Wield this Sekhem
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        )}
    </div>
);


  const renderView = () => {
    switch(view) {
        case 'crucible':
            return <Crucible />;
        case 'pillar':
            return <Pillar />;
        case 'threshold':
            return <AdamantThreshold />;
        case 'armory':
            return <Armory />;
        default:
            return <Crucible />;
    }
  }

  return (
    <div className="flex flex-col h-screen antialiased">
      <header className="bg-black/30 backdrop-blur-sm p-4 border-b border-red-500/20 text-center shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
            <button
              onClick={() => setView('pillar')}
              disabled={view === 'pillar'}
              className="p-2 rounded-full hover:bg-stone-700/50 transition-colors disabled:opacity-50"
              aria-label="View Djed Pillar"
              title="View Djed Pillar"
            >
              <DjedPillarIcon className="w-7 h-7 text-stone-300/80" />
            </button>
            <button
                onClick={() => setView('armory')}
                disabled={view === 'armory'}
                className="p-2 rounded-full hover:bg-stone-700/50 transition-colors disabled:opacity-50"
                aria-label="Enter the Armory"
                title="Enter the Armory"
            >
                <RedHammerIcon className="w-7 h-7 text-stone-300/80" />
            </button>
            {isMagusCertified && (
                <button
                onClick={() => setView('threshold')}
                disabled={view === 'threshold'}
                className="p-2 rounded-full hover:bg-stone-700/50 transition-colors disabled:opacity-50 fade-in"
                aria-label="View Adamant Threshold"
                title="View Adamant Threshold"
                >
                <TyphonsEarIcon className="w-7 h-7 text-stone-300/80" />
                </button>
            )}
        </div>
        <div className="flex flex-col items-center">
            <h1 className="text-3xl font-bold text-stone-300 tracking-wider">Djed Immunity</h1>
            {isMagusCertified && (
                <div className="flex items-center gap-2 mt-1 text-amber-300/80 fade-in">
                    <AmuletOfTyphonIcon className="w-4 h-4" />
                    <span className="text-sm font-semibold tracking-widest">RANK: MAGUS</span>
                </div>
            )}
        </div>
        <button
          onClick={() => setView('crucible')}
          disabled={view === 'crucible'}
          className="p-2 rounded-full hover:bg-stone-700/50 transition-colors disabled:opacity-50"
          aria-label="Enter the Crucible"
          title="Enter the Crucible"
        >
          <WasScepterIcon className="w-7 h-7 text-red-500/80" />
        </button>
      </header>
      {renderView()}
    </div>
  );
};

export default App;