import { useMemo } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { DailyStat, MetricType } from "@workspace/api-client-react";
import { format, parseISO } from "date-fns";

interface StatChartProps {
  data: DailyStat[];
  metricType: MetricType;
  unit?: string | null;
}

export function StatChart({ data, metricType, unit }: StatChartProps) {
  const chartData = useMemo(() => {
    // Process data to map it nicely for Recharts
    return data.map(stat => ({
      ...stat,
      displayDate: format(parseISO(stat.date), "MMM d"),
      // Convert seconds to minutes for better chart scale if needed, or keep seconds
      durationMins: stat.totalDurationSeconds ? Number((stat.totalDurationSeconds / 60).toFixed(1)) : 0
    })).reverse(); // Assuming API might return descending, Recharts draws left to right so chronological is better. Let's sort chronological.
  }, [data]);

  const chronologicalData = useMemo(() => {
    return [...chartData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [chartData]);

  if (!chronologicalData.length) {
    return (
      <div className="w-full h-64 flex flex-col items-center justify-center bg-secondary/20 rounded-2xl border border-dashed border-border/50">
        <p className="text-muted-foreground font-medium">No log data yet.</p>
        <p className="text-xs text-muted-foreground/70 mt-1">Log a workout to see your progress chart.</p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card/95 backdrop-blur-md border border-border/50 p-4 rounded-xl shadow-xl">
          <p className="font-semibold text-foreground mb-2 pb-2 border-b border-border/50">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-muted-foreground capitalize">{entry.name}:</span>
              <span className="font-bold text-foreground">
                {entry.value} {entry.name.includes('Duration') ? 'mins' : (unit || '')}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chronologicalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
          <XAxis 
            dataKey="displayDate" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false}
            tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            dx={-10}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--secondary))', opacity: 0.4 }} />
          <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
          
          {(metricType === 'count' || metricType === 'interval_duration') && (
            <Bar 
              name="Volume / Reps" 
              dataKey="totalCount" 
              fill="hsl(var(--primary))" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={40}
            />
          )}
          
          {(metricType === 'duration' || metricType === 'interval_duration') && (
            <Bar 
              name="Duration" 
              dataKey="durationMins" 
              fill="hsl(var(--primary) / 0.5)" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={40}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
