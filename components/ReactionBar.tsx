"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Reaction, ReactionEmoji } from "@/types";
import { cn } from "@/lib/utils";

const EMOJIS: ReactionEmoji[] = ["💪", "🔥", "👏", "⚡", "🥏"];

interface Props {
  workoutLogId: string;
  reactions: Reaction[];
  currentUserId: string;
}

export default function ReactionBar({ workoutLogId, reactions: initial, currentUserId }: Props) {
  const [reactions, setReactions] = useState<Reaction[]>(initial);

  const counts = EMOJIS.reduce<Record<ReactionEmoji, number>>((acc, e) => {
    acc[e] = reactions.filter((r) => r.emoji === e).length;
    return acc;
  }, {} as Record<ReactionEmoji, number>);

  const myReactions = new Set(
    reactions.filter((r) => r.user_id === currentUserId).map((r) => r.emoji)
  );

  async function toggle(emoji: ReactionEmoji) {
    const supabase = createClient();
    if (myReactions.has(emoji)) {
      // Remove reaction
      await supabase
        .from("reactions")
        .delete()
        .eq("workout_log_id", workoutLogId)
        .eq("user_id", currentUserId)
        .eq("emoji", emoji);
      setReactions((prev) =>
        prev.filter(
          (r) => !(r.user_id === currentUserId && r.emoji === emoji)
        )
      );
    } else {
      // Add reaction
      const { data } = await supabase
        .from("reactions")
        .insert({ workout_log_id: workoutLogId, user_id: currentUserId, emoji })
        .select()
        .single();
      if (data) setReactions((prev) => [...prev, data as Reaction]);
    }
  }

  return (
    <div className="flex flex-wrap gap-1.5 pt-3">
      {EMOJIS.map((emoji) => {
        const count = counts[emoji];
        const active = myReactions.has(emoji);
        return (
          <button
            key={emoji}
            onClick={() => toggle(emoji)}
            className={cn(
              "flex items-center gap-1 px-2.5 py-1 rounded-full text-sm transition-all border",
              active
                ? "bg-brand-900/50 border-brand-600 text-white"
                : "bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-500"
            )}
          >
            <span>{emoji}</span>
            {count > 0 && (
              <span className={cn("text-xs font-medium", active ? "text-brand-300" : "text-gray-400")}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
