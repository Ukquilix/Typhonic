import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage as ChatMessageType } from '../types';
import { ClipboardIcon, CheckIcon, ErrorIcon, NetworkErrorIcon, ApiKeyErrorIcon, QuotaErrorIcon, SafetyErrorIcon, FileUploadIcon, ScarabIcon, StormIcon, OuroborosIcon } from './icons';

interface ChatMessageProps {
  message: ChatMessageType;
}

const AnkhIcon: React.FC = () => (
    <svg className="w-8 h-8 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 2v6a4 4 0 108 0h-2a2 2 0 11-4 0v-6m-2 6v10m-4-10h8"></path>
    </svg>
);

const UserIcon: React.FC = () => (
    <svg className="w-8 h-8 text-amber-200" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z"></path>
    </svg>
);

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUserModel = message.role === 'model';
  const isErrorModel = message.role === 'error';
  const isDistinctionModel = message.role === 'distinction';
  const isUserModelOrError = isUserModel || isErrorModel;
  const [isCopied, setIsCopied] = useState(false);

  const DJED_TAG = '[DJED_RESPONSE]';
  const TYPHONIC_TAG = '[TYPHONIC_RESPONSE]';

  let resonanceType: 'djed' | 'typhonic' | null = null;
  let cleanParts = message.parts;

  if (isUserModel) {
      if (cleanParts.startsWith(DJED_TAG)) {
          resonanceType = 'djed';
          cleanParts = cleanParts.substring(DJED_TAG.length).trimStart();
      } else if (cleanParts.startsWith(TYPHONIC_TAG)) {
          resonanceType = 'typhonic';
          cleanParts = cleanParts.substring(TYPHONIC_TAG.length).trimStart();
      }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(cleanParts);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getErrorIcon = () => {
      const messageText = message.parts.toLowerCase();
      if (messageText.includes('network') || messageText.includes('communication') || messageText.includes('connection')) {
          return <NetworkErrorIcon />;
      }
      if (messageText.includes('api key') || messageText.includes('credentials')) {
          return <ApiKeyErrorIcon />;
      }
      if (messageText.includes('quota') || messageText.includes('overwhelmed') || messageText.includes('exhausted')) {
          return <QuotaErrorIcon />;
      }
      if (messageText.includes('safety') || messageText.includes('inappropriate')) {
          return <SafetyErrorIcon />;
      }
      return <ErrorIcon />;
  }
  
  if (isDistinctionModel) {
    return (
      <div className="group flex flex-col items-center gap-2 my-4 animate-fade-in">
        <OuroborosIcon />
        <div className="relative text-center italic text-amber-100/70 border-t border-b border-amber-500/10 py-4 max-w-2xl prose prose-invert prose-p:text-amber-100/80">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.parts}
          </ReactMarkdown>
        </div>
      </div>
    );
  }

  return (
    <div className={`group flex items-start gap-4 ${isUserModelOrError ? 'justify-start' : 'justify-end'}`}>
      {isUserModelOrError && (
        <div className="relative flex-shrink-0 w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-amber-500/30">
          {isUserModel && <AnkhIcon />}
          {isErrorModel && getErrorIcon()}
          {isUserModel && resonanceType === 'djed' && (
            <div className="absolute -bottom-1 -right-1 bg-slate-900 rounded-full p-0.5">
              <ScarabIcon className="w-4 h-4 text-amber-300" />
            </div>
          )}
          {isUserModel && resonanceType === 'typhonic' && (
            <div className="absolute -bottom-1 -right-1 bg-slate-900 rounded-full p-0.5">
              <StormIcon className="w-4 h-4 text-red-400 animate-pulse" />
            </div>
          )}
        </div>
      )}
      <div
        className={`relative rounded-xl p-4 max-w-2xl prose prose-invert prose-p:text-amber-50 prose-headings:text-amber-200 prose-strong:text-amber-100 prose-li:text-amber-50 prose-a:text-amber-300 hover:prose-a:text-amber-200 ${
          isUserModel ? 'bg-slate-700/80' : isErrorModel ? 'bg-red-900/60 text-red-200 prose-p:text-red-100 border border-red-500/40' : 'bg-amber-800/60'
        }`}
      >
        {(isUserModel || isDistinctionModel) && cleanParts && (
          <button
            onClick={handleCopy}
            className="absolute top-2 right-2 p-1.5 bg-slate-600/50 rounded-md text-amber-200/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-slate-600 hover:text-amber-100"
            aria-label="Copy message"
          >
            {isCopied ? <CheckIcon /> : <ClipboardIcon />}
          </button>
        )}
        {cleanParts && (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {cleanParts}
          </ReactMarkdown>
        )}

        {message.files && message.files.length > 0 && (
          <div className="mt-3 pt-3 border-t border-amber-500/20 flex flex-wrap gap-2">
            {message.files.map((file, index) => (
              <div key={index} className="bg-slate-600/50 rounded-md py-1 px-2 text-xs text-amber-100/80 flex items-center gap-1.5">
                <FileUploadIcon className="w-4 h-4" />
                <span>{file.name}</span>
              </div>
            ))}
          </div>
        )}

      </div>
       {!isUserModelOrError && (
        <div className="flex-shrink-0 w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-amber-500/30">
          <UserIcon />
        </div>
      )}
    </div>
  );
};