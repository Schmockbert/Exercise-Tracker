import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { CreateExerciseDialog } from "@/components/create-exercise-dialog";
import { useListExercises } from "@workspace/api-client-react";
import { Plus, Activity, Clock, Layers, ChevronRight, Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MetricType } from "@workspace/api-client-react/src/generated/api.schemas";
import { motion } from "framer-motion";

export default function Home() {
  const { data: exercises, isLoading } = useListExercises();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const getMetricIcon = (type: MetricType) => {
    switch (type) {
      case 'count': return <Activity className="w-4 h-4" />;
      case 'duration': return <Clock className="w-4 h-4" />;
      case 'interval_duration': return <Layers className="w-4 h-4" />;
    }
  };

  const getMetricLabel = (type: MetricType) => {
    switch (type) {
      case 'count': return 'Count / Reps';
      case 'duration': return 'Duration';
      case 'interval_duration': return 'Intervals';
    }
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Your Exercises</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">Track your progress across different movements.</p>
        </div>
        <Button 
          onClick={() => setIsCreateOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 rounded-full px-6 py-5 font-semibold group transition-all"
        >
          <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
          Add Exercise
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-40 bg-secondary/40 animate-pulse rounded-2xl border border-border/50"></div>
          ))}
        </div>
      ) : !exercises || exercises.length === 0 ? (
        <div className="w-full py-24 flex flex-col items-center justify-center bg-card rounded-3xl border border-border border-dashed shadow-sm">
          <div className="bg-primary/10 p-4 rounded-full mb-4">
            <Dumbbell className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-display font-bold text-foreground mb-2">No exercises yet</h3>
          <p className="text-muted-foreground mb-6 text-center max-w-md">
            Start building your routine by adding your first exercise. You can track reps, time, or intervals.
          </p>
          <Button onClick={() => setIsCreateOpen(true)} variant="outline" className="border-primary/20 text-primary hover:bg-primary/5 rounded-full">
            Create an Exercise
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exercises.map((ex, idx) => (
            <motion.div
              key={ex.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
            >
              <Link 
                href={`/exercises/${ex.id}`}
                className="group block h-full bg-card rounded-2xl p-5 border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                  <div className="bg-primary/10 text-primary p-1.5 rounded-full">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
                
                <h3 className="text-xl font-bold font-display text-foreground group-hover:text-primary transition-colors">
                  {ex.name}
                </h3>
                
                {ex.description && (
                  <p className="text-muted-foreground text-sm mt-2 line-clamp-2">
                    {ex.description}
                  </p>
                )}
                
                <div className="mt-6 flex items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs font-semibold">
                    {getMetricIcon(ex.metricType)}
                    <span>{getMetricLabel(ex.metricType)}</span>
                  </div>
                  {ex.unit && (
                    <div className="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-background border border-border/50 text-muted-foreground text-xs font-medium">
                      {ex.unit}
                    </div>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      <CreateExerciseDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </Layout>
  );
}
