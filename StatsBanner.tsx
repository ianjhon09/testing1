/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task } from '../types';
import { 
  ClipboardList, 
  Clock, 
  PlayCircle, 
  AlertCircle, 
  CheckCircle2 
} from 'lucide-react';

interface StatsBannerProps {
  tasks: Task[];
}

export default function StatsBanner({ tasks }: StatsBannerProps) {
  const total = tasks.length;
  const pending = tasks.filter(t => t.status === 'Pending').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const inReview = tasks.filter(t => t.status === 'In Review').length;
  const completed = tasks.filter(t => t.status === 'Completed').length;

  const stats = [
    {
      id: 'stat-total',
      label: 'All Tasks',
      value: total,
      color: 'text-nat-text bg-nat-aside border-nat-border',
      icon: ClipboardList,
    },
    {
      id: 'stat-pending',
      label: 'Pending',
      value: pending,
      color: 'text-nat-text-muted bg-[#EBE8E0]/40 border-nat-border',
      icon: Clock,
    },
    {
      id: 'stat-progress',
      label: 'In Progress',
      value: inProgress,
      color: 'text-[#8C6D3B] bg-nat-aside border-nat-accent-gold/40',
      icon: PlayCircle,
    },
    {
      id: 'stat-review',
      label: 'In Review',
      value: inReview,
      color: 'text-nat-text bg-[#EBE8E0]/40 border-nat-border',
      icon: AlertCircle,
    },
    {
      id: 'stat-completed',
      label: 'Completed',
      value: completed,
      color: 'text-[#44523A] bg-nat-aside border-nat-accent-green/40',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6" id="stats-banner-container">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.id}
            id={stat.id}
            className={`flex items-center gap-3 p-3.5 rounded-xl border ${stat.color} transition-all duration-200 shadow-sm`}
          >
            <div className="p-2 rounded-lg bg-white border border-nat-border shadow-xs">
              <Icon className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-nat-text-muted uppercase tracking-wider">
                {stat.label}
              </div>
              <div className="text-xl font-bold tracking-tight mt-0.5 font-serif text-nat-text">
                {stat.value}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
