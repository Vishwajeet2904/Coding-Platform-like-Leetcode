import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";

function ChatAi({ problem }) {
  const [messages, setMessages] = useState([
    { role: 'model', parts: [{ text: "Hi! I'm your DSA tutor. Ask me for hints, code review, or help understanding this problem." }] }
  ]);
  const [thinking, setThinking] = useState(false);
  const { register, handleSubmit, reset } = useForm();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const onSubmit = async (data) => {
    if (!data.message?.trim()) return;
    const newUserMessage = { role: 'user', parts: [{ text: data.message.trim() }] };
    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);
    reset();
    setThinking(true);

    try {
      const response = await axiosClient.post("/ai/chat", {
        messages: updatedMessages,
        title: problem.title,
        description: problem.description,
        testCases: problem.visibleTestCases,
        startCode: problem.startCode
      });
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: response.data.message }] }]);
    } catch {
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: "Sorry, I encountered an error. Please try again." }] }]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '400px' }}>
      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '8px' }}>
        {messages.map((msg, i) => {
          const isUser = msg.role === 'user';
          return (
            <div key={i} style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
              {!isUser && (
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#ffa11620', border: '1px solid #ffa11640', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginRight: '8px', fontSize: '14px' }}>
                  🤖
                </div>
              )}
              <div style={{
                maxWidth: '80%', padding: '10px 14px', borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                backgroundColor: isUser ? '#ffa11620' : '#282828',
                border: `1px solid ${isUser ? '#ffa11640' : '#3a3a3a'}`,
                fontSize: '13px', lineHeight: '1.6', color: '#eff1f6', whiteSpace: 'pre-wrap', wordBreak: 'break-word'
              }}>
                {msg.parts[0].text}
              </div>
              {isUser && (
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#ffa116', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginLeft: '8px', fontSize: '11px', fontWeight: '700', color: '#1a1a1a' }}>
                  U
                </div>
              )}
            </div>
          );
        })}

        {thinking && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#ffa11620', border: '1px solid #ffa11640', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>🤖</div>
            <div style={{ padding: '10px 14px', backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '16px 16px 16px 4px', display: 'flex', gap: '4px', alignItems: 'center' }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#8d8d8d', animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit(onSubmit)} style={{ marginTop: '12px', display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
        <input
          placeholder="Ask for a hint, code review, or explanation..."
          {...register("message", { required: true })}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(onSubmit)(); } }}
          style={{ flex: 1, padding: '10px 14px', backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '8px', color: '#eff1f6', fontSize: '13px', outline: 'none', resize: 'none' }}
          onFocus={e => e.target.style.borderColor = '#ffa116'}
          onBlur={e => e.target.style.borderColor = '#3a3a3a'}
        />
        <button type="submit" disabled={thinking} style={{ padding: '10px 16px', backgroundColor: thinking ? '#555' : '#ffa116', border: 'none', borderRadius: '8px', cursor: thinking ? 'not-allowed' : 'pointer', color: '#1a1a1a', fontWeight: '600', fontSize: '13px', flexShrink: 0 }}>
          {thinking ? '...' : 'Send'}
        </button>
      </form>

      <style>{`
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }
        input::placeholder { color: #555; }
      `}</style>
    </div>
  );
}

export default ChatAi;
