/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, FormEvent } from 'react';
import { ChatMessage, TeamMember, Task } from '../types';
import { 
  Send, 
  MessageSquare, 
  Sparkles, 
  Link, 
  Briefcase, 
  Search,
  UserCheck,
  CornerDownRight,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatPanelProps {
  messages: ChatMessage[];
  teamMembers: TeamMember[];
  tasks: Task[];
  onSendMessage: (content: string, senderId: string) => void;
  onConvertMessageToTask: (content: string) => void;
  onLinkToTask: (messageId: string, taskId: string) => void;
}

export default function ChatPanel({
  messages,
  teamMembers,
  tasks,
  onSendMessage,
  onConvertMessageToTask,
  onLinkToTask
}: ChatPanelProps) {
  const [activeSenderId, setActiveSenderId] = useState<string>('mem_1'); // Default to Alex Rivera
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLinkSelectorForMsg, setShowLinkSelectorForMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages load or a new message is added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const activeSender = teamMembers.find(m => m.id === activeSenderId) || teamMembers[0];

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    onSendMessage(newMessage.trim(), activeSenderId);
    setNewMessage('');
  };

  const handleQuickConvert = (content: string) => {
    onConvertMessageToTask(content);
  };

  // Filter messages by search query
  const filteredMessages = messages.filter(msg => 
    msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    msg.senderName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Simple relative time formatter
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  // Helper to find task name by ID
  const getTaskNameById = (id: string) => {
    const task = tasks.find(t => t.id === id);
    return task ? task.taskName : 'Referenced Task';
  };

  return (
    <div className="bg-white rounded-2xl border border-nat-border shadow-xs flex flex-col h-full overflow-hidden" id="chat-panel-root">
      {/* Header section with Sender Switch & Search */}
      <div className="p-5 border-b border-nat-border space-y-4 bg-nat-aside/50" id="chat-header">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-nat-aside rounded-xl border border-nat-border">
              <MessageSquare className="w-5 h-5 text-nat-primary stroke-[2]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-nat-text font-serif italic text-nat-primary">Team Discussion</h2>
              <p className="text-xs text-nat-text-muted mt-0.5 font-medium">Real-time sprint alignment channel</p>
            </div>
          </div>

          {/* Search channel */}
          <div className="relative w-full sm:w-48">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-nat-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search history..."
              className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-nat-border rounded-lg text-xs focus:outline-hidden focus:border-nat-primary text-nat-text placeholder:text-nat-text-muted/60"
            />
          </div>
        </div>

        {/* Identity selector */}
        <div className="p-3 bg-white border border-nat-border rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-nat-text-muted">
            <UserCheck className="w-4 h-4 text-nat-text-muted" />
            <span>Posting Identity:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {teamMembers.map((member) => {
              const isActive = member.id === activeSenderId;
              return (
                <button
                  key={member.id}
                  onClick={() => setActiveSenderId(member.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200 ${
                    isActive 
                      ? 'bg-nat-primary border-nat-primary text-white shadow-xs' 
                      : 'bg-nat-aside hover:bg-nat-border-light border-nat-border text-nat-text-muted'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold ${isActive ? 'bg-white/20' : member.color}`}>
                    {member.avatar}
                  </div>
                  <span>{member.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Message Feed list */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4.5 min-h-[360px] max-h-[460px] bg-nat-bg" id="chat-feed">
        <AnimatePresence initial={false}>
          {filteredMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center text-nat-text-muted">
              <MessageSquare className="w-10 h-10 stroke-[1.2] text-nat-border mb-2" />
              <p className="text-xs font-semibold">No messages found in history</p>
              <p className="text-[11px] text-nat-text-muted mt-0.5">Send a message to kick off the coordination</p>
            </div>
          ) : (
            filteredMessages.map((msg) => (
              <motion.div
                key={msg.id}
                id={`chat-msg-${msg.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="group flex items-start gap-3"
              >
                {/* User initials bubble */}
                <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 shadow-xs ${msg.senderColor}`}>
                  {msg.senderAvatar}
                </div>

                {/* Message block */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-bold text-nat-text">{msg.senderName}</span>
                      <span className="text-[10px] text-nat-text-muted font-medium">{msg.senderRole}</span>
                    </div>
                    <span className="text-[10px] text-nat-text-muted">{formatTime(msg.timestamp)}</span>
                  </div>

                  {/* Bubble content */}
                  <div className="bg-white border border-nat-border rounded-2xl rounded-tl-xs px-3.5 py-2.5 text-xs text-nat-text leading-relaxed shadow-2xs group-hover:border-nat-accent-warm transition-all">
                    {msg.content}

                    {/* Linked task tag display */}
                    {msg.linkedTaskId && (
                      <div className="mt-2 pt-2 border-t border-nat-border-light flex items-center gap-1.5 text-[10px] text-[#4F5B46] font-semibold bg-[#EBE8E0]/40 px-2.5 py-1 rounded-md">
                        <Briefcase className="w-3.5 h-3.5 text-nat-accent-green" />
                        <span>Associated Task:</span>
                        <span className="truncate hover:underline cursor-pointer">{getTaskNameById(msg.linkedTaskId)}</span>
                      </div>
                    )}
                  </div>

                  {/* Hover actions */}
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-2.5 transition-opacity pt-1 pl-1">
                    {/* Quick convert message to a task */}
                    <button
                      onClick={() => handleQuickConvert(msg.content)}
                      className="inline-flex items-center gap-1 text-[10px] text-nat-text-muted hover:text-nat-text font-bold transition-colors cursor-pointer"
                      title="Convert this discussion point directly to a new task card"
                    >
                      <Sparkles className="w-3 h-3 text-nat-accent-gold stroke-[2]" />
                      <span>Convert to Task</span>
                    </button>

                    <span className="text-nat-border">•</span>

                    {/* Link message to task */}
                    {!msg.linkedTaskId && (
                      <div className="relative">
                        <button
                          onClick={() => setShowLinkSelectorForMsg(showLinkSelectorForMsg === msg.id ? null : msg.id)}
                          className="inline-flex items-center gap-1 text-[10px] text-nat-text-muted hover:text-nat-text font-bold transition-colors cursor-pointer"
                          title="Reference an existing task"
                        >
                          <Link className="w-3 h-3 text-nat-text-muted" />
                          <span>Link to Task</span>
                        </button>

                        {/* Select existing task popup */}
                        {showLinkSelectorForMsg === msg.id && (
                          <div className="absolute left-0 bottom-6 z-30 w-56 bg-white border border-nat-border rounded-xl shadow-lg p-2 space-y-1">
                            <div className="text-[9px] font-bold text-nat-text-muted uppercase tracking-wider px-2 py-1 border-b border-nat-border-light">
                              Link with workspace task
                            </div>
                            <div className="max-h-36 overflow-y-auto space-y-0.5">
                              {tasks.length === 0 ? (
                                <div className="text-[10px] text-nat-text-muted p-2 italic text-center">No active tasks available</div>
                              ) : (
                                tasks.map(task => (
                                  <button
                                    key={task.id}
                                    onClick={() => {
                                      onLinkToTask(msg.id, task.id);
                                      setShowLinkSelectorForMsg(null);
                                    }}
                                    className="w-full text-left px-2 py-1.5 hover:bg-nat-aside rounded-lg text-[11px] font-medium text-nat-text truncate block cursor-pointer"
                                  >
                                    {task.taskName}
                                  </button>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
          <div ref={messagesEndRef} />
        </AnimatePresence>
      </div>

      {/* Chat entry form */}
      <div className="p-4 bg-nat-aside border-t border-nat-border" id="chat-input-container">
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={`Reply as ${activeSender.name.split(' ')[0]}... (e.g., 'Update DB task', 'Review in progress')`}
            className="flex-1 px-3.5 py-2.5 bg-white border border-nat-border rounded-xl text-xs focus:outline-hidden focus:border-nat-primary focus:ring-1 focus:ring-nat-primary/20 transition-all text-nat-text placeholder:text-nat-text-muted/60"
          />
          <button
            type="submit"
            className="p-2.5 bg-nat-primary hover:bg-nat-primary-hover text-white rounded-xl hover:shadow-md transition-all active:scale-95 shrink-0 cursor-pointer animate-none"
          >
            <Send className="w-4 h-4 stroke-[2]" />
          </button>
        </form>

        <div className="flex items-center gap-1.5 mt-2.5 text-[10px] text-nat-text-muted font-semibold">
          <CornerDownRight className="w-3.5 h-3.5 text-nat-border" />
          <span>Tip: Hover over messages to <strong>convert to tasks</strong> or reference existing ones.</span>
        </div>
      </div>
    </div>
  );
}
