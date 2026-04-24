import { useRef, useState } from 'react';
import { useMessageChannel } from '../../hooks/useMessageChannel';
import { useMessageStore } from '../../store/messageStore';
import type { Message } from '../../types/message.types';

function MessageBubble({ msg, onRetry }: { msg: Message; onRetry: (content: string) => void }) {
  const isSent = msg.direction === 'sent';
  return (
    <div className={`flex ${isSent ? 'justify-end' : 'justify-start'} mb-1`}>
      <div
        className={`max-w-[75%] px-3 py-1.5 rounded-lg text-sm ${
          isSent
            ? 'bg-indigo-600 text-white rounded-br-none'
            : 'bg-gray-700 text-gray-100 rounded-bl-none'
        }`}
      >
        <span>{msg.content}</span>
        {isSent && (
          <span className="ml-2 text-[10px]">
            {msg.status === 'pending' && <span className="text-indigo-300 animate-pulse">●</span>}
            {msg.status === 'delivered' && <span className="text-green-400">✓</span>}
            {msg.status === 'failed' && (
              <button
                onClick={() => onRetry(msg.content)}
                className="text-red-400 underline text-[10px] ml-1"
              >
                retry
              </button>
            )}
          </span>
        )}
      </div>
    </div>
  );
}

export function MessageChannel() {
  const messages = useMessageStore((s) => s.messages);
  const { send, readyState } = useMessageChannel();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const handleSend = () => {
    const text = input.trim();
    if (!text || readyState !== WebSocket.OPEN) return;
    send(text);
    setInput('');
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  return (
    <div className="flex flex-col h-full gap-2">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">
        Echo Channel
      </h2>
      <div className="flex-1 bg-gray-800 rounded-lg p-3 overflow-y-auto min-h-0 max-h-[400px]">
        {messages.length === 0 && (
          <p className="text-xs text-gray-500 text-center mt-8">
            Send a message — it will echo back
          </p>
        )}
        {messages.map((m) => (
          <MessageBubble key={m.id} msg={m} onRetry={send} />
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={readyState === WebSocket.OPEN ? 'Type a message…' : 'Connecting…'}
          disabled={readyState !== WebSocket.OPEN}
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
        />
        <button
          onClick={handleSend}
          disabled={readyState !== WebSocket.OPEN || !input.trim()}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm rounded-lg transition-colors"
        >
          Send
        </button>
      </div>
    </div>
  );
}
