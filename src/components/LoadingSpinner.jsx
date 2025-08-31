import React from 'react';

const LoadingSpinner = ({ 
  size = 'md', 
  message = '', 
  overlay = false,
  color = 'primary' 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
    xl: 'w-16 h-16 border-4'
  };

  const colorClasses = {
    primary: 'border-gray-200 border-t-primary',
    white: 'border-gray-400 border-t-white',
    success: 'border-gray-200 border-t-success',
    warning: 'border-gray-200 border-t-warning',
    danger: 'border-gray-200 border-t-danger'
  };

  const spinnerClasses = `
    loading-spinner
    ${sizeClasses[size]}
    ${colorClasses[color]}
    inline-block
    rounded-full
    animate-spin
  `.trim();

  const content = (
    <div className={`loading-container ${overlay ? 'overlay' : ''}`}>
      <div className={spinnerClasses}></div>
      {message && (
        <p className={`text-sm text-gray-600 ${size === 'sm' ? 'text-xs' : ''}`}>
          {message}
        </p>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-80 flex items-center justify-center z-50">
        {content}
      </div>
    );
  }

  return content;
};

// Inline Loading Spinner (for buttons)
export const InlineSpinner = ({ size = 'sm', className = '' }) => {
  const sizeMap = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5'
  };

  return (
    <div 
      className={`
        ${sizeMap[size]} 
        border-2 border-white border-t-transparent 
        rounded-full animate-spin inline-block
        ${className}
      `}
    />
  );
};

// Page Loading Spinner
export const PageLoader = ({ message = 'Loading...' }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <LoadingSpinner 
        size="lg" 
        message={message}
        color="primary"
      />
    </div>
  );
};

// Content Loading Skeleton
export const LoadingSkeleton = ({ 
  lines = 3, 
  height = '20px',
  className = '' 
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          className="bg-gray-200 rounded animate-pulse"
          style={{ 
            height,
            width: index === lines - 1 ? '70%' : '100%' 
          }}
        />
      ))}
    </div>
  );
};

// Card Loading Skeleton
export const CardSkeleton = ({ count = 1 }) => {
  return (
    <div className="space-y-6">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="card">
          <div className="card-body">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2" />
              </div>
            </div>
            <LoadingSkeleton lines={2} className="mb-4" />
            <div className="flex space-x-2">
              <div className="h-8 bg-gray-200 rounded animate-pulse w-20" />
              <div className="h-8 bg-gray-200 rounded animate-pulse w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSpinner;