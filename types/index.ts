export type Position = "handler" | "cutter" | "hybrid";
export type FitnessLevel = "beginner" | "intermediate" | "advanced";

export interface Profile {
  id: string;
  name: string;
  email: string;
  position: Position;
  fitness_level: FitnessLevel;
  avatar_url: string | null;
  created_at: string;
}

export interface Exercise {
  name: string;
  sets: number;
  reps?: number;
  duration_seconds?: number;
  rest_seconds: number;
  notes?: string;
}

export interface WorkoutPlan {
  id: string;
  assigned_to: string;
  created_by: string;
  title: string;
  description: string;
  exercises: Exercise[];
  week_number: number;
  created_at: string;
  profile?: Profile;
}

export interface WorkoutLog {
  id: string;
  user_id: string;
  workout_plan_id: string;
  completed_at: string;
  notes: string | null;
  duration_minutes: number;
  profile?: Profile;
  workout_plan?: WorkoutPlan;
  reactions?: Reaction[];
  comments?: Comment[];
}

export type ReactionEmoji = "💪" | "🔥" | "👏" | "⚡" | "🥏";

export interface Reaction {
  id: string;
  workout_log_id: string;
  user_id: string;
  emoji: ReactionEmoji;
  created_at: string;
  profile?: Profile;
}

export interface Comment {
  id: string;
  workout_log_id: string;
  user_id: string;
  message: string;
  created_at: string;
  profile?: Profile;
}

export interface TeamStats {
  user_id: string;
  name: string;
  avatar_url: string | null;
  total_workouts: number;
  workouts_this_week: number;
  current_streak: number;
}
