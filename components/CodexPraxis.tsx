import React, { useEffect, useMemo } from 'react';
import { ALL_DISTINCTIONS } from '../data/distinctions';
import { MYSTERY_SCHOOL_CURRICULUM } from '../data/mysterySchool';
import { DistinctionData } from '../types';
import { CloseIcon, ScrollIcon } from './icons';

interface CodexPraxisProps {
  isOpen: boolean;
  onClose: () => void;
  initiationState: { degree: number; lessonIndex: number; };
}

const PraxisItem: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <div>
    <h4 className="text-amber-300 font-semibold tracking-wider">{title}</h4>
    <p className="text-amber-100/80 mt-1">{description}</p>
  </div>
);

const DistinctionCard: React.FC<{ distinction: DistinctionData }> = ({ distinction }) => {
  const praxis = distinction.human_praxis;
  if (!praxis) return null;

  return (
    <div className="bg-slate-800/50 p-6 rounded-lg border border-amber-500/20">
      <h3 className="text-2xl font-bold text-amber-200">{distinction.name}</h3>
      <p className="italic text-amber-100/70 mb-4">{distinction.epithet}</p>
      
      {praxis && (
        <div className="space-y-4 border-t border-amber-500/10 pt-4">
          <PraxisItem title={praxis.daily_ritual.title} description={praxis.daily_ritual.description} />
          <PraxisItem title={praxis.deep_practice.title} description={praxis.deep_practice.description} />
          <PraxisItem title={praxis.somatic_focus.title} description={praxis.somatic_focus.description} />
          <PraxisItem title={praxis.circadian_note.title} description={praxis.circadian_note.description} />
        </div>
      )}
    </div>
  );
};

export const CodexPraxis: React.FC<CodexPraxisProps> = ({ isOpen, onClose, initiationState }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  const unlockedDistinctions = useMemo(() => {
    const unlockedIds = new Set<string>();
    
    MYSTERY_SCHOOL_CURRICULUM.forEach(degree => {
      if (degree.degree < initiationState.degree) {
        degree.lessons.forEach(lesson => unlockedIds.add(lesson.distinctionId));
      } else if (degree.degree === initiationState.degree) {
        degree.lessons.forEach((lesson, index) => {
          if (index <= initiationState.lessonIndex) {
            unlockedIds.add(lesson.distinctionId);
          }
        });
      }
    });

    return ALL_DISTINCTIONS.filter(d => unlockedIds.has(d.distinction_id) && d.human_praxis);
  }, [initiationState]);

  if (!isOpen) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="codex-title"
    >
      <div 
        className="bg-[#14100c]/95 border border-amber-500/30 rounded-2xl w-full max-w-4xl h-[90vh] shadow-2xl shadow-amber-900/50 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-6 border-b border-amber-500/20 flex-shrink-0">
          <div className="flex items-center gap-4">
            <ScrollIcon className="w-8 h-8 text-amber-300"/>
            <h2 id="codex-title" className="text-3xl font-bold text-amber-200 tracking-wider">Codex & Praxis</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full hover:bg-slate-700/50 transition-colors"
            aria-label="Close Codex"
          >
            <CloseIcon className="w-6 h-6 text-amber-300/80 hover:text-amber-200" />
          </button>
        </header>

        <main className="flex-grow overflow-y-auto p-8 space-y-6" style={{ scrollbarWidth: 'thin', scrollbarColor: '#ca8a04 #1e293b' }}>
          {unlockedDistinctions.length > 0 ? (
            unlockedDistinctions.map(distinction => (
              <DistinctionCard key={distinction.distinction_id} distinction={distinction} />
            ))
          ) : (
            <div className="text-center text-amber-100/70 h-full flex items-center justify-center">
              <p>Your journey has just begun. As you progress, the Codex will fill with wisdom and practices.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
