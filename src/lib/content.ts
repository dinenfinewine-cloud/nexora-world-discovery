import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Game = Tables<"games">;
export type Article = Tables<"articles">;
export type ArticleSummary = Omit<Article, "body">;
export type Video = Tables<"videos">;
export type Photo = Tables<"photos">;
export type Ad = Tables<"ads">;
export type QuizQuestion = Tables<"quiz_questions">;

export const GAME_CATEGORIES = ["action", "racing", "puzzle", "arcade"] as const;
export const LEARN_CATEGORIES = ["science", "technology", "space", "facts"] as const;
export const NATURE_CATEGORIES = ["animals", "birds", "forests", "oceans", "environment"] as const;
export const VIDEO_CATEGORIES = ["educational", "gaming", "entertainment"] as const;
export const PHOTO_CATEGORIES = ["animals", "birds", "forests", "oceans", "landscapes", "space"] as const;
export const AD_PLACEMENTS = ["home", "content", "games", "footer"] as const;

const ARTICLE_LIST =
  "id,slug,title,excerpt,zone,category,cover_url,featured,sponsored,sponsor_name,sponsor_url,published,created_at,updated_at";

function fail(error: { message: string } | null): asserts error is null {
  if (error) throw new Error(error.message);
}

export const gamesQuery = queryOptions({
  queryKey: ["games"],
  queryFn: async (): Promise<Game[]> => {
    const { data, error } = await supabase
      .from("games")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .order("id");
    fail(error);
    return data ?? [];
  },
});

export const gameQuery = (slug: string) =>
  queryOptions({
    queryKey: ["games", slug],
    queryFn: async (): Promise<Game | null> => {
      const { data, error } = await supabase
        .from("games")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      fail(error);
      return data;
    },
  });

export const articlesQuery = queryOptions({
  queryKey: ["articles"],
  queryFn: async (): Promise<ArticleSummary[]> => {
    const { data, error } = await supabase
      .from("articles")
      .select(ARTICLE_LIST)
      .eq("published", true)
      .order("created_at", { ascending: false })
      .order("id");
    fail(error);
    return data ?? [];
  },
});

export const articleQuery = (slug: string) =>
  queryOptions({
    queryKey: ["articles", slug],
    queryFn: async (): Promise<Article | null> => {
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      fail(error);
      return data;
    },
  });

export const videosQuery = queryOptions({
  queryKey: ["videos"],
  queryFn: async (): Promise<Video[]> => {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .order("id");
    fail(error);
    return data ?? [];
  },
});

export const photosQuery = queryOptions({
  queryKey: ["photos"],
  queryFn: async (): Promise<Photo[]> => {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id");
    fail(error);
    return data ?? [];
  },
});

export const quizQuery = queryOptions({
  queryKey: ["quiz"],
  queryFn: async (): Promise<QuizQuestion[]> => {
    const { data, error } = await supabase.from("quiz_questions").select("*").order("id");
    fail(error);
    return data ?? [];
  },
});

export const adsQuery = queryOptions({
  queryKey: ["ads"],
  queryFn: async (): Promise<Ad[]> => {
    const { data, error } = await supabase
      .from("ads")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });
    fail(error);
    return data ?? [];
  },
});

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async (): Promise<Record<string, string>> => {
    const { data, error } = await supabase.from("site_settings").select("key,value");
    fail(error);
    const out: Record<string, string> = {};
    for (const row of data ?? []) out[row.key] = row.value;
    return out;
  },
});

export function label(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** Only http(s) links may be rendered as outbound links. */
export function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}
