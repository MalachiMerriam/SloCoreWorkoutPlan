"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { WorkoutPlan } from "@/types";

export default function LogWorkoutPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [form, setForm] = useState({
    workout_plan_id: "",
    duration_minutes: 45,
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPlans() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("workout_plans")
        .select("*")
        .eq("assigned_to", user.id)
        .order("week_number", { ascending: false });
      setPlans((data ?? []) as WorkoutPlan[]);
      if (data && data.length > 0) {
        setForm((f) => ({ ...f, workout_plan_id: data[0].id }));
      }
    }
    loadPlans();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error: insertError } = await supabase.from("workout_logs").insert({
      user_id: user.id,
      workout_plan_id: form.workout_plan_id || null,
      duration_minutes: form.duration_minutes,
      notes: form.notes || null,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setTimeout(() => router.push("/feed"), 1500);
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-white">Workout logged!</h2>
        <p className="text-gray-400 mt-2">Redirecting to the team feed…</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Log a Workout</h1>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Workout plan selector */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Workout Plan
            </label>
            {plans.length === 0 ? (
              <p className="text-gray-500 text-sm italic">
                No plans assigned — your log will be recorded as a free workout.
              </p>
            ) : (
              <select
                value={form.workout_plan_id}
                onChange={(e) =>
                  setForm((f) => ({ ...f, workout_plan_id: e.target.value }))
                }
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">— No specific plan —</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    Week {p.week_number} · {p.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Duration (minutes)
            </label>
            <input
              type="number"
              min={1}
              max={300}
              value={form.duration_minutes}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  duration_minutes: Number(e.target.value),
                }))
              }
              required
              className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Notes{" "}
              <span className="text-gray-500 font-normal">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) =>
                setForm((f) => ({ ...f, notes: e.target.value }))
              }
              placeholder="How did it feel? Any PRs? 💪"
              className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
          </div>

          {error && (
            <div className="bg-red-900/40 border border-red-700 text-red-300 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
          >
            {loading ? "Saving…" : "Log Workout 🥏"}
          </button>
        </form>
      </div>
    </div>
  );
}
