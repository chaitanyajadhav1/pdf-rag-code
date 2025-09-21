'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Doc {
  pageContent?: string;
  metadata?: {
    loc?: {
      pageNumber?: number;
    };
    source?: string;
  };
}

interface IMessage {
  role: 'assistant' | 'user';
  content?: string;
  documents?: Doc[];
}

const ChatComponent: React.FC = () => {
  const [message, setMessage] = React.useState('');
  const [messages, setMessages] = React.useState<IMessage[]>([]);
  const [loading, setLoading] = React.useState(false);

  const handleSendChatMessage = async () => {
    if (!message.trim()) return;

    // add user message
    setMessages((prev) => [...prev, { role: 'user', content: message }]);

    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:8000/chat?message=${encodeURIComponent(message)}`
      );
      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data?.message,
          documents: data?.docs,
        },
      ]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '⚠️ Error contacting server' },
      ]);
    } finally {
      setLoading(false);
      setMessage('');
    }
  };

  return (
    <div className="flex flex-col h-screen p-4">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 mb-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`p-3 rounded-xl max-w-lg ${
              msg.role === 'user'
                ? 'bg-blue-500 text-white self-end ml-auto'
                : 'bg-gray-200 text-black self-start mr-auto'
            }`}
          >
            <p>{msg.content}</p>
            {msg.documents && (
              <details className="mt-2 text-xs">
                <summary>Context</summary>
                <pre className="whitespace-pre-wrap break-words">
                  {JSON.stringify(msg.documents, null, 2)}
                </pre>
              </details>
            )}
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message here..."
          onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
        />
        <Button onClick={handleSendChatMessage} disabled={!message.trim() || loading}>
          {loading ? 'Sending...' : 'Send'}
        </Button>
      </div>
    </div>
  );
};

export default ChatComponent;
