import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateExercise, getListExercisesQueryKey } from "@workspace/api-client-react";
import { MetricType, CreateExerciseRequest } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CreateExerciseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateExerciseDialog({ open, onOpenChange }: CreateExerciseDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateExercise();

  const [formData, setFormData] = useState<CreateExerciseRequest>({
    name: "",
    description: "",
    metricType: MetricType.count,
    unit: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: formData }, {
      onSuccess: () => {
        toast({ title: "Exercise created successfully!" });
        queryClient.invalidateQueries({ queryKey: getListExercisesQueryKey() });
        onOpenChange(false);
        setFormData({ name: "", description: "", metricType: MetricType.count, unit: "" });
      },
      onError: (err: any) => {
        toast({
          title: "Failed to create exercise",
          description: err.message || "An error occurred",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
        <div className="p-6 bg-card">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-display">New Exercise</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Define a new type of exercise to track in your library.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold text-foreground/80">Name</Label>
              <Input
                id="name"
                required
                placeholder="e.g. Pushups, Plank, Running"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-secondary/30 border-border/50 focus:bg-background transition-colors"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="metricType" className="text-sm font-semibold text-foreground/80">Tracking Metric</Label>
              <Select
                value={formData.metricType}
                onValueChange={(val: MetricType) => setFormData({ ...formData, metricType: val })}
              >
                <SelectTrigger className="bg-secondary/30 border-border/50 focus:bg-background">
                  <SelectValue placeholder="Select a metric" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={MetricType.count}>Count / Reps (e.g. Squats)</SelectItem>
                  <SelectItem value={MetricType.duration}>Duration (e.g. Running, Hold)</SelectItem>
                  <SelectItem value={MetricType.interval_duration}>Intervals x Duration (e.g. Planks)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="unit" className="text-sm font-semibold text-foreground/80">Unit Label (Optional)</Label>
                <Input
                  id="unit"
                  placeholder={formData.metricType === 'count' ? 'e.g. reps' : 'e.g. seconds'}
                  value={formData.unit || ""}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className="bg-secondary/30 border-border/50 focus:bg-background"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-semibold text-foreground/80">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Details about form, goals..."
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="resize-none bg-secondary/30 border-border/50 focus:bg-background"
                rows={3}
              />
            </div>

            <DialogFooter className="pt-4 border-t border-border/40 mt-6 -mx-6 px-6 pb-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending || !formData.name}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
              >
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Exercise
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
