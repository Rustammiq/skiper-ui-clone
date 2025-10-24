"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { useTheme } from '../../../contexts/ThemeContext';
import { Calendar, TrendingUp } from 'lucide-react';

const data = [
  { week: 'Week 1', offers: 2, accepted: 1, revenue: 2950 },
  { week: 'Week 2', offers: 3, accepted: 2, revenue: 450 },
  { week: 'Week 3', offers: 1, accepted: 0, revenue: 0 },
  { week: 'Week 4', offers: 2, accepted: 0, revenue: 0 },
  { week: 'Week 5', offers: 0, accepted: 0, revenue: 0 },
  { week: 'Week 6', offers: 0, accepted: 0, revenue: 0 },
  { week: 'Week 7', offers: 0, accepted: 0, revenue: 0 },
  { week: 'Week 8', offers: 0, accepted: 0, revenue: 0 }
];

export default function OfferTimelineChart() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-3 rounded-lg shadow-lg border ${
          isDark 
            ? 'bg-card border-border text-foreground' 
            : 'bg-white border-border text-muted-foreground'
        }`}>
          <p className="font-semibold mb-2">{label}</p>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-primary rounded-full"></div>
              <span className="text-sm">Offertes: {payload[0].value}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
              <span className="text-sm">Geaccepteerd: {payload[1].value}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span className="text-sm">Revenue: {formatCurrency(payload[2].value)}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const getTotalRevenue = () => {
    return data.reduce((sum, item) => sum + item.revenue, 0);
  };

  return (
    <div className={`chart-container rounded-xl p-6 border transition-all duration-300 hover:shadow-lg ${
      isDark 
        ? 'bg-card/50 border-border/30 hover:border-border/50' 
        : 'bg-white border-border hover:border-border'
    }`}>
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${
            isDark ? 'bg-primary/20' : 'bg-primary'
          }`}>
            <Calendar className={`w-5 h-5 ${isDark ? 'text-primary' : 'text-primary'}`} />
          </div>
          <div>
            <h3 className={`text-lg font-semibold ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
              Offerte Timeline
            </h3>
            <p className={`text-sm ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
              Offertes en acceptaties over tijd
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className={`w-4 h-4 ${isDark ? 'text-primary' : 'text-primary'}`} />
          <span className={`text-2xl font-bold ${isDark ? 'text-primary' : 'text-primary'}`}>
            {formatCurrency(getTotalRevenue())}
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="offersGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="acceptedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={isDark ? '#374151' : '#e5e7eb'} 
            />
            <XAxis 
              dataKey="week" 
              stroke={isDark ? '#9ca3af' : '#6b7280'}
              fontSize={12}
            />
            <YAxis 
              stroke={isDark ? '#9ca3af' : '#6b7280'}
              fontSize={12}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="offers"
              stackId="1"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#offersGradient)"
            />
            <Area
              type="monotone"
              dataKey="accepted"
              stackId="2"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#acceptedGradient)"
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#8b5cf6"
              strokeWidth={3}
              dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#8b5cf6', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Chart Footer */}
      <div className={`mt-4 pt-4 border-t ${
        isDark ? 'border-border' : 'border-border'
      }`}>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-primary rounded-full"></div>
              <span className={isDark ? 'text-muted-foreground' : 'text-muted-foreground'}>Offertes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
              <span className={isDark ? 'text-muted-foreground' : 'text-muted-foreground'}>Geaccepteerd</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span className={isDark ? 'text-muted-foreground' : 'text-muted-foreground'}>Revenue</span>
            </div>
          </div>
          <span className={`text-xs ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
            Totale revenue: {formatCurrency(getTotalRevenue())}
          </span>
        </div>
      </div>
    </div>
  );
}

