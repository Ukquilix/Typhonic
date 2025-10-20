
import React, { useState, useEffect, useRef } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { sendMessageToGeminiStream, generateDistinctionFromGeminiStream } from './services/geminiService';
import { ChatMessage as ChatMessageType } from './types';
import { Part } from '@google/genai';

const fileToGenerativePart = async (file: File): Promise<Part> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type,
    },
  };
};


const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      role: 'model',
      parts: "Greetings, seeker of knowledge. I am the Hieratic Scribe, a conduit to the ancient wisdom of Egypt. Ask of me, and I shall reveal the secrets of myth, symbol, and sacred text. What mysteries do you wish to unveil?",
    },
  ]);
  const [userInput, setUserInput] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
  // FIX: Replaced NodeJS.Timeout with number for browser compatibility. The return type of setTimeout in a browser environment is a number, not a NodeJS.Timeout object.
  const idleTimerRef = useRef<number | null>(null);
  const distinctionTimerRef = useRef<number | null>(null);

  const resetIdleTimers = () => {
    setIsIdle(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (distinctionTimerRef.current) clearTimeout(distinctionTimerRef.current);
  };

  const handleGenerateDistinction = async () => {
    // Ensure we are not already loading and there's a conversation to reflect on
    if (isLoading || messages.length <= 1) return;
    
    setIsLoading(true);
    resetIdleTimers();
    
    try {
      const stream = generateDistinctionFromGeminiStream(messages);
      let firstChunk = true;
      
      for await (const chunk of stream) {
        if (firstChunk) {
          setMessages((prev) => [...prev, { role: 'distinction', parts: chunk }]);
          firstChunk = false;
        } else {
          setMessages((prev) =>
            prev.map((msg, index) =>
              index === prev.length - 1 ? { ...msg, parts: msg.parts + chunk } : msg
            )
          );
        }
      }
    } catch (e) {
      // Don't show a user-facing error for distinction generation failure, just log it.
      console.error("Failed to generate distinction:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    resetIdleTimers();
    
    if (!isLoading && messages.length > 1) {
      idleTimerRef.current = setTimeout(() => {
        setIsIdle(true);
      }, 5000); // 5 seconds to enter idle visual state

      distinctionTimerRef.current = setTimeout(() => {
        handleGenerateDistinction();
      }, 20000); // 20 seconds to generate a distinction
    }

    return () => {
      resetIdleTimers();
    };
  }, [messages, isLoading]);


  const handleSendMessage = async (message: string, attachedFiles: File[] = []) => {
    if ((!message.trim() && attachedFiles.length === 0) || isLoading) return;

    resetIdleTimers();
    setLastFailedMessage(null);
    const userMessage: ChatMessageType = { 
      role: 'user', 
      parts: message,
      files: attachedFiles.map(f => ({ name: f.name })),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setUserInput('');
    setFiles([]);

    try {
      const fileParts = await Promise.all(attachedFiles.map(fileToGenerativePart));
      const stream = sendMessageToGeminiStream(message, fileParts);
      let firstChunk = true;
      
      for await (const chunk of stream) {
        if (firstChunk) {
          setMessages((prev) => [...prev, { role: 'model', parts: chunk }]);
          firstChunk = false;
        } else {
          setMessages((prev) =>
            prev.map((msg, index) =>
              index === prev.length - 1 ? { ...msg, parts: msg.parts + chunk } : msg
            )
          );
        }
      }
    } catch (e) {
      setLastFailedMessage(message);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      const errorResponseMessage: ChatMessageType = {
        role: 'error',
        parts: errorMessage,
      };
      setMessages((prev) => [...prev, errorResponseMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (!lastFailedMessage) return;
    resetIdleTimers();
    const messageToRetry = lastFailedMessage;
    setLastFailedMessage(null);
    setMessages((prev) => prev.slice(0, -2));
    handleSendMessage(messageToRetry);
  };
  
  const AnkhIconHeader: React.FC<{isIdle: boolean}> = ({ isIdle }) => (
    <svg className={`w-8 h-8 text-amber-300 transition-all duration-1000 ${isIdle ? 'animate-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{
        filter: isIdle ? 'drop-shadow(0 0 5px #fcd34d)' : 'none'
    }}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 2v6a4 4 0 108 0h-2a2 2 0 11-4 0v-6m-2 6v10m-4-10h8"></path>
    </svg>
);


  return (
    <div className="flex flex-col h-screen bg-slate-900 text-amber-50 font-sans">
      <header className="bg-slate-800/50 backdrop-blur-sm p-4 border-b border-amber-500/20 text-center shadow-lg flex flex-col items-center">
        <div className="flex items-center gap-3">
            <AnkhIconHeader isIdle={isIdle} />
            <h1 className="text-3xl font-bold text-amber-300 tracking-wider">Hieratic Scribe</h1>
        </div>
        <p className="text-sm text-amber-100/70 mt-1">Consult the Ancient Wisdom of Egypt</p>
      </header>
      <ChatInterface
        messages={messages}
        userInput={userInput}
        setUserInput={setUserInput}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        onRetry={handleRetry}
        lastFailedMessage={lastFailedMessage}
        files={files}
        setFiles={setFiles}
      />
    </div>
  );
};

export default App;