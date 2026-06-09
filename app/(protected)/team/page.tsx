import { createClient } from "@/lib/supabase/server";
import { getStreakCount, getWorkoutsThisWeek } from "@/lib/utils";
import type { Profile, WorkoutLog } from "@/types";

function Medal({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-xl">🥇</span>;
  if (rank === 2) return <span className="text-xl">🥈</span>;
  if (rank === 3) return <span className="text-xl">🥉</span>;
  return (
    <span className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-800 text-gray-400 text-sm font-bold">
      {rank}
    </span>
  );
}

function Avatar({ profile }: { profile: Profile }) {
  if (profile.avatar_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.avatar_url}
        alt={profile.name}
        className="w-10 h-10 rounded-full object-cover"
      />
    );
  }
  return (
    <div className="w-10 h-10 rounded-full bg-brand-700 flex items-center justify-center text-white font-bold text-sm">
      {profile.name.charAt(0).toUpperCase()}
    </div>
  );
}

export default async function TeamPage() {
  const supabase = await createClient();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: true });

  const { data: logs } = await supabase
    .from("workout_logs")
    .select("user_id, completed_at");

  const allProfiles = (profiles ?? []) as Profile[];
  const allLogs = (logs ?? []) as Pick<WorkoutLog, "user_id" | "completed_at">[];

  const stats = allProfiles
    .map((p) => {
      const userLogs = allLogs.filter((l) => l.user_id === p.id);
      return {
        profile: p,
        total: userLogs.length,
        thisWeek: getWorkoutsThisWeek(userLogs),
        streak: getStreakCount(userLogs),
      };
    })
    .sort((a, b) => b.total - a.total);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Team Leaderboard</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{allProfiles.length}</p>
          <p className="text-xs text-gray-400 mt-0.5">Players</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{allLogs.length}</p>
          <p className="text-xs text-gray-400 mt-0.5">Total Workouts</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">
            {stats.reduce((acc, s) => acc + s.thisWeek, 0)}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">This Week</p>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-x-4 px-5 py-3 border-b border-gray-800 text-xs font-semibold text-gray-500 uppercase tracking-wide">
          <span>#</span>
          <span>Player</span>
          <span className="text-right">Total</span>
          <span className="text-right">This Week</span>
          <span className="text-right">Streak</span>
        </div>

        {stats.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No teammates found yet.
          </div>
        ) : (
          stats.map((s, i) => (
            <div
              key={s.profile.id}
              className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-x-4 items-center px-5 py-4 border-b border-gray-800/50 last:border-0 hover:bg-gray-800/30 transition-colors"
            >
              <Medal rank={i + 1} />

              <div className="flex items-center gap-3 min-w-0">
                <Avatar profile={s.profile} />
                <div className="min-w-0">
                  <p className="font-medium text-white truncate">{s.profile.name}</p>
                  <p className="text-xs text-gray-500 capitalize">
                    {s.profile.position}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-bold text-white">{s.total}</p>
                <p className="text-xs text-gray-500">workouts</p>
              </div>

              <div className="text-right">
                <p className="font-bold text-brand-400">{s.thisWeek}</p>
                <p className="text-xs text-gray-500">this wk</p>
              </div>

              <div className="text-right">
                <p className="font-bold text-orange-400">
                  {s.streak > 0 ? `${s.streak}🔥` : "—"}
                </p>
                <p className="text-xs text-gray-500">streak</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
