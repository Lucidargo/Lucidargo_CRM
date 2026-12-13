import { AlertCircle } from 'lucide-react';
import Button from './Button';
export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center text-center py-12 px-6">
      <AlertCircle className="h-8 w-8 text-rose-500 mb-3" />
      <p className="text-sm text-slate-600 max-w-sm">{message}</p>
      {onRetry && <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
