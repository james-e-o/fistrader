"use client";
import { useEffect,useState,useRef } from "react";
import supabase from "./supabaseClient";
import { mapSignalRow } from "@/lib/signals";

// onInsert runs only for signals that arrive live (not the initial load).
export function useSignals(channelId, { onInsert } = {}) {
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const onInsertRef = useRef(onInsert);
  useEffect(() => {
    onInsertRef.current = onInsert;
  });

  useEffect(() => {
    let active = true;

    async function load() {
      const { data, error } = await supabase
        .from("signals")
        .select("*")
        .eq("channel_id", channelId)
        .order("opened_at", { ascending: false })
        .limit(100);

      if (!active) return;
      if (error) setError(error.message);
      else setSignals(data.map(mapSignalRow));
      setLoading(false);
    }

    load();

    const subscription = supabase
      .channel(`signals-${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "signals", filter: `channel_id=eq.${channelId}` },
        (payload) => {
          const row = payload.new;
          if (!row?.id) return;
          const mapped = mapSignalRow(row);

          setSignals((prev) => {
            const index = prev.findIndex((s) => s.id === mapped.id);
            if (index === -1) return [mapped, ...prev];
            const next = [...prev];
            next[index] = mapped;
            return next;
          });

          if (payload.eventType === "INSERT") onInsertRef.current?.(mapped);
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(subscription);
    };
  }, [channelId]);

  return { signals, loading, error };
}
