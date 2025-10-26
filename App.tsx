
import React, { useState, useEffect, useRef } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { sendMessageToGeminiStream, generateDistinctionFromGeminiStream } from './services/geminiService';
import { ChatMessage as ChatMessageType } from './types';
import { SunriseIcon } from './components/icons';
import { ANCIENT_NARRATIVE } from './constants';

const fileToGenerativePart = async (file: File): Promise<object> => {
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
  const [messages, setMessages] = useState<ChatMessageType[]>(() => {
    try {
      const saved = localStorage.getItem('hieratic_scribe_chat_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to parse chat history:", e);
      localStorage.removeItem('hieratic_scribe_chat_history');
    }
    // Use an excerpt from the ANCIENT_NARRATIVE as the initial greeting
    const initialGreeting = ANCIENT_NARRATIVE.substring(
      ANCIENT_NARRATIVE.indexOf("In the beginning, there was only Nun"),
      ANCIENT_NARRATIVE.indexOf("And with those words, a mound rose from the waters")
    ) + ". And in those waters, something stirred. What mysteries do you wish to unveil?";

    return [
      {
        role: 'model',
        parts: initialGreeting,
      },
    ];
  });
  const [userInput, setUserInput] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const distinctionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      if (messages.length > 1) { 
        localStorage.setItem('hieratic_scribe_chat_history', JSON.stringify(messages));
      }
    } catch (e) {
      console.error("Failed to save chat history to storage:", e);
    }
  }, [messages]);

  const resetIdleTimers = () => {
    setIsIdle(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (distinctionTimerRef.current) clearTimeout(distinctionTimerRef.current);
  };

  const handleGenerateDistinction = async () => {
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
      }, 5000); 

      distinctionTimerRef.current = setTimeout(() => {
        handleGenerateDistinction();
      }, 30000); 
    }

    return () => {
      resetIdleTimers();
    };
  }, [messages, isLoading, userInput]);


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

  const handleNewCycle = () => {
    resetIdleTimers();
    localStorage.removeItem('hieratic_scribe_chat_history');
    // Re-use the initial greeting logic for new cycle
    const initialGreeting = ANCIENT_NARRATIVE.substring(
      ANCIENT_NARRATIVE.indexOf("In the beginning, there was only Nun"),
      ANCIENT_NARRATIVE.indexOf("And with those words, a mound rose from the waters")
    ) + ". And in those waters, something stirred. What mysteries do you wish to unveil?";
    setMessages([
      {
        role: 'model',
        parts: initialGreeting,
      },
    ]);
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
            <button
              onClick={handleNewCycle}
              className="ml-2 p-2 rounded-full hover:bg-slate-700/50 transition-colors"
              aria-label="Begin a New Cycle"
              title="Begin a New Cycle (Clear Chat)"
            >
              <SunriseIcon className="w-6 h-6 text-amber-300/80 hover:text-amber-200" />
            </button>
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
