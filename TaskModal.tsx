/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Task, TeamMember, TaskStatus } from '../types';
import { X, Calendar, User, FileText, CheckCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id'> & { id?: string }) => void;
  teamMembers: TeamMember[];
  editingTask?: Task | null;
}

export default function TaskModal({ 
  isOpen, 
  onClose, 
  onSave, 
  teamMembers, 
  editingTask 
}: TaskModalProps) {
  const [taskName, setTaskName] = useState('');
  const [handledBy, setHandledBy] = useState('');
  const [dateCreated, setDateCreated] = useState('');
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [statusDate, setStatusDate] = useState('');
  const [notes, setNotes] = useState('');
  const [actionNeeded, setActionNeeded] = useState('');
  const [actionTaken, setActionTaken] = useState('');

  // Set fields when modal opens/changes or is in edit mode
  useEffect(() => {
    if (editingTask) {
      setTaskName(editingTask.taskName);
      setHandledBy(editingTask.handledBy);
      setDateCreated(editingTask.dateCreated);
      setStatus(editingTask.status);
      setStatusDate(editingTask.statusDate);
      setNotes(editingTask.notes);
      setActionNeeded(editingTask.actionNeeded);
      setActionTaken(editingTask.actionTaken);
    } else {
      // Defaults for a new task
      const todayStr = new Date().toISOString().split('T')[0];
      setTaskName('');
      setHandledBy(teamMembers[0]?.name || '');
      setDateCreated(todayStr);
      setStatus('Pending');
      setStatusDate(todayStr);
      setNotes('');
      setActionNeeded('');
      setActionTaken('');
    }
  }, [editingTask, isOpen, teamMembers]);

  // Handle status change - update status date automatically
  const handleStatusChange = (newStatus: TaskStatus) => {
    setStatus(newStatus);
    const todayStr = new Date().toISOString().split('T')[0];
    setStatusDate(todayStr);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) return;

    onSave({
      id: editingTask?.id,
      taskName,
      handledBy,
      dateCreated,
      status,
      statusDate,
      notes,
      actionNeeded,
      actionTaken
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" id="task-modal-overlay">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-nat-text/40 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-nat-border overflow-hidden flex flex-col max-h-[90vh]"
            id="task-modal-content"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-nat-border bg-nat-aside">
              <div>
                <h3 className="text-lg font-bold text-nat-primary font-serif italic">
                  {editingTask ? 'Edit Workspace Task' : 'Create New Workspace Task'}
                </h3>
                <p className="text-xs text-nat-text-muted mt-0.5 font-medium">
                  {editingTask ? 'Modify the details and record action progression' : 'Define initial parameters and assign accountability'}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-nat-text-muted hover:text-nat-text hover:bg-nat-border-light transition-colors cursor-pointer"
                id="close-modal-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Task Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-nat-text-muted uppercase tracking-widest block">
                  Task Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-nat-text-muted" />
                  <input
                    type="text"
                    required
                    value={taskName}
                    onChange={(e) => setTaskName(e.target.value)}
                    placeholder="e.g. Optimize image compression modules"
                    className="w-full pl-10 pr-4 py-2.5 bg-nat-aside/30 border border-nat-border rounded-xl text-sm focus:outline-hidden focus:border-nat-primary focus:bg-white focus:ring-1 focus:ring-nat-primary/20 transition-all placeholder:text-nat-text-muted/60 text-nat-text"
                  />
                </div>
              </div>

              {/* Grid: Handled By & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Handled By */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-nat-text-muted uppercase tracking-widest block">
                    Handled By (Assignee)
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-nat-text-muted" />
                    <select
                      value={handledBy}
                      onChange={(e) => setHandledBy(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-nat-aside/30 border border-nat-border rounded-xl text-sm focus:outline-hidden focus:border-nat-primary focus:bg-white focus:ring-1 focus:ring-nat-primary/20 transition-all text-nat-text appearance-none cursor-pointer"
                    >
                      {teamMembers.map((member) => (
                        <option key={member.id} value={member.name}>
                          {member.name} ({member.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Task Status */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-nat-text-muted uppercase tracking-widest block">
                    Task Status
                  </label>
                  <div className="relative">
                    <CheckCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-nat-text-muted" />
                    <select
                      value={status}
                      onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                      className="w-full pl-10 pr-4 py-2.5 bg-nat-aside/30 border border-nat-border rounded-xl text-sm focus:outline-hidden focus:border-nat-primary focus:bg-white focus:ring-1 focus:ring-nat-primary/20 transition-all text-nat-text appearance-none cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="In Review">In Review</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Grid: Date Created & Status Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Date Created */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-nat-text-muted uppercase tracking-widest block">
                    Task Date Created
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-nat-text-muted" />
                    <input
                      type="date"
                      required
                      value={dateCreated}
                      onChange={(e) => setDateCreated(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-nat-aside/30 border border-nat-border rounded-xl text-sm focus:outline-hidden focus:border-nat-primary focus:bg-white focus:ring-1 focus:ring-nat-primary/20 transition-all text-nat-text cursor-pointer"
                    />
                  </div>
                </div>

                {/* Status Date */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-nat-text-muted uppercase tracking-widest block">
                    Status Update Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-nat-text-muted" />
                    <input
                      type="date"
                      required
                      value={statusDate}
                      onChange={(e) => setStatusDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-nat-aside/30 border border-nat-border rounded-xl text-sm focus:outline-hidden focus:border-nat-primary focus:bg-white focus:ring-1 focus:ring-nat-primary/20 transition-all text-nat-text cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-nat-text-muted uppercase tracking-widest block">
                  Notes / Detailed Description
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe the context, target outcome, and background information..."
                  rows={3}
                  className="w-full px-4 py-2.5 bg-nat-aside/30 border border-nat-border rounded-xl text-sm focus:outline-hidden focus:border-nat-primary focus:bg-white focus:ring-1 focus:ring-nat-primary/20 transition-all placeholder:text-nat-text-muted/60 text-nat-text resize-none"
                />
              </div>

              {/* Flex Section: Action Needed & Action Taken */}
              <div className="space-y-4 pt-1 border-t border-nat-border">
                {/* Action Needed */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-bold text-nat-text-muted uppercase tracking-widest block">
                      Action Needed
                    </label>
                    <span className="inline-flex items-center text-[10px] text-[#8C6D3B] bg-[#F1EFE9] px-1.5 py-0.5 rounded-sm border border-nat-accent-gold/30 font-medium">
                      Immediate steps
                    </span>
                  </div>
                  <textarea
                    value={actionNeeded}
                    onChange={(e) => setActionNeeded(e.target.value)}
                    placeholder="What specific actions are required next to progress this task?"
                    rows={2.5}
                    className="w-full px-4 py-2.5 bg-nat-aside/30 border border-nat-border rounded-xl text-sm focus:outline-hidden focus:border-nat-primary focus:bg-white focus:ring-1 focus:ring-nat-primary/20 transition-all placeholder:text-nat-text-muted/60 text-nat-text resize-none"
                  />
                </div>

                {/* Action Taken */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-bold text-nat-text-muted uppercase tracking-widest block">
                      Action Taken
                    </label>
                    <span className="inline-flex items-center text-[10px] text-[#44523A] bg-[#EBE8E0] px-1.5 py-0.5 rounded-sm border border-nat-accent-green/30 font-medium">
                      Progression log
                    </span>
                  </div>
                  <textarea
                    value={actionTaken}
                    onChange={(e) => setActionTaken(e.target.value)}
                    placeholder="Describe actions completed, results observed, or final solutions deployed..."
                    rows={2.5}
                    className="w-full px-4 py-2.5 bg-nat-aside/30 border border-nat-border rounded-xl text-sm focus:outline-hidden focus:border-nat-primary focus:bg-white focus:ring-1 focus:ring-nat-primary/20 transition-all placeholder:text-nat-text-muted/60 text-nat-text resize-none"
                  />
                </div>
              </div>

              {/* Bottom Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-nat-border">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-nat-border rounded-xl text-sm font-medium text-nat-text-muted hover:bg-nat-aside transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-nat-primary hover:bg-nat-primary-hover text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-md active:scale-[0.98] cursor-pointer"
                >
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
