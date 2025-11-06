

import React, { useLayoutEffect, useRef } from 'react';
import { ChatMessage as ChatMessageType } from '../types';
import { ChatMessage } from './ChatMessage';
import { LoadingSpinner } from './LoadingSpinner';
import { ScarabIcon, RetryIcon, FileUploadIcon, CloseIcon, EyeOfHorusIcon } from './icons'; 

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
  const prevScrollHeightRef = useRef<number>(0);

  const lastMessage = messages[messages.length - 1];
  const isPracticeOffered = lastMessage?.role === 'system' && !!lastMessage.practice;

  useLayoutEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (!chatContainer) return;

    const { scrollTop, scrollHeight, clientHeight } = chatContainer;
    
    const wasAtBottom = (scrollTop + clientHeight) >= (prevScrollHeightRef.current - 20);

    if (wasAtBottom || isLoading) {
      chatContainer.scrollTop = scrollHeight;
    }

    prevScrollHeightRef.current = scrollHeight;
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendMessage(userInput, files);
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles([...files, ...Array.from(event.target.files)]);
    }
  };

  const removeFile = (fileToRemove: File) => {
    setFiles(files.filter(file => file !== fileToRemove));
  };


  return (
    <div className="flex flex-col flex-grow p-4 overflow-hidden">
      <div
        ref={chatContainerRef}
        className="flex-grow min-h-0 overflow-y-auto space-y-6 pr-4 -mr-4"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#ca8a04 #1e293b' }}
      >
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {isLoading && messages[messages.length-1]?.role !== 'model' && (
          <div className="flex justify-start">
            <div className="bg-slate-800/50 rounded-lg p-4 max-w-xl shadow-[0_0_15px_rgba(252,211,77,0.1)]">
              <LoadingSpinner />
            </div>
          </div>
        )}
      </div>
      <div className="mt-6">
        {isPracticeOffered && !isLoading && (
          <div className="flex justify-center mb-4 animate-fade-in">
            <button
              onClick={() => onSendMessage(lastMessage.practice!.completionPrompt, [])}
              className="bg-amber-600 text-slate-900 rounded-lg py-3 px-6 text-lg font-semibold hover:bg-amber-500 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-3"
            >
              <EyeOfHorusIcon className="w-6 h-6" />
              {lastMessage.practice!.title}
            </button>
          </div>
        )}

         {files.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {files.map((file, index) => (
              <div key={index} className="bg-slate-700 rounded-full py-1 px-3 text-sm flex items-center gap-2">
                <span>{file.name}</span>
                <button onClick={() => removeFile(file)} className="text-slate-400 hover:text-white" aria-label={`Remove file ${file.name}`}>
                  <CloseIcon />
                </button>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex items-center space-x-2 bg-slate-900/50 p-2 rounded-xl border border-amber-500/10">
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
            aria-label="Upload files"
          />
           <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="flex-shrink-0 bg-slate-700/70 text-amber-300 rounded-full p-3 hover:bg-slate-600/70 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Attach files"
            title="Attach files (will be acknowledged by Scholar)"
          >
            <FileUploadIcon />
          </button>
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Ask a question about the lesson, or complete the practice."
            disabled={isLoading || isPracticeOffered}
            className="flex-grow bg-transparent py-3 px-5 text-amber-100 placeholder-amber-100/40 focus:outline-none transition-all duration-300 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || isPracticeOffered || (!userInput.trim() && files.length === 0)}
            className="flex-shrink-0 bg-amber-600 text-slate-900 rounded-full p-3 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900 transform hover:scale-110"
            aria-label="Send query to The Scholar"
          >
            <ScarabIcon />
          </button>
        </form>
      </div>
    </div>
  );
};
