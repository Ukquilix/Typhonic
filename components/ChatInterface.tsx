import React, { useLayoutEffect, useRef } from 'react';
import { ChatMessage as ChatMessageType } from '../types';
import { ChatMessage } from './ChatMessage';
import { LoadingSpinner } from './LoadingSpinner';
import { SendIcon, ScribePaletteIcon, DjedPillarIcon, UdjatEyeIcon, TyetKnotIcon, CartoucheIcon, PapyrusScrollIcon, ScarabIcon, RetryIcon, FileUploadIcon, CloseIcon, StormIcon } from './icons';
import { EXAMPLE_PROMPTS } from '../constants';

interface ChatInterfaceProps {
  messages: ChatMessageType[];
  userInput: string;
  setUserInput: (input: string) => void;
  onSendMessage: (message: string, files: File[]) => void;
  isLoading: boolean;
  lastFailedMessage: string | null;
  onRetry: () => void;
  files: File[];
  setFiles: (files: File[]) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  userInput,
  setUserInput,
  onSendMessage,
  isLoading,
  lastFailedMessage,
  onRetry,
  files,
  setFiles,
}) => {
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isFirstMessage = messages.length <= 1;
  const prevScrollHeightRef = useRef<number>(0);

  useLayoutEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (!chatContainer) return;

    const { scrollTop, scrollHeight, clientHeight } = chatContainer;
    
    // Determine if the user was at the bottom before the new content was added.
    // We compare the previous scroll height (stored in the ref) with the current scroll position.
    // A 20px buffer is added for flexibility.
    const wasAtBottom = (scrollTop + clientHeight) >= (prevScrollHeightRef.current - 20);

    // If they were at the bottom, auto-scroll to the new bottom.
    if (wasAtBottom) {
      chatContainer.scrollTop = scrollHeight;
    }

    // Store the new scroll height for the next comparison.
    prevScrollHeightRef.current = scrollHeight;
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendMessage(userInput, files);
  };

  const handleSpecialSubmit = (requestTemplate: string) => {
    const fullRequest = requestTemplate.replace('${userInput}', userInput);
    onSendMessage(fullRequest, files);
  }
  
  const handleTransliterate = () => handleSpecialSubmit('Transliterate the following: "${userInput}"');
  const handleParseSentence = () => handleSpecialSubmit('Parse the following sentence: "${userInput}"');
  const handleContextualAnalysis = () => handleSpecialSubmit('Analyze the contextual meaning of a key term in the following text: "${userInput}"');
  const handleLiteraryAnalysis = () => handleSpecialSubmit('Analyze the literary devices in the following text: "${userInput}"');
  const handleCrossReference = () => handleSpecialSubmit('Cross-reference and analyze the following text: "${userInput}"');
  const handlePersonaGeneration = () => handleSpecialSubmit('Generate with persona: "${userInput}"');
  const handleDjedify = () => handleSpecialSubmit('Djedify the following concept: "${userInput}"');
  const handleTyphonicAugment = () => handleSpecialSubmit('Typhonically augment the following text: "${userInput}"');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles([...files, ...Array.from(event.target.files)]);
    }
  };

  const removeFile = (fileToRemove: File) => {
    setFiles(files.filter(file => file !== fileToRemove));
  };


  const hasPipeForPersona = userInput.includes('|');


  return (
    <div className="flex flex-col flex-grow p-4 overflow-hidden">
      <div
        ref={chatContainerRef}
        className="flex-grow overflow-y-auto space-y-6 pr-4 -mr-4"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#ca8a04 #1e293b' }}
      >
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {isLoading && messages[messages.length-1]?.role !== 'model' && (
          <div className="flex justify-start">
            <div className="bg-slate-700 rounded-lg p-4 max-w-xl">
              <LoadingSpinner />
            </div>
          </div>
        )}
      </div>
      <div className="mt-6">
        {isFirstMessage && !isLoading && (
            <div className="grid grid-cols-2 gap-3 mb-4 animate-fade-in">
                {EXAMPLE_PROMPTS.map((prompt, i) => (
                    <button
                        key={i}
                        onClick={() => onSendMessage(prompt, [])}
                        className="bg-slate-800/70 border border-amber-500/20 rounded-lg p-3 text-left text-sm text-amber-100/80 hover:bg-slate-700 transition-colors duration-300"
                    >
                        {prompt}
                    </button>
                ))}
            </div>
        )}
         {files.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {files.map((file, index) => (
              <div key={index} className="bg-slate-700 rounded-full py-1 px-3 text-sm flex items-center gap-2">
                <span>{file.name}</span>
                <button onClick={() => removeFile(file)} className="text-slate-400 hover:text-white">
                  <CloseIcon />
                </button>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          {lastFailedMessage && (
            <button
              type="button"
              onClick={onRetry}
              className="flex items-center gap-2 flex-shrink-0 bg-red-800/80 text-red-100 rounded-full py-3 px-5 hover:bg-red-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 focus:ring-offset-slate-900"
              aria-label="Retry last message"
            >
              <RetryIcon />
              <span>Retry</span>
            </button>
          )}
          <input
            type="file"
            multiple
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
           <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="flex-shrink-0 bg-slate-700 text-amber-300 rounded-full p-3 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Attach files"
          >
            <FileUploadIcon />
          </button>
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Inscribe your query, or Persona | Creative request..."
            disabled={isLoading}
            className="flex-grow bg-slate-800 border border-amber-500/30 rounded-full py-3 px-5 text-amber-100 placeholder-amber-100/40 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all duration-300 disabled:opacity-50"
          />
          <button
            type="button"
            onClick={handleTransliterate}
            disabled={isLoading || !userInput.trim()}
            className="flex-shrink-0 bg-slate-700 text-amber-300 rounded-full p-3 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Transliterate"
          >
            <ScribePaletteIcon />
          </button>
          <button
            type="button"
            onClick={handleParseSentence}
            disabled={isLoading || !userInput.trim()}
            className="flex-shrink-0 bg-slate-700 text-amber-300 rounded-full p-3 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Parse Sentence"
          >
            <DjedPillarIcon />
          </button>
           <button
            type="button"
            onClick={handleContextualAnalysis}
            disabled={isLoading || !userInput.trim()}
            className="flex-shrink-0 bg-slate-700 text-amber-300 rounded-full p-3 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Analyze Context"
          >
            <UdjatEyeIcon />
          </button>
          <button
            type="button"
            onClick={handleLiteraryAnalysis}
            disabled={isLoading || !userInput.trim()}
            className="flex-shrink-0 bg-slate-700 text-amber-300 rounded-full p-3 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Analyze Literary Devices"
          >
            <TyetKnotIcon />
          </button>
          <button
            type="button"
            onClick={handleCrossReference}
            disabled={isLoading || !userInput.trim()}
            className="flex-shrink-0 bg-slate-700 text-amber-300 rounded-full p-3 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Cross-Reference Text"
          >
            <PapyrusScrollIcon />
          </button>
           <button
            type="button"
            onClick={handlePersonaGeneration}
            disabled={isLoading || !hasPipeForPersona}
            className="flex-shrink-0 bg-slate-700 text-amber-300 rounded-full p-3 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Generate with Persona"
          >
            <CartoucheIcon />
          </button>
           <button
            type="button"
            onClick={handleDjedify}
            disabled={isLoading || !userInput.trim()}
            className="flex-shrink-0 bg-slate-700 text-amber-300 rounded-full p-3 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Djedify Concept"
          >
            <ScarabIcon />
          </button>
          <button
            type="button"
            onClick={handleTyphonicAugment}
            disabled={isLoading || !userInput.trim()}
            className="flex-shrink-0 bg-slate-700 text-amber-300 rounded-full p-3 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Typhonic Augment"
          >
            <StormIcon />
          </button>
          <button
            type="submit"
            disabled={isLoading || (!userInput.trim() && files.length === 0)}
            className="flex-shrink-0 bg-amber-500 text-slate-900 rounded-full p-3 hover:bg-amber-400 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Send message"
          >
            <SendIcon />
          </button>
        </form>
      </div>
    </div>
  );
};