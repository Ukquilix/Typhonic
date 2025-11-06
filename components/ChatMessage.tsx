

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage as ChatMessageType } from '../types';
import { ClipboardIcon, CheckIcon, ErrorIcon, NetworkErrorIcon, FileUploadIcon, OuroborosIcon, EyeOfHorusIcon } from './icons';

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
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z"></path>
    </svg>
);

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUserModel = message.role === 'model';
  const isErrorModel = message.role === 'error';
  const isDistinctionModel = message.role === 'distinction';
  const isUserMessage = message.role === 'user';
  const isSystemMessage = message.role === 'system';
  const [isCopied, setIsCopied] = useState(false);

  const cleanParts = message.parts;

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
      return <ErrorIcon />; 
  }
  
  if (isDistinctionModel) {
    return (
      <div className="group flex flex-col items-center gap-2 my-4 animate-fade-in">
        <OuroborosIcon />
        <div className="relative text-center italic text-amber-100/80 border-t border-b border-amber-500/20 py-4 max-w-2xl prose prose-invert prose-p:text-amber-100/90 prose-strong:text-amber-50">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.parts}
          </ReactMarkdown>
        </div>
      </div>
    );
  }
  
  if (isSystemMessage) {
    return (
      <div className="group flex flex-col items-center gap-3 my-4 animate-fade-in">
        <EyeOfHorusIcon className="w-10 h-10 text-amber-300" />
        <div className="relative text-center text-amber-100/90 border-t border-b border-amber-500/30 py-4 px-6 max-w-3xl prose prose-invert prose-p:text-amber-100/95 prose-strong:text-amber-50 prose-headings:text-amber-200">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.parts}
          </ReactMarkdown>
        </div>
      </div>
    );
  }

  return (
    <div className={`group flex items-start gap-4 ${isUserMessage ? 'justify-end' : 'justify-start'}`}>
      {!isUserMessage && (
        <div className="relative flex-shrink-0 w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-amber-500/30 shadow-lg">
          {isUserModel && <AnkhIcon />}
          {isErrorModel && getErrorIcon()}
        </div>
      )}
      <div
        className={`relative rounded-xl p-4 max-w-2xl prose prose-invert prose-p:text-amber-50 prose-headings:text-amber-200 prose-strong:text-amber-100 prose-li:text-amber-50 prose-a:text-amber-300 hover:prose-a:text-amber-200 shadow-md ${
          isUserModel ? 'bg-[#2a231c]/80 border border-amber-800/40' : 
          isErrorModel ? 'bg-red-900/60 text-red-200 prose-p:text-red-100 border border-red-500/40' : 
          'bg-amber-950/40 border border-amber-600/30'
        }`}
        style={{
          '--tw-prose-bullets': 'var(--tw-prose-invert-bullets)',
          '--tw-prose-invert-bullets': '#eab308',
        }}
      >
        {isUserModel && cleanParts && (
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
              <div key={index} className="bg-slate-700/60 rounded-md py-1 px-2 text-xs text-amber-100/80 flex items-center gap-1.5">
                <FileUploadIcon className="w-4 h-4" />
                <span>{file.name}</span>
              </div>
            ))}
          </div>
        )}

      </div>
       {isUserMessage && (
        <div className="flex-shrink-0 w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-amber-500/30 shadow-lg">
          <UserIcon />
        </div>
      )}
    </div>
  );
};
