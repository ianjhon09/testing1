/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TaskStatus = 'Pending' | 'In Progress' | 'In Review' | 'Completed';

export interface Task {
  id: string;
  taskName: string; // "task"
  handledBy: string; // "handled by"
  dateCreated: string; // "task date created"
  status: TaskStatus; // "task status"
  statusDate: string; // "status date"
  notes: string; // "notes"
  actionNeeded: string; // "action needed"
  actionTaken: string; // "action taken"
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: string;
  senderAvatar: string;
  senderColor: string;
  content: string;
  timestamp: string;
  linkedTaskId?: string; // Optional reference to a task
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  color: string;
}
