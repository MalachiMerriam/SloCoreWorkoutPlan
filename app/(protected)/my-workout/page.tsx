import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import type { WorkoutPlan } from "@/types";

function ExerciseRow({ ex }: { ex: WorkoutPlan["exercises"][number] }) {
  return (
    <div className="flex items-start justify-between py-3 border-b border-gray-800 last:border-0">
      <div>
        <p className="font-medium text-white">{ex.name}</p>
        {ex.notes && <p className="text-xs text-gray-500 mt-0.5">{ex.notes}</p>}
      </div>
      <div className="text-right text-sm text-gray-300 shrink-0 ml-4">
        {ex.sets} sets ×{" "}
        {ex.reps ? `${ex.reps} reps` : `${ex.duration_seconds}s`}
        <span className="block text-xs text-gray-500">{ex.rest_seconds}s rest</span>
      </div>
    </div>
  );
}

export default async function MyWorkoutPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const { data: plans } = await supabase
    .from("workout_plans")
    .select("*")
    .eq("assigned_to", user!.id)
    .order("week_number", { ascending: false });

  const latestPlan = plans?.[0] as WorkoutPlan | undefined;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">My Workout</h1>
          <p className="text-gray-400 text-sm mt-0.5 capitalize">
            {profile?.position} · {profile?.fitness_level}
          </p>
        </div>
        <Link
          href="/log"
          className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          + Log Workout
        </Link>
      </div>

      {!latestPlan ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-10 text-center">
          <div className="text-4xl mb-3">📋</div>
          <p className="text-gray-300 font-medium">No workout plan assigned yet</p>
          <p className="text-gray-500 text-sm mt-1">
            Ask your coach to assign you a plan.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Plan header */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-brand-400 uppercase tracking-wide">
                  Week {latestPlan.week_number}
                </span>
                <h2 className="text-xl font-bold text-white mt-1">{latestPlan.title}</h2>
                {latestPlan.description && (
                  <p className="text-gray-400 text-sm mt-1">{latestPlan.description}</p>
                )}
              </div>
              <span className="bg-brand-900/40 text-brand-400 text-xs font-medium px-2.5 py-1 rounded-full border border-brand-800">
                {latestPlan.exercises.length} exercises
              </span>
            </div>
          </div>

          {/* Exercises */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Exercises
            </h3>
            {latestPlan.exercises.map((ex, i) => (
              <ExerciseRow key={i} ex={ex} />
            ))}
          </div>

          {/* Past plans */}
          {plans && plans.length > 1 && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
                Previous Plans
              </h3>
              <div className="space-y-2">
                {plans.slice(1).map((plan) => (
                  <div
                    key={plan.id}
                    className="flex justify-between items-center text-sm"
                  >
                    <span className="text-gray-300">{plan.title}</span>
                    <span className="text-gray-500">Week {plan.week_number}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
