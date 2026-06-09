import type { WorkoutLog } from "@/types";
import { formatRelativeTime } from "@/lib/utils";
import ReactionBar from "./ReactionBar";

const positionColors: Record<string, string> = {
  handler: "bg-blue-900/40 text-blue-300 border-blue-800",
  cutter:  "bg-purple-900/40 text-purple-300 border-purple-800",
  hybrid:  "bg-yellow-900/40 text-yellow-300 border-yellow-800",
};

interface Props {
  log: WorkoutLog;
  currentUserId: string;
}

function Avatar({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={avatarUrl} alt={name} className="w-10 h-10 rounded-full object-cover" />
    );
  }
  return (
    <div className="w-10 h-10 rounded-full bg-brand-700 flex items-center justify-center text-white font-bold text-sm shrink-0">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function WorkoutCard({ log, currentUserId }: Props) {
  const profile = log.profile;
  const plan = log.workout_plan;
  const reactions = log.reactions ?? [];
  const comments = log.comments ?? [];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      {/* Header */}
      <div className="flex items-start gap-3">
        {profile && (
          <Avatar name={profile.name} avatarUrl={profile.avatar_url} />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-white">{profile?.name ?? "Teammate"}</span>
            {profile?.position && (
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full border capitalize ${
                  positionColors[profile.position] ?? "bg-gray-800 text-gray-400 border-gray-700"
                }`}
              >
                {profile.position}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {formatRelativeTime(log.completed_at)} · {log.duration_minutes} min
          </p>
        </div>
      </div>

      {/* Workout plan title */}
      {plan && (
        <div className="mt-3 bg-gray-800/60 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Workout</p>
          <p className="text-sm text-white font-medium mt-0.5">{plan.title}</p>
        </div>
      )}

      {/* Notes */}
      {log.notes && (
        <p className="mt-3 text-sm text-gray-300 leading-relaxed">{log.notes}</p>
      )}

      {/* Reactions */}
      <ReactionBar
        workoutLogId={log.id}
        reactions={reactions}
        currentUserId={currentUserId}
      />

      {/* Comments */}
      {comments.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-gray-800 pt-3">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2 text-sm">
              <span className="font-medium text-gray-300 shrink-0">
                {c.profile?.name ?? "Teammate"}:
              </span>
              <span className="text-gray-400">{c.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
