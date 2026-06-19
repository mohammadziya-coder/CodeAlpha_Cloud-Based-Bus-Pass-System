// ============================================
// Loading Spinner Component
// ============================================

const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16'
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4">
      <div className={`${sizes[size]} border-3 border-dark-400 border-t-accent-blue rounded-full animate-spin`} />
      {text && <p className="text-dark-100 text-sm animate-pulse-soft">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
