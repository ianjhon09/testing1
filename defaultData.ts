/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TeamMember, Task, ChatMessage } from '../types';

export const DEFAULT_MEMBERS: TeamMember[] = [
  {
    id: 'mem_1',
    name: 'Alex Rivera',
    role: 'Product Manager',
    avatar: 'AR',
    color: 'bg-blue-600 text-white'
  },
  {
    id: 'mem_2',
    name: 'Sophia Chen',
    role: 'Lead Developer',
    avatar: 'SC',
    color: 'bg-amber-600 text-white'
  },
  {
    id: 'mem_3',
    name: 'Marcus Vance',
    role: 'QA Engineer',
    avatar: 'MV',
    color: 'bg-purple-600 text-white'
  },
  {
    id: 'mem_4',
    name: 'Elena Rostova',
    role: 'Support Specialist',
    avatar: 'ER',
    color: 'bg-emerald-600 text-white'
  }
];

export const DEFAULT_TASKS: Task[] = [
  {
    id: 'task_1',
    taskName: 'Database Query Optimization',
    handledBy: 'Sophia Chen',
    dateCreated: '2026-06-24',
    status: 'In Progress',
    statusDate: '2026-06-25',
    notes: 'Optimize indexes on user transactions and activity logs databases to resolve latency issues reported during high-traffic intervals.',
    actionNeeded: 'Run explain plans on the slow transaction queries, add composite index on user_id + status, and verify performance improvements.',
    actionTaken: 'Created composite index on user_id + status. Average query latency decreased from 480ms to 42ms.'
  },
  {
    id: 'task_2',
    taskName: 'UI Responsiveness Pass & Mobile Layouts',
    handledBy: 'Alex Rivera',
    dateCreated: '2026-06-25',
    status: 'Pending',
    statusDate: '2026-06-25',
    notes: 'Audit workspace dashboards and ensure comfortable navigation, correct column stacking, and tap targets on screens below 768px.',
    actionNeeded: 'Verify layout flow on smaller viewport sizes, adjust absolute padding parameters, and configure collapsing navigation menus.',
    actionTaken: 'N/A - Reviewing design proposals'
  },
  {
    id: 'task_3',
    taskName: 'Update Authentication Security Protocol',
    handledBy: 'Marcus Vance',
    dateCreated: '2026-06-23',
    status: 'In Review',
    statusDate: '2026-06-26',
    notes: 'Enforce dynamic strength checking on password inputs and secure verification for password reset tokens.',
    actionNeeded: 'Implement zxcvbn password rating bar on signup, audit token expiration constraints, and test standard input sanitization.',
    actionTaken: 'Implemented visual strength estimator on client-side and reduced JWT expiry duration to 15 minutes. Completed regression testing without findings.'
  },
  {
    id: 'task_4',
    taskName: 'Customer Support Feedback Integration',
    handledBy: 'Elena Rostova',
    dateCreated: '2026-06-22',
    status: 'Completed',
    statusDate: '2026-06-26',
    notes: 'Collate high-priority feature requests from Intercom and sync directly with development roadmap priorities.',
    actionNeeded: 'Download past month feedback logs, filter by core feature mentions, and rank occurrences in a shareable metrics document.',
    actionTaken: 'Analyzed 120 client requests. Prepared Google Sheets compilation mapping top requests (Bulk CSV export and Dark Theme options) and shared with Alex.'
  }
];

export const DEFAULT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg_1',
    senderName: 'Alex Rivera',
    senderRole: 'Product Manager',
    senderAvatar: 'AR',
    senderColor: 'bg-blue-600 text-white',
    content: "Hi team! We've got a busy sprint. Let's make sure we log all updates in the task management board directly. Sophia, how are things looking with the database query latency?",
    timestamp: '2026-06-26T09:15:00Z'
  },
  {
    id: 'msg_2',
    senderName: 'Sophia Chen',
    senderRole: 'Lead Developer',
    senderAvatar: 'SC',
    senderColor: 'bg-amber-600 text-white',
    content: "Hi Alex! I made significant progress on that. Just updated the 'Database Query Optimization' task with action taken—the composite index solved the major bottlenecks.",
    timestamp: '2026-06-26T09:18:00Z',
    linkedTaskId: 'task_1'
  },
  {
    id: 'msg_3',
    senderName: 'Marcus Vance',
    senderRole: 'QA Engineer',
    senderAvatar: 'MV',
    senderColor: 'bg-purple-600 text-white',
    content: 'Awesome job Sophia. I am currently reviewing the Authentication Security updates. Form validation feels solid. I will mark it as Completed once the security scan reports are finalized.',
    timestamp: '2026-06-26T09:22:00Z',
    linkedTaskId: 'task_3'
  },
  {
    id: 'msg_4',
    senderName: 'Elena Rostova',
    senderRole: 'Support Specialist',
    senderAvatar: 'ER',
    senderColor: 'bg-emerald-600 text-white',
    content: "I have finished exporting and parsing the Intercom feedback logs. It is amazing how many clients are requesting a Dark Theme! I've marked the integration task as Completed.",
    timestamp: '2026-06-26T09:25:00Z',
    linkedTaskId: 'task_4'
  }
];
