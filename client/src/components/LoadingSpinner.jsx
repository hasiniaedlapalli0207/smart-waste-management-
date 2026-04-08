const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen bg-dark-900">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      <p className="text-dark-400 text-sm font-medium">Loading...</p>
    </div>
  </div>
);

export default LoadingSpinner;
