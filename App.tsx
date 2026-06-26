/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Task, ChatMessage, TeamMember, TaskStatus } from './types';
import { 
  DEFAULT_MEMBERS, 
  DEFAULT_TASKS, 
  DEFAULT_MESSAGES 
} from './data/defaultData';
import StatsBanner from './components/StatsBanner';
import TaskBoard from './components/TaskBoard';
import ChatPanel from './components/ChatPanel';
import TaskModal from './components/TaskModal';
import { 
  Terminal, 
  LayoutDashboard, 
  MessageSquare, 
  Users, 
  Clock, 
  RefreshCw, 
  CheckCircle,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  // Tasks state with LocalStorage persistence
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('workspace_tasks');
    return saved ? JSON.parse(saved) : DEFAULT_TASKS;
  });

  // Chat Messages state with LocalStorage persistence
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('workspace_messages');
    return saved ? JSON.parse(saved) : DEFAULT_MESSAGES;
  });

  // Team members list
  const teamMembers = DEFAULT_MEMBERS;

  // Active view on mobile (either 'chat' or 'tasks')
  const [mobileTab, setMobileTab] = useState<'chat' | 'tasks'>('tasks');

  // Modal controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Live timer state
  const [currentTime, setCurrentTime] = useState<string>('');

  // Persist states to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('workspace_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('workspace_messages', JSON.stringify(messages));
  }, [messages]);

  // Keep a digital clock ticking (using 24-hour workspace format)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handle task submission (create or update)
  const handleSaveTask = (taskData: Omit<Task, 'id'> & { id?: string }) => {
    const todayStr = new Date().toISOString().split('T')[0];

    if (taskData.id) {
      // Update existing task
      const originalTask = tasks.find(t => t.id === taskData.id);
      const isStatusChanged = originalTask?.status !== taskData.status;

      setTasks(prev => prev.map(t => {
        if (t.id === taskData.id) {
          return {
            ...t,
            taskName: taskData.taskName,
            handledBy: taskData.handledBy,
            dateCreated: taskData.dateCreated,
            status: taskData.status,
            statusDate: isStatusChanged ? todayStr : taskData.statusDate,
            notes: taskData.notes,
            actionNeeded: taskData.actionNeeded,
            actionTaken: taskData.actionTaken
          };
        }
        return t;
      }));

      // Log action in team discussion
      const systemMsg: ChatMessage = {
        id: `msg_sys_${Date.now()}`,
        senderName: 'Workspace Bot',
        senderRole: 'Automated Log',
        senderAvatar: '🤖',
        senderColor: 'bg-slate-700 text-slate-100',
        content: `🔄 Task update registered: "${taskData.taskName}" was updated by the team. Status is now listed as [${taskData.status}].`,
        timestamp: new Date().toISOString(),
        linkedTaskId: taskData.id
      };
      setMessages(prev => [...prev, systemMsg]);

    } else {
      // Create new task
      const newTask: Task = {
        id: `task_${Date.now()}`,
        taskName: taskData.taskName,
        handledBy: taskData.handledBy,
        dateCreated: taskData.dateCreated,
        status: taskData.status,
        statusDate: todayStr,
        notes: taskData.notes,
        actionNeeded: taskData.actionNeeded,
        actionTaken: taskData.actionTaken
      };

      setTasks(prev => [newTask, ...prev]);

      // Log creation in team discussion
      const systemMsg: ChatMessage = {
        id: `msg_sys_${Date.now()}`,
        senderName: 'Workspace Bot',
        senderRole: 'Automated Log',
        senderAvatar: '🤖',
        senderColor: 'bg-slate-700 text-slate-100',
        content: `🎯 New Task Registered: "${newTask.taskName}" assigned to ${newTask.handledBy} with status [${newTask.status}].`,
        timestamp: new Date().toISOString(),
        linkedTaskId: newTask.id
      };
      setMessages(prev => [...prev, systemMsg]);
    }

    setEditingTask(null);
  };

  // Quick update status directly from card selectors
  const handleUpdateStatus = (id: string, newStatus: TaskStatus) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const originalTask = tasks.find(t => t.id === id);
    if (!originalTask) return;

    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        return {
          ...t,
          status: newStatus,
          statusDate: todayStr
        };
      }
      return t;
    }));

    // Log update in chat
    const systemMsg: ChatMessage = {
      id: `msg_sys_${Date.now()}`,
      senderName: 'Workspace Bot',
      senderRole: 'Automated Log',
      senderAvatar: '🤖',
      senderColor: 'bg-slate-700 text-slate-100',
      content: `⚡ Quick Status Shift: "${originalTask.taskName}" transitioned to [${newStatus}] (assigned: ${originalTask.handledBy}).`,
      timestamp: new Date().toISOString(),
      linkedTaskId: id
    };
    setMessages(prev => [...prev, systemMsg]);
  };

  // Delete task with confirmation logging
  const handleDeleteTask = (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (!taskToDelete) return;

    if (window.confirm(`Are you sure you want to remove the task "${taskToDelete.taskName}"?`)) {
      setTasks(prev => prev.filter(t => t.id !== id));

      // Post deletion log in discussion
      const systemMsg: ChatMessage = {
        id: `msg_sys_${Date.now()}`,
        senderName: 'Workspace Bot',
        senderRole: 'Automated Log',
        senderAvatar: '🤖',
        senderColor: 'bg-slate-700 text-slate-100',
        content: `🗑️ Task removed: "${taskToDelete.taskName}" has been deleted from the project board.`,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, systemMsg]);
    }
  };

  // Handle message sending & trigger simulated intelligent reply
  const handleSendMessage = (content: string, senderId: string) => {
    const sender = teamMembers.find(m => m.id === senderId) || teamMembers[0];
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderName: sender.name,
      senderRole: sender.role,
      senderAvatar: sender.avatar,
      senderColor: sender.color,
      content,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newMsg]);

    // Intelligent Simulated Team Replies
    triggerSimulatedTeamResponse(content, senderId);
  };

  // Helper to trigger automated team reply after a short delay
  const triggerSimulatedTeamResponse = (userContent: string, userSenderId: string) => {
    setTimeout(() => {
      const contentLower = userContent.toLowerCase();
      let responseContent = '';
      let chosenResponder: TeamMember | null = null;

      // Sophia Chen answers DB queries
      if (contentLower.includes('database') || contentLower.includes('db') || contentLower.includes('query')) {
        chosenResponder = teamMembers.find(m => m.id === 'mem_2') || null; // Sophia Chen
        responseContent = "I'm monitoring the database transaction latency metrics. I've added comprehensive composite indexes which dropped slow queries below 50ms, let's keep logging actions taken on the DB optimization card.";
      }
      // Marcus Vance answers QA / Testing / Security
      else if (contentLower.includes('test') || contentLower.includes('security') || contentLower.includes('bug') || contentLower.includes('qa')) {
        chosenResponder = teamMembers.find(m => m.id === 'mem_3') || null; // Marcus Vance
        responseContent = "I am currently compiling our security reports and executing password strength validations. I'll make sure to update the Status Date once regression sweeps pass.";
      }
      // Elena Rostova answers Support / Customer topics
      else if (contentLower.includes('feedback') || contentLower.includes('customer') || contentLower.includes('support')) {
        chosenResponder = teamMembers.find(m => m.id === 'mem_4') || null; // Elena Rostova
        responseContent = "Absolutely! Customer feedback indicates high interest in layout adjustments and faster mobile response. Let's document our visual passes on the workspace card.";
      }
      // Alex Rivera answers general Project Management / Tasks
      else if (contentLower.includes('status') || contentLower.includes('sprint') || contentLower.includes('update') || contentLower.includes('task')) {
        chosenResponder = teamMembers.find(m => m.id === 'mem_1') || null; // Alex Rivera
        responseContent = "Great alignment team. Please make sure that any updates to 'Action Needed' or 'Action Taken' are documented on the card, and shift task status to 'In Review' when dev finishes.";
      }

      // If no keyword match, randomly assign someone other than the sender to respond supportively
      if (!chosenResponder) {
        const potentialResponders = teamMembers.filter(m => m.id !== userSenderId);
        const randomIdx = Math.floor(Math.random() * potentialResponders.length);
        chosenResponder = potentialResponders[randomIdx];

        const supportivePhrases = [
          "Acknowledged! Let's make sure we log this progression in our task board so we don't lose the momentum.",
          "Good point. I'll keep an eye on this as we wrap up our current deliverables.",
          "Thanks for the update! I am checking my assigned cards now to make sure they're fully up to date.",
          "Understood, let's coordinate this during our daily sync tomorrow. I will make a note of it."
        ];
        responseContent = supportivePhrases[Math.floor(Math.random() * supportivePhrases.length)];
      }

      if (chosenResponder) {
        const replyMsg: ChatMessage = {
          id: `msg_reply_${Date.now()}`,
          senderName: chosenResponder.name,
          senderRole: chosenResponder.role,
          senderAvatar: chosenResponder.avatar,
          senderColor: chosenResponder.color,
          content: responseContent,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, replyMsg]);
      }
    }, 1200);
  };

  // Convert a chat message directly into a new pending task
  const handleConvertMessageToTask = (messageText: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newTask: Task = {
      id: `task_${Date.now()}`,
      taskName: messageText.length > 50 ? `${messageText.substring(0, 50)}...` : messageText,
      handledBy: teamMembers[0].name, // Default to Alex Rivera
      dateCreated: todayStr,
      status: 'Pending',
      statusDate: todayStr,
      notes: `Created dynamically from a team conversation message: "${messageText}"`,
      actionNeeded: 'Review initial requirements and outline next execution phases.',
      actionTaken: ''
    };

    setTasks(prev => [newTask, ...prev]);

    // System feedback log in chat
    const systemMsg: ChatMessage = {
      id: `msg_sys_${Date.now()}`,
      senderName: 'Workspace Bot',
      senderRole: 'Automated Log',
      senderAvatar: '🤖',
      senderColor: 'bg-slate-700 text-slate-100',
      content: `💡 Message Converted: Added a new task card: "${newTask.taskName}" (status: Pending).`,
      timestamp: new Date().toISOString(),
      linkedTaskId: newTask.id
    };
    setMessages(prev => [...prev, systemMsg]);

    // Open editing modal automatically so the user can refine details immediately!
    setEditingTask(newTask);
    setIsModalOpen(true);
  };

  // Link message to existing task
  const handleLinkMessageToTask = (messageId: string, taskId: string) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId) {
        return {
          ...msg,
          linkedTaskId: taskId
        };
      }
      return msg;
    }));
  };

  // Clean all localstorage to reset demo
  const handleResetDemo = () => {
    if (window.confirm('Reset workspace boards to default starter data?')) {
      localStorage.removeItem('workspace_tasks');
      localStorage.removeItem('workspace_messages');
      setTasks(DEFAULT_TASKS);
      setMessages(DEFAULT_MESSAGES);
    }
  };

  return (
    <div className="min-h-screen bg-nat-bg font-sans text-nat-text" id="app-root">
      {/* Top Professional Header */}
      <header className="bg-white border-b border-nat-border sticky top-0 z-40" id="app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Logo and info */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-nat-primary rounded-xl flex items-center justify-center text-white shadow-md shrink-0">
                <Terminal className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-serif font-bold tracking-tight italic text-nat-primary">
                    TerraTask Workspace
                  </h1>
                  <span className="bg-nat-aside text-nat-primary text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-nat-border uppercase tracking-widest">
                    Sprint v1.2
                  </span>
                </div>
                <p className="text-xs text-nat-text-muted font-medium">
                  Team chat & granular action log synchronization suite
                </p>
              </div>
            </div>

            {/* Time / System status and reset */}
            <div className="flex flex-wrap items-center gap-3 md:self-end">
              {/* UTC/Local Workspace clock */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-nat-aside border border-nat-border rounded-xl text-xs font-mono font-medium text-nat-text-muted">
                <Clock className="w-4 h-4 text-nat-text-muted" />
                <span>SYSTEM TIME:</span>
                <span className="text-nat-text font-bold">{currentTime || '00:00:00'}</span>
              </div>

              {/* Reset action button */}
              <button
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-nat-border rounded-xl text-xs font-semibold text-nat-text-muted hover:text-nat-text hover:bg-nat-aside transition-colors cursor-pointer"
                title="Reset workspace demo data"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Demo</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Metric summary boxes */}
        <StatsBanner tasks={tasks} />

        {/* Mobile View Toggle Buttons */}
        <div className="flex sm:hidden p-1.5 bg-nat-border-light border border-nat-border rounded-2xl mb-4" id="mobile-tabs-container">
          <button
            onClick={() => setMobileTab('tasks')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              mobileTab === 'tasks' 
                ? 'bg-white text-nat-text shadow-xs' 
                : 'text-nat-text-muted hover:text-nat-text'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Tasks board</span>
          </button>
          <button
            onClick={() => setMobileTab('chat')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              mobileTab === 'chat' 
                ? 'bg-white text-nat-text shadow-xs' 
                : 'text-nat-text-muted hover:text-nat-text'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Team Chat</span>
          </button>
        </div>

        {/* Workspace Layout Grid: Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="workspace-grid">
          {/* Left Column: Chat - Hidden on mobile unless active */}
          <div className={`lg:col-span-5 ${mobileTab === 'chat' ? 'block' : 'hidden sm:block'}`} id="grid-chat-col">
            <ChatPanel
              messages={messages}
              teamMembers={teamMembers}
              tasks={tasks}
              onSendMessage={handleSendMessage}
              onConvertMessageToTask={handleConvertMessageToTask}
              onLinkToTask={handleLinkMessageToTask}
            />
          </div>

          {/* Right Column: Task Board - Hidden on mobile unless active */}
          <div className={`lg:col-span-7 ${mobileTab === 'tasks' ? 'block' : 'hidden sm:block'}`} id="grid-tasks-col">
            <TaskBoard
              tasks={tasks}
              teamMembers={teamMembers}
              onAddTask={() => {
                setEditingTask(null);
                setIsModalOpen(true);
              }}
              onEditTask={(task) => {
                setEditingTask(task);
                setIsModalOpen(true);
              }}
              onDeleteTask={handleDeleteTask}
              onUpdateStatus={handleUpdateStatus}
            />
          </div>
        </div>
      </main>

      {/* Task Creation & Modification Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        teamMembers={teamMembers}
        editingTask={editingTask}
      />

      {/* Footer Branding & Disclaimer */}
      <footer className="bg-white border-t border-nat-border mt-12 py-6 text-center text-xs text-nat-text-muted">
        <p className="font-semibold text-nat-text uppercase tracking-widest text-[10px]">&copy; 2026 TERRATASK SYSTEM SOLUTIONS</p>
        <p className="mt-1 font-medium">Built with Natural Tones palette, flexible layout modules, and local persistence memory.</p>
      </footer>
    </div>
  );
}
