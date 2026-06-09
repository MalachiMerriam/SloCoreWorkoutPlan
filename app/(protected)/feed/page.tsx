import { createClient } from "@/lib/supabase/server";
import WorkoutCard from "@/components/WorkoutCard";
import type { WorkoutLog } from "@/types";

export default async function FeedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: logs } = await supabase
    .from("workout_logs")
    .select(
      `
      *,
      profile:profiles(id, name, avatar_url, position),
      workout_plan:workout_plans(id, title, description, exercises),
      reactions(*),
      comments(*, profile:profiles(id, name, avatar_url))
    `
    )
    .order("completed_at", { ascending: false })
    .limit(30);

  const workoutLogs = (logs ?? []) as WorkoutLog[];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Team Feed</h1>
        <span className="text-sm text-gray-400">{workoutLogs.length} recent workouts</span>
      </div>

      {workoutLogs.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🥏</div>
          <p className="text-gray-400 text-lg">No workouts logged yet.</p>
          <p className="text-gray-500 text-sm mt-1">
            Be the first to log a workout!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {workoutLogs.map((log) => (
            <WorkoutCard key={log.id} log={log} currentUserId={user!.id} />
          ))}
        </div>
      )}
    </div>
  );
}
