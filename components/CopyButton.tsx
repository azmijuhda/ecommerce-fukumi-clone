'use client';

import { Copy } from 'lucide-react';
import toast from 'react-hot-toast';

interface CopyButtonProps {
  text: string;
  textMessage: string;
  className?: string;
}

export default function CopyButton({ text, textMessage, className = "" }: CopyButtonProps) {
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    toast.success(`${textMessage} berhasil disalin!`);
  };

  return (
    <button 
      onClick={handleCopy}
      className={`p-2 hover:bg-green-100 rounded-lg text-green-600 transition-colors ${className}`}
      title="Salin"
    >
      <Copy size={18} />
    </button>
  );
}