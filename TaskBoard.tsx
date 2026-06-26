/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Task, TeamMember, TaskStatus } from '../types';
import { 
  Search, 
  Plus, 
  Calendar, 
  User, 
  Clipboard, 
  AlertTriangle, 
  CheckCircle, 
  MoreHorizontal, 
  Edit3, 
  Trash2, 
  FileText, 
  ArrowUpDown, 
  ChevronDown, 
  ChevronUp, 
  ExternalLink 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TaskBoardProps {
  tasks: Task[];
  teamMembers: TeamMember[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onUpdateStatus: (id: string, newStatus: TaskStatus) => void;
}

export default function TaskBoard({
  tasks,
  teamMembers,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onUpdateStatus
}: TaskBoardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'updated'>('newest');
  
  // Track which tasks are expanded for viewing deep logs
  const [expandedTaskIds, setExpandedTaskIds] = useState<Set<string>>(new Set(['task_1']));

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedTaskIds);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedTaskIds(newExpanded);
  };

  // Status badges colors
  const getStatusBadgeStyles = (status: TaskStatus) => {
    switch (status) {
      case 'Pending':
        return 'bg-[#E0DCCF]/40 text-nat-text border-nat-border';
      case 'In Progress':
        return 'bg-[#F1EFE9] text-[#8C6D3B] border-nat-accent-gold/40';
      case 'In Review':
        return 'bg-nat-aside text-nat-text-muted border-nat-border';
      case 'Completed':
        return 'bg-[#EBE8E0] text-[#44523A] border-nat-accent-green/40';
      default:
        return 'bg-nat-aside text-nat-text border-nat-border';
    }
  };

  // Get matching avatar for handledBy
  const getAssigneeAvatar = (name: string) => {
    const member = teamMembers.find(m => m.name === name);
    return member || {
      avatar: '??',
      color: 'bg-slate-400 text-white',
      role: 'Assignee'
    };
  };

  // Filter tasks
  const filteredTasks = tasks
    .filter(task => {
      const matchesSearch = 
        task.taskName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.actionNeeded.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.actionTaken.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.handledBy.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
      const matchesAssignee = assigneeFilter === 'All' || task.handledBy === assigneeFilter;

      return matchesSearch && matchesStatus && matchesAssignee;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime();
      }
      if (sortBy === 'updated') {
        return new Date(b.statusDate).getTime() - new Date(a.statusDate).getTime();
      }
      return 0;
    });

  // Simple date formatter (e.g. June 24, 2026)
  const formatDate = (dateStr: string) => {
    try {
      const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
      return new Date(dateStr).toLocaleDateString('en-US', options);
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-nat-border shadow-xs flex flex-col h-full" id="task-board-root">
      {/* Search & Filter bar */}
      <div className="p-5 border-b border-nat-border space-y-4" id="task-board-controls">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-nat-text flex items-center gap-2 font-serif italic text-nat-primary">
              <Clipboard className="w-5 h-5 text-nat-primary stroke-[2]" />
              Task Workspace
            </h2>
            <p className="text-xs text-nat-text-muted mt-0.5 font-medium">
              Review actions needed, log progression logs, and coordinate execution
            </p>
          </div>
          <button
            onClick={onAddTask}
            className="inline-flex items-center justify-center gap-1.5 px-4.5 py-2 bg-nat-primary hover:bg-nat-primary-hover active:bg-[#3d3d2a] text-white text-xs font-bold uppercase tracking-widest rounded-full transition-all shadow-md hover:shadow-sm active:scale-[0.98]"
            id="add-task-main-btn"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            New Task
          </button>
        </div>

        {/* Dynamic Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
          {/* Search Input */}
          <div className="relative sm:col-span-1.5">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nat-text-muted" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-9 pr-3 py-2 bg-nat-aside border border-nat-border rounded-xl text-xs focus:outline-hidden focus:border-nat-primary focus:bg-white focus:ring-1 focus:ring-nat-primary/20 transition-all text-nat-text placeholder:text-nat-text-muted/60"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-nat-aside border border-nat-border rounded-xl text-xs focus:outline-hidden focus:border-nat-primary focus:bg-white text-nat-text appearance-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="In Review">In Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Assignee Filter */}
          <div>
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-nat-aside border border-nat-border rounded-xl text-xs focus:outline-hidden focus:border-nat-primary focus:bg-white text-nat-text appearance-none cursor-pointer"
            >
              <option value="All">All Assignees</option>
              {teamMembers.map(m => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Sort selection */}
          <div className="flex items-center gap-1.5 bg-nat-aside px-2.5 py-1.5 border border-nat-border rounded-xl">
            <ArrowUpDown className="w-3.5 h-3.5 text-nat-text-muted" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-transparent border-0 p-0 text-xs text-nat-text-muted focus:ring-0 focus:outline-hidden cursor-pointer"
            >
              <option value="newest">Newest Created</option>
              <option value="oldest">Oldest Created</option>
              <option value="updated">Recently Updated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task List container */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[640px]" id="task-cards-container">
        <AnimatePresence initial={false}>
          {filteredTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16 text-center"
              id="empty-tasks-view"
            >
              <div className="p-4 bg-nat-aside rounded-full border border-nat-border mb-4">
                <FileText className="w-8 h-8 text-nat-text-muted/60 stroke-[1.5]" />
              </div>
              <p className="text-sm font-semibold text-nat-text">No matching tasks found</p>
              <p className="text-xs text-nat-text-muted mt-1 max-w-xs">
                Refine your filters, search for different parameters, or click the button below to register a new task.
              </p>
              <button
                onClick={onAddTask}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-nat-aside hover:bg-nat-border-light text-nat-text text-xs font-semibold rounded-lg transition-colors border border-nat-border"
              >
                Create standard task
              </button>
            </motion.div>
          ) : (
            filteredTasks.map((task) => {
              const isExpanded = expandedTaskIds.has(task.id);
              const avatarObj = getAssigneeAvatar(task.handledBy);

              return (
                <motion.div
                  key={task.id}
                  id={`task-card-${task.id}`}
                  layout="position"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`border rounded-2xl overflow-hidden transition-all duration-200 ${
                    isExpanded 
                      ? 'border-nat-accent-warm bg-nat-aside/35 shadow-sm' 
                      : 'border-nat-border hover:border-nat-accent-warm bg-white hover:shadow-xs'
                  }`}
                >
                  {/* Task Card Header */}
                  <div className="p-4.5 flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      {/* Badge and Dates */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold tracking-wide rounded-full border ${getStatusBadgeStyles(task.status)}`}>
                          {task.status}
                        </span>
                        <div className="flex items-center gap-1 text-[11px] text-nat-text-muted font-medium">
                          <Calendar className="w-3 h-3" />
                          <span>Created {formatDate(task.dateCreated)}</span>
                          <span className="text-nat-border">•</span>
                          <span>Updated {formatDate(task.statusDate)}</span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="text-sm font-bold text-nat-text leading-snug hover:text-nat-primary transition-colors cursor-pointer" onClick={() => toggleExpand(task.id)}>
                        {task.taskName}
                      </h3>

                      {/* Handled By Assignee */}
                      <div className="flex items-center gap-2 mt-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${avatarObj.color}`}>
                          {avatarObj.avatar}
                        </div>
                        <div className="text-xs">
                          <span className="font-semibold text-nat-text">{task.handledBy}</span>
                          <span className="text-nat-text-muted mx-1.5">•</span>
                          <span className="text-nat-text-muted">{avatarObj.role}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Controls */}
                    <div className="flex items-center gap-1.5 self-start">
                      {/* Quick Status Cycler */}
                      <div className="relative group">
                        <select
                          value={task.status}
                          onChange={(e) => onUpdateStatus(task.id, e.target.value as TaskStatus)}
                          className="px-2.5 py-1 bg-nat-aside hover:bg-[#EBE8E0] border border-nat-border rounded-lg text-[10px] font-bold text-nat-text focus:outline-hidden cursor-pointer appearance-none pr-5.5 relative"
                          title="Quick update status"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="In Review">In Review</option>
                          <option value="Completed">Completed</option>
                        </select>
                        <ChevronDown className="w-2.5 h-2.5 text-nat-text-muted absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>

                      {/* Edit Button */}
                      <button
                        onClick={() => onEditTask(task)}
                        className="p-1.5 rounded-lg border border-nat-border hover:border-nat-accent-warm text-nat-text-muted hover:text-nat-text hover:bg-nat-aside transition-all"
                        title="Edit task parameters"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete Button */}
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="p-1.5 rounded-lg border border-nat-border hover:border-red-200 text-nat-text-muted hover:text-red-600 hover:bg-red-50/50 transition-all"
                        title="Delete task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Toggle button to expand/collapse details */}
                  <div className="px-4.5 pb-2.5">
                    <button
                      onClick={() => toggleExpand(task.id)}
                      className="w-full flex items-center justify-center gap-1 py-1 bg-nat-aside hover:bg-nat-border-light border border-nat-border rounded-lg text-[10px] font-bold text-nat-text-muted hover:text-nat-text transition-colors"
                    >
                      {isExpanded ? (
                        <>
                          Hide detailed notes & action progress
                          <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          View detailed notes & action progress
                          <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>

                  {/* Expandable Panel for Notes, Action Needed, Action Taken */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-nat-border bg-nat-aside/50"
                      >
                        <div className="p-4.5 space-y-4">
                          {/* Notes */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-nat-text-muted uppercase tracking-wider block">
                              Detailed Notes
                            </span>
                            <p className="text-xs text-nat-text leading-relaxed bg-white p-3 rounded-xl border border-nat-border shadow-xs">
                              {task.notes || <span className="italic text-nat-text-muted">No descriptive notes logged.</span>}
                            </p>
                          </div>

                          {/* Action Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {/* Action Needed */}
                            <div className="p-3 bg-[#FBF9F4] border border-nat-accent-gold/40 rounded-xl space-y-1">
                              <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#8C6D3B] uppercase tracking-wider">
                                <AlertTriangle className="w-3 h-3 text-nat-accent-gold" />
                                Action Needed
                              </span>
                              <p className="text-xs text-[#5C4728] leading-relaxed pl-4.5">
                                {task.actionNeeded || <span className="italic text-nat-text-muted font-normal">None declared at this time.</span>}
                              </p>
                            </div>

                            {/* Action Taken */}
                            <div className="p-3 bg-[#F7F9F5] border border-nat-accent-green/40 rounded-xl space-y-1">
                              <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#44523A] uppercase tracking-wider">
                                <CheckCircle className="w-3 h-3 text-nat-accent-green" />
                                Action Taken
                              </span>
                              <p className="text-xs text-[#2A3B21] leading-relaxed pl-4.5">
                                {task.actionTaken || <span className="italic text-nat-text-muted font-normal">No actions logged yet. Keep updating this field as progress is made!</span>}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
