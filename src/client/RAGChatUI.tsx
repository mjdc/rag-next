'use client';
import React, { useState } from 'react';

export type RAGChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  sources?: { uri: string; title: string }[];
};

export type RAGChatUIProps = {
  onQuery: (query: string) => Promise<{ response: string; sources: { uri: string; title: string }[] }>;
  className?: string;
  classNames?: {
    messageContainer?: string;
    inputContainer?: string;
    userBubble?: string;
    aiBubble?: string;
    input?: string;
    button?: string;
    sourceLink?: string;
  };
  sendButtonContent?: React.ReactNode;
  inputPlaceholder?: string;
};

export const RAGChatUI: React.FC<RAGChatUIProps> = ({ 
  onQuery, 
  className = '', 
  classNames = {}, 
  sendButtonContent = 'Send',
  inputPlaceholder = 'Ask a question...'
}) => {
  const [messages, setMessages] = useState<RAGChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: RAGChatMessage = { role: 'user', content: input };
    setMessages(msgs => [...msgs, userMsg]);
    setLoading(true);
    const query = input;
    setInput('');
    try {
      const result = await onQuery(query);
      setMessages(msgs => [
        ...msgs,
        { role: 'assistant', content: result.response, sources: result.sources }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Default classes
  const defaultContainer = "max-w-xl mx-auto p-4 rounded shadow flex flex-col gap-4";
  const defaultMsgContainer = "flex flex-col gap-2";
  const defaultInputContainer = "flex gap-2";
  const defaultUserBubble = "bg-blue-100 inline-block px-3 py-2 rounded-lg text-gray-800";
  const defaultAiBubble = "bg-gray-100 inline-block px-3 py-2 rounded-lg text-gray-800";
  const defaultInput = "flex-1 border rounded px-3 py-2 focus:outline-none focus:ring";
  const defaultButton = "bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50";
  const defaultSourceLink = "underline text-blue-600";

  // Resolve classes (override defaults if provided)
  const containerClass = className || defaultContainer;
  const msgContainerClass = classNames.messageContainer || defaultMsgContainer;
  const inputContainerClass = classNames.inputContainer || defaultInputContainer;
  const userBubbleClass = classNames.userBubble || defaultUserBubble;
  const aiBubbleClass = classNames.aiBubble || defaultAiBubble;
  const inputClass = classNames.input || defaultInput;
  const buttonClass = classNames.button || defaultButton;
  const sourceLinkClass = classNames.sourceLink || defaultSourceLink;

  return (
    <div className={containerClass}>
      <div className={msgContainerClass}>
        {messages.map((msg, i) => (
          <div key={i} className={msg.role === 'user' ? 'text-right' : 'text-left'}>
            <div className={msg.role === 'user' 
              ? userBubbleClass 
              : aiBubbleClass
            }>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-left">
            <div className={`${aiBubbleClass} animate-pulse`}>
              ...
            </div>
          </div>
        )}
      </div>
      <div className={inputContainerClass}>
        <input
          className={inputClass}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder={inputPlaceholder}
          disabled={loading}
        />
        <button
          className={buttonClass}
          onClick={handleSend}
          disabled={loading || !input.trim()}
        >
          {sendButtonContent}
        </button>
      </div>
    </div>
  );
};
