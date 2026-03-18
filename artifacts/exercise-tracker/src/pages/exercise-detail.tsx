import { useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { LogWorkoutDialog } from "@/components/log-workout-dialog";
import { StatChart } from "@/components/stat-chart";
import { 
  useGetExercise, 
  useGetDailyStats, 
  useListLogs, 
  useDeleteLog, 
  useDeleteExercise,
  getGetDailyStatsQueryKey,
  getListLogsQueryKey,
  getListExercisesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { formatDuration } from "@/lib/utils";
import { 
  ChevronLeft, 
  Plus, 
  Trash2, 
  Calendar, 
  Activity, 
  Clock, 
  MoreVertical,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function ExerciseDetail() {
  const [, params] = useRoute("/exercises/:id");
  const [, setLocation] = useLocation();
  const id = parseInt(params?.id || "0");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [isLogOpen, setIsLogOpen] = useState(false);

  const { data: exercise, isLoading: isLoadingEx } = useGetExercise(id);
  const { data: stats, isLoading: isLoadingStats } = useGetDailyStats(id);
  const { data: logs, isLoading: isLoadingLogs } = useListLogs(id);

  const deleteLogMutation = useDeleteLog();
  const deleteExerciseMutation = useDeleteExercise();

  const handleDeleteLog = (logId: number) => {
    if (confirm("Delete this log entry?")) {
      deleteLogMutation.mutate({ logId }, {
        onSuccess: () => {
          toast({ title: "Entry deleted" });
          queryClient.invalidateQueries({ queryKey: getListLogsQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getGetDailyStatsQueryKey(id) });
        }
      });
    }
  };

  const handleDeleteExercise = () => {
    if (confirm("Are you absolutely sure you want to delete this exercise and ALL its logs? This cannot be undone.")) {
      deleteExerciseMutation.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Exercise deleted" });
          queryClient.invalidateQueries({ queryKey: getListExercisesQueryKey() });
          setLocation("/");
        }
      });
    }
  };

  if (isLoadingEx) {
    return (
      <Layout>
        <div className="space-y-8">
          <Skeleton className="h-12 w-64 rounded-xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </Layout>
    );
  }

  if (!exercise) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">Exercise not found</h2>
          <Button asChild className="mt-4" variant="outline">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <Button asChild variant="ghost" className="-ml-4 text-muted-foreground hover:text-foreground">
          <Link href="/">
            <ChevronLeft className="w-5 h-5 mr-1" />
            Back
          </Link>
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <MoreVertical className="w-5 h-5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 rounded-xl">
            <DropdownMenuItem 
              onClick={handleDeleteExercise}
              className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Delete Exercise
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
        <div>
          <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-secondary/50 text-secondary-foreground text-[10px] uppercase tracking-wider font-bold mb-3 border border-border/50">
            {exercise.metricType.replace('_', ' ')}
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground tracking-tight">
            {exercise.name}
          </h1>
          {exercise.description && (
            <p className="text-muted-foreground mt-3 text-lg max-w-2xl leading-relaxed">
              {exercise.description}
            </p>
          )}
        </div>
        <Button 
          onClick={() => setIsLogOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 rounded-xl px-8 py-6 font-semibold text-lg w-full md:w-auto"
        >
          <Plus className="w-5 h-5 mr-2" />
          Log Workout
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* CHART SECTION */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
            <h3 className="text-xl font-display font-bold text-foreground mb-6">Activity Trend</h3>
            {isLoadingStats ? (
              <Skeleton className="w-full h-72 rounded-xl" />
            ) : (
              <StatChart data={stats || []} metricType={exercise.metricType} unit={exercise.unit} />
            )}
          </div>
        </div>

        {/* LOGS SECTION */}
        <div className="space-y-6">
          <div className="bg-card border border-border/50 rounded-2xl p-0 shadow-sm overflow-hidden flex flex-col h-[500px]">
            <div className="p-6 border-b border-border/50 bg-background/50 flex justify-between items-center">
              <h3 className="text-xl font-display font-bold text-foreground">Recent Logs</h3>
              <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-1 rounded-full">
                {logs?.length || 0} total
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {isLoadingLogs ? (
                <div className="p-4 space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
                </div>
              ) : !logs || logs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-6 text-center">
                  <div className="bg-secondary w-12 h-12 rounded-full flex items-center justify-center mb-3">
                    <Activity className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground font-medium">No workouts logged yet.</p>
                </div>
              ) : (
                logs.map(log => (
                  <div key={log.id} className="group relative bg-background hover:bg-secondary/40 border border-transparent hover:border-border/60 p-4 rounded-xl transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                        <Calendar className="w-3.5 h-3.5" />
                        {format(parseISO(log.loggedAt), "MMM d, yyyy 'at' h:mm a")}
                      </div>
                      <button 
                        onClick={() => handleDeleteLog(log.id)}
                        className="text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive transition-all p-1"
                        title="Delete log"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="flex flex-wrap gap-3 mt-3">
                      {(exercise.metricType === 'count' || exercise.metricType === 'interval_duration') && log.count != null && (
                        <div className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-lg text-sm font-bold flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5" />
                          {log.count} {exercise.metricType === 'interval_duration' ? 'sets' : (exercise.unit || 'reps')}
                        </div>
                      )}
                      
                      {(exercise.metricType === 'duration' || exercise.metricType === 'interval_duration') && log.durationSeconds != null && (
                        <div className="bg-orange-500/10 text-orange-600 border border-orange-500/20 px-3 py-1 rounded-lg text-sm font-bold flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDuration(log.durationSeconds)} {exercise.metricType === 'interval_duration' ? '/ set' : ''}
                        </div>
                      )}
                    </div>
                    
                    {log.note && (
                      <p className="text-sm text-foreground/80 mt-3 pl-3 border-l-2 border-primary/30 italic">
                        "{log.note}"
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <LogWorkoutDialog 
        exercise={exercise} 
        open={isLogOpen} 
        onOpenChange={setIsLogOpen} 
      />
    </Layout>
  );
}
