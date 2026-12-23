export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      ad_events: {
        Row: {
          ad_id: string
          created_at: string
          event: string
          id: number
        }
        ComputedFields: never
        Insert: {
          ad_id: string
          created_at?: string
          event: string
          id?: never
        }
        Update: {
          ad_id?: string
          created_at?: string
          event?: string
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "ad_events_ad_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ads"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_emails: {
        Row: {
          email: string
        }
        ComputedFields: never
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      ads: {
        Row: {
          adsense_slot: string | null
          created_at: string
          description: string
          id: string
          image_url: string | null
          kind: string
          link_url: string | null
          name: string
          placement: string
          published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          adsense_slot?: string | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          kind?: string
          link_url?: string | null
          name: string
          placement?: string
          published?: boolean
          title?: string
        }
        Update: {
          adsense_slot?: string | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          kind?: string
          link_url?: string | null
          name?: string
          placement?: string
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          body: string
          category: string
          cover_url: string | null
          created_at: string
          excerpt: string
          featured: boolean
          id: string
          published: boolean
          slug: string
          sponsor_name: string | null
          sponsor_url: string | null
          sponsored: boolean
          title: string
          updated_at: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          category?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          featured?: boolean
          id?: string
          published?: boolean
          slug: string
          sponsor_name?: string | null
          sponsor_url?: string | null
          sponsored?: boolean
          title: string
          updated_at?: string
          zone?: string
        }
        Update: {
          body?: string
          category?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          featured?: boolean
          id?: string
          published?: boolean
          slug?: string
          sponsor_name?: string | null
          sponsor_url?: string | null
          sponsored?: boolean
          title?: string
          updated_at?: string
          zone?: string
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          subject?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          subject?: string
        }
        Relationships: []
      }
      games: {
        Row: {
          builtin_key: string | null
          category: string
          created_at: string
          description: string
          embed_url: string | null
          featured: boolean
          id: string
          kind: string
          published: boolean
          slug: string
          thumbnail_url: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          builtin_key?: string | null
          category?: string
          created_at?: string
          description?: string
          embed_url?: string | null
          featured?: boolean
          id?: string
          kind?: string
          published?: boolean
          slug: string
          thumbnail_url?: string | null
          title: string
        }
        Update: {
          builtin_key?: string | null
          category?: string
          created_at?: string
          description?: string
          embed_url?: string | null
          featured?: boolean
          id?: string
          kind?: string
          published?: boolean
          slug?: string
          thumbnail_url?: string | null
          title?: string
        }
        Relationships: []
      }
      page_views: {
        Row: {
          created_at: string
          id: number
          path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          path: string
        }
        Update: {
          created_at?: string
          id?: never
          path?: string
        }
        Relationships: []
      }
      photos: {
        Row: {
          category: string
          created_at: string
          credit: string
          featured: boolean
          id: string
          image_url: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          credit?: string
          featured?: boolean
          id?: string
          image_url: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          credit?: string
          featured?: boolean
          id?: string
          image_url?: string
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string
          created_at: string
          display_name: string
          email: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string
          created_at?: string
          display_name?: string
          email?: string | null
          id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
        }
        Relationships: []
      }
      quiz_questions: {
        Row: {
          category: string
          correct_index: number
          created_at: string
          explanation: string
          id: string
          options: string[]
          question: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          correct_index?: number
          created_at?: string
          explanation?: string
          id?: string
          options: string[]
          question: string
        }
        Update: {
          category?: string
          correct_index?: number
          created_at?: string
          explanation?: string
          id?: string
          options?: string[]
          question?: string
        }
        Relationships: []
      }
      revenue_entries: {
        Row: {
          amount: number
          created_at: string
          currency: string
          entry_date: string
          id: string
          note: string
          source: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          entry_date?: string
          id?: string
          note?: string
          source?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          entry_date?: string
          id?: string
          note?: string
          source?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          value?: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          category: string
          channel: string
          created_at: string
          description: string
          featured: boolean
          id: string
          published: boolean
          title: string
          youtube_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          channel?: string
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          published?: boolean
          title: string
          youtube_id: string
        }
        Update: {
          category?: string
          channel?: string
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          published?: boolean
          title?: string
          youtube_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      ad_stats: {
        Row: {
          ad_id: string | null
          clicks: number | null
          impressions: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "ad_events_ad_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ads"
            referencedColumns: ["id"]
          },
        ]
      }
      page_view_daily: {
        Row: {
          day: string | null
          views: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      page_view_top: {
        Row: {
          path: string | null
          views: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
