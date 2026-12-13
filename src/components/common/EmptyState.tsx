import React from 'react';
import { Inbox } from 'lucide-react';

export interface EmptyStateProps {
  icon?: any;
  title: string;
  text?: string;
  action?: React.ReactNode;
  className?: string;
}

export default function EmptyState({ icon: Icon = Inbox, title, text, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="h-12 w-12 rounded-full bg-brand-50 text-brand grid place-items-center mb-4"><Icon className="h-6 w-6" /></div>
      <h3 className="font-semibold text-navy">{title}</h3>
      {text && <p className="text-sm text-slate-500 mt-1 max-w-sm">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
