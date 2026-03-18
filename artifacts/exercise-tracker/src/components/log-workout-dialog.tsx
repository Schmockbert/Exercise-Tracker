import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  useCreateLog, 
  getListLogsQueryKey, 
  getGetDailyStatsQueryKey 
} from "@workspace/api-client-react";
import { Exercise, CreateLogRequest } from "@workspace/api-client-react";
import { Loader2, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface LogWorkoutDialogProps {
  exercise: Exercise;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LogWorkoutDialog({ exercise, open, onOpenChange }: LogWorkoutDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateLog();

  const [formData, setFormData] = useState<CreateLogRequest>({
    count: exercise.metricType === 'duration' ? null : 0,
    durationSeconds: exercise.metricType === 'count' ? null : 0,
    note: "",
    // Format to YYYY-MM-DDThh:mm for datetime-local
    loggedAt: new Date().toISOString().slice(0, 16)
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Ensure payload matches schema requirements
    const payload: CreateLogRequest = {
      ...formData,
      // API expects proper ISO string if provided
      loggedAt: formData.loggedAt ? new Date(formData.loggedAt).toISOString() : new Date().toISOString()
    };

    createMutation.mutate({ id: exercise.id, data: payload }, {
      onSuccess: () => {
        toast({ title: "Workout logged successfully!" });
        queryClient.invalidateQueries({ queryKey: getListLogsQueryKey(exercise.id) });
        queryClient.invalidateQueries({ queryKey: getGetDailyStatsQueryKey(exercise.id) });
        onOpenChange(false);
        setFormData({
          count: exercise.metricType === 'duration' ? null : 0,
          durationSeconds: exercise.metricType === 'count' ? null : 0,
          note: "",
          loggedAt: new Date().toISOString().slice(0, 16)
        });
      },
      onError: (err: any) => {
        toast({
          title: "Failed to log workout",
          description: err.message || "An error occurred",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
        <div className="p-6 bg-card">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-display">Log {exercise.name}</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Record your performance for this exercise.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* COUNT FIELD */}
            {(exercise.metricType === 'count' || exercise.metricType === 'interval_duration') && (
              <div className="space-y-2">
                <Label htmlFor="count" className="text-sm font-semibold text-foreground/80">
                  {exercise.metricType === 'interval_duration' ? 'Sets / Intervals' : (exercise.unit ? `Count (${exercise.unit})` : 'Reps')}
                </Label>
                <Input
                  id="count"
                  type="number"
                  min="0"
                  required
                  value={formData.count || ""}
                  onChange={(e) => setFormData({ ...formData, count: parseInt(e.target.value) || 0 })}
                  className="bg-secondary/30 text-lg font-medium border-border/50 focus:bg-background"
                />
              </div>
            )}

            {/* DURATION FIELD */}
            {(exercise.metricType === 'duration' || exercise.metricType === 'interval_duration') && (
              <div className="space-y-2">
                <Label htmlFor="duration" className="text-sm font-semibold text-foreground/80">
                  {exercise.metricType === 'interval_duration' ? 'Duration per set (seconds)' : 'Total Duration (seconds)'}
                </Label>
                <Input
                  id="duration"
                  type="number"
                  min="0"
                  required
                  value={formData.durationSeconds || ""}
                  onChange={(e) => setFormData({ ...formData, durationSeconds: parseInt(e.target.value) || 0 })}
                  className="bg-secondary/30 text-lg font-medium border-border/50 focus:bg-background"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.durationSeconds ? `approx ${(formData.durationSeconds / 60).toFixed(1)} minutes` : ''}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="loggedAt" className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Date & Time
              </Label>
              <Input
                id="loggedAt"
                type="datetime-local"
                required
                value={formData.loggedAt || ""}
                onChange={(e) => setFormData({ ...formData, loggedAt: e.target.value })}
                className="bg-secondary/30 border-border/50 focus:bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="note" className="text-sm font-semibold text-foreground/80">Notes (Optional)</Label>
              <Textarea
                id="note"
                placeholder="How did it feel?"
                value={formData.note || ""}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                className="resize-none bg-secondary/30 border-border/50 focus:bg-background"
                rows={2}
              />
            </div>

            <DialogFooter className="pt-4 border-t border-border/40 mt-6 -mx-6 px-6 pb-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
              >
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Entry
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
