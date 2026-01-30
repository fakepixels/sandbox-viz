"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import * as api from "@/lib/api";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AgentChatProps {
  sandboxId: string;
  onStatusChange?: (status: "not_installed" | "running" | "starting" | "error") => void;
}

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const LoadingSpinner = () => (
  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const BotIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="10" rx="2" />
    <circle cx="12" cy="5" r="2" />
    <path d="M12 7v4" />
    <line x1="8" y1="16" x2="8" y2="16" />
    <line x1="16" y1="16" x2="16" y2="16" />
  </svg>
);

export default function AgentChat({ sandboxId, onStatusChange }: AgentChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [agentStatus, setAgentStatus] = useState<"not_installed" | "running" | "starting" | "error">("not_installed");
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const onStatusChangeRef = useRef(onStatusChange);
  const prevStatusRef = useRef(agentStatus);

  // Keep ref updated with latest callback
  useEffect(() => {
    onStatusChangeRef.current = onStatusChange;
  }, [onStatusChange]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Only call onStatusChange when status actually changes
  useEffect(() => {
    if (prevStatusRef.current !== agentStatus) {
      prevStatusRef.current = agentStatus;
      onStatusChangeRef.current?.(agentStatus);
    }
  }, [agentStatus]);

  // Check agent status on mount
  useEffect(() => {
    checkAgentStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sandboxId]);

  const checkAgentStatus = async () => {
    try {
      const status = await api.getAgentStatus(sandboxId);
      if (status.status === "running") {
        setAgentStatus("running");
      } else {
        setAgentStatus("not_installed");
      }
    } catch {
      setAgentStatus("not_installed");
    }
  };

  const setupAgent = async () => {
    setIsSettingUp(true);
    setError(null);
    setAgentStatus("starting");
    try {
      const result = await api.setupAgent(sandboxId);
      if (result.success) {
        setAgentStatus(result.status === "running" ? "running" : "starting");
        // If still starting, poll for status
        if (result.status === "starting") {
          pollForReady();
        } else {
          setMessages([{
            id: Date.now().toString(),
            role: "assistant",
            content: "Agent is ready! I can help you execute tasks in this sandbox. Try asking me to list files, create code, or run commands.",
            timestamp: new Date(),
          }]);
        }
      }
    } catch (err: any) {
      setError(err.message);
      setAgentStatus("error");
    } finally {
      setIsSettingUp(false);
    }
  };

  const pollForReady = async () => {
    let attempts = 0;
    const maxAttempts = 30;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const status = await api.getAgentStatus(sandboxId);
        if (status.status === "running") {
          clearInterval(interval);
          setAgentStatus("running");
          setMessages([{
            id: Date.now().toString(),
            role: "assistant",
            content: "Agent is ready! I can help you execute tasks in this sandbox. Try asking me to list files, create code, or run commands.",
            timestamp: new Date(),
          }]);
        }
      } catch {
        // Keep polling
      }
      if (attempts >= maxAttempts) {
        clearInterval(interval);
        setError("Agent setup timed out. Please try again.");
        setAgentStatus("error");
      }
    }, 2000);
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading || agentStatus !== "running") return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      const result = await api.sendAgentMessage(sandboxId, userMessage.content);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: result.response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      setError(err.message);
      // Add error message to chat
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Error: ${err.message}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Not installed state - show setup button
  if (agentStatus === "not_installed" || agentStatus === "error") {
    return (
      <div className="flex flex-col h-full items-center justify-center p-6">
        <div className="text-cyber-purple/40 mb-4">
          <BotIcon />
        </div>
        <h3 className="text-sm font-bold text-cyber-text/60 tracking-wider mb-2">
          OPENCLAW AGENT
        </h3>
        <p className="text-[11px] text-cyber-text/40 text-center mb-6 max-w-[250px]">
          Set up an AI agent to execute tasks within this sandbox
        </p>
        {error && (
          <p className="text-[10px] text-cyber-red/70 text-center mb-4 max-w-[250px]">
            {error}
          </p>
        )}
        <button
          onClick={setupAgent}
          disabled={isSettingUp}
          className="px-6 py-2.5 bg-cyber-purple/10 border border-cyber-purple/30 text-cyber-purple font-bold tracking-wider text-[10px] hover:bg-cyber-purple/20 transition-all rounded flex items-center gap-2 disabled:opacity-50"
        >
          {isSettingUp ? (
            <>
              <LoadingSpinner />
              SETTING UP...
            </>
          ) : (
            <>
              <BotIcon />
              SETUP AGENT
            </>
          )}
        </button>
      </div>
    );
  }

  // Starting state - show loading
  if (agentStatus === "starting") {
    return (
      <div className="flex flex-col h-full items-center justify-center p-6">
        <LoadingSpinner />
        <p className="text-[11px] text-cyber-text/60 mt-4 tracking-wider">
          Starting agent...
        </p>
        <p className="text-[9px] text-cyber-text/40 mt-2">
          This may take up to 30 seconds
        </p>
      </div>
    );
  }

  // Running state - show chat
  return (
    <div className="flex flex-col h-full">
      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <p className="text-[11px] text-cyber-text/40">
              Agent is ready. Start a conversation!
            </p>
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 ${
                msg.role === "user"
                  ? "bg-cyber-cyan/10 border border-cyber-cyan/20 text-cyber-cyan/80"
                  : "bg-cyber-purple/10 border border-cyber-purple/20 text-cyber-text/70"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {msg.role === "assistant" && (
                  <span className="text-cyber-purple/60">
                    <BotIcon />
                  </span>
                )}
                <span className="text-[8px] text-cyber-text/30 tracking-wider uppercase">
                  {msg.role === "user" ? "You" : "Agent"}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed whitespace-pre-wrap">
                {msg.content}
              </p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-cyber-purple/10 border border-cyber-purple/20 rounded-lg px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="text-cyber-purple/60">
                  <BotIcon />
                </span>
                <LoadingSpinner />
                <span className="text-[10px] text-cyber-text/40">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="p-3 border-t border-cyber-border/20">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask the agent to do something..."
            disabled={isLoading}
            className="flex-1 bg-cyber-dark/40 border border-cyber-border/40 rounded px-3 py-2 text-[11px] text-cyber-text/80 placeholder:text-cyber-text/30 focus:outline-none focus:border-cyber-purple/40 disabled:opacity-50"
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="px-3 py-2 bg-cyber-purple/10 border border-cyber-purple/30 text-cyber-purple hover:bg-cyber-purple/20 transition-all rounded disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
