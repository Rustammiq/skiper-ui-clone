"use client";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useTheme } from '../../../contexts/ThemeContext';
import { FileText, TrendingUp } from 'lucide-react';

const data = [
  { name: 'Geaccepteerd', value: 3, color: '#10b981' },
  { name: 'Verzonden', value: 2, color: '#3b82f6' },
  { name: 'Concept', value: 1, color: '#f59e0b' },
  { name: 'Afgewezen', value: 1, color: '#ef4444' },
  { name: 'Vervallen', value: 1, color: '#6b7280' }
];

export default function OfferStatusChart() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className={`p-3 rounded-lg shadow-lg border ${
          isDark 
            ? 'bg-card border-border text-foreground' 
            : 'bg-white border-border text-muted-foreground'
        }`}>
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: data.payload.color }}
            ></div>
            <span className="font-semibold">{data.name}</span>
          </div>
          <p className="text-sm mt-1">
            Aantal: {data.value} ({((data.value / 8) * 100).toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }: any) => {
    return (
      <div className="flex flex-wrap gap-4 justify-center mt-4">
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry.color }}
            ></div>
            <span className={`text-sm ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    );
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
            isDark ? 'bg-chart-2/20' : 'bg-chart-2'
          }`}>
            <FileText className={`w-5 h-5 ${isDark ? 'text-chart-2' : 'text-chart-2'}`} />
          </div>
          <div>
            <h3 className={`text-lg font-semibold ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
              Offerte Status
            </h3>
            <p className={`text-sm ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
              Verdeling van offerte statussen
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className={`w-4 h-4 ${isDark ? 'text-chart-2' : 'text-chart-2'}`} />
          <span className={`text-2xl font-bold ${isDark ? 'text-chart-2' : 'text-chart-2'}`}>
            37.5%
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Chart Footer */}
      <div className={`mt-4 pt-4 border-t ${
        isDark ? 'border-border' : 'border-border'
      }`}>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
              <span className={isDark ? 'text-muted-foreground' : 'text-muted-foreground'}>Geaccepteerd</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-primary rounded-full"></div>
              <span className={isDark ? 'text-muted-foreground' : 'text-muted-foreground'}>Verzonden</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className={isDark ? 'text-muted-foreground' : 'text-muted-foreground'}>Concept</span>
            </div>
          </div>
          <span className={`text-xs ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
            Acceptatie ratio: 37.5%
          </span>
        </div>
      </div>
    </div>
  );
}

