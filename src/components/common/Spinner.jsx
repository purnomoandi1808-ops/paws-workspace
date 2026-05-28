import { Loader2 } from 'lucide-react';

function Spinner({ size = 'md', className = '' }) {
  const sizeMap = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };

  return (
    <Loader2 className={`${sizeMap[size]} animate-spin text-accent ${className}`} />
  );
}

export default Spinner;
