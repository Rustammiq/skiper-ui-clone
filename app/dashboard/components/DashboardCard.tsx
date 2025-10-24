import React from 'react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  change?: string;
  growth?: string;
  description?: string;
  progress?: number;
  delay?: number;
  trend?: 'up' | 'down';
}

export default function DashboardCard({ 
  title, 
  value, 
  icon, 
  change, 
  growth, 
  description, 
  progress, 
  delay = 0,
  trend = 'up'
}: DashboardCardProps) {
  const trendColor = trend === 'up' ? 'text-chart-2' : 'text-red-400';
  const trendIcon = trend === 'up' ? '↗' : '↘';
  
  return (
    <div 
      className="bg-card/30 backdrop-blur-xl rounded-2xl p-6 border border-border/40 shadow-xl hover:shadow-2xl hover:shadow-orange-500/20 transition-all duration-300 group relative overflow-hidden"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute inset-0 bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-foreground/80">
            {title}
          </h3>
          {icon && (
            <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              {icon}
            </div>
          )}
        </div>
        
        <p className="text-3xl font-bold text-foreground mb-2 group-hover:scale-105 transition-transform duration-300">
          {value}
        </p>
        
        {description && (
          <p className="text-sm text-foreground/60 mb-2">
            {description}
          </p>
        )}
        
        {(change || growth) && (
          <p className={`text-sm ${trendColor} flex items-center gap-1`}>
            <span className="w-2 h-2 bg-current rounded-full animate-pulse"></span>
            {trendIcon} {change || growth}
          </p>
        )}
        
        {progress !== undefined && (
          <div className="mt-4">
            <div className="w-full bg-white/20 rounded-full h-2">
              <div 
                className="bg-orange-500 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}