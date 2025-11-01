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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      artists: {
        Row: {
          astral_contact_email: string | null
          bio: string | null
          booker_whatsapp: string | null
          contact_booking: string | null
          cover_header_url: string | null
          created_at: string
          id: string
          image_url: string | null
          instagram_url: string | null
          management_email: string | null
          name: string
          presskit_url: string | null
          social_links: Json | null
          soundcloud_url: string | null
          spotify_embed: string | null
          spotify_url: string | null
          tiktok_url: string | null
          updated_at: string
          youtube_embed: string | null
          youtube_url: string | null
        }
        Insert: {
          astral_contact_email?: string | null
          bio?: string | null
          booker_whatsapp?: string | null
          contact_booking?: string | null
          cover_header_url?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          instagram_url?: string | null
          management_email?: string | null
          name: string
          presskit_url?: string | null
          social_links?: Json | null
          soundcloud_url?: string | null
          spotify_embed?: string | null
          spotify_url?: string | null
          tiktok_url?: string | null
          updated_at?: string
          youtube_embed?: string | null
          youtube_url?: string | null
        }
        Update: {
          astral_contact_email?: string | null
          bio?: string | null
          booker_whatsapp?: string | null
          contact_booking?: string | null
          cover_header_url?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          instagram_url?: string | null
          management_email?: string | null
          name?: string
          presskit_url?: string | null
          social_links?: Json | null
          soundcloud_url?: string | null
          spotify_embed?: string | null
          spotify_url?: string | null
          tiktok_url?: string | null
          updated_at?: string
          youtube_embed?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      demo_settings: {
        Row: {
          accept_webhook_url: string | null
          created_at: string
          facebook_url: string | null
          id: string
          instagram_url: string | null
          new_demo_webhook_url: string | null
          reject_webhook_url: string | null
          soundcloud_url: string | null
          spotify_url: string | null
          updated_at: string
          youtube_url: string | null
        }
        Insert: {
          accept_webhook_url?: string | null
          created_at?: string
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          new_demo_webhook_url?: string | null
          reject_webhook_url?: string | null
          soundcloud_url?: string | null
          spotify_url?: string | null
          updated_at?: string
          youtube_url?: string | null
        }
        Update: {
          accept_webhook_url?: string | null
          created_at?: string
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          new_demo_webhook_url?: string | null
          reject_webhook_url?: string | null
          soundcloud_url?: string | null
          spotify_url?: string | null
          updated_at?: string
          youtube_url?: string | null
        }
        Relationships: []
      }
      demos: {
        Row: {
          audio_file_url: string | null
          created_at: string
          email: string
          id: string
          instagram_url: string | null
          message: string | null
          name: string
          spotify_url: string | null
          status: string
          subject: string
          updated_at: string
          whatsapp: string | null
          youtube_url: string | null
        }
        Insert: {
          audio_file_url?: string | null
          created_at?: string
          email: string
          id?: string
          instagram_url?: string | null
          message?: string | null
          name: string
          spotify_url?: string | null
          status?: string
          subject: string
          updated_at?: string
          whatsapp?: string | null
          youtube_url?: string | null
        }
        Update: {
          audio_file_url?: string | null
          created_at?: string
          email?: string
          id?: string
          instagram_url?: string | null
          message?: string | null
          name?: string
          spotify_url?: string | null
          status?: string
          subject?: string
          updated_at?: string
          whatsapp?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      email_marketing_settings: {
        Row: {
          created_at: string
          id: string
          updated_at: string
          webhook_url: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          updated_at?: string
          webhook_url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          updated_at?: string
          webhook_url?: string | null
        }
        Relationships: []
      }
      external_links: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          link_type: string
          name: string
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          link_type: string
          name: string
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          link_type?: string
          name?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          track_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          track_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          track_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      featured_tracks: {
        Row: {
          badge_type: string
          created_at: string
          id: string
          is_active: boolean
          pre_save_url: string | null
          track_id: string | null
          updated_at: string
        }
        Insert: {
          badge_type: string
          created_at?: string
          id?: string
          is_active?: boolean
          pre_save_url?: string | null
          track_id?: string | null
          updated_at?: string
        }
        Update: {
          badge_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          pre_save_url?: string | null
          track_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "featured_tracks_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount: number | null
          created_at: string
          currency: string | null
          download_url: string | null
          id: string
          payment_method: string | null
          paypal_order_id: string | null
          status: string | null
          track_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          download_url?: string | null
          id?: string
          payment_method?: string | null
          paypal_order_id?: string | null
          status?: string | null
          track_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          download_url?: string | null
          id?: string
          payment_method?: string | null
          paypal_order_id?: string | null
          status?: string | null
          track_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      shopping_settings: {
        Row: {
          contact_email: string | null
          created_at: string
          currency: string | null
          free_shipping_threshold: number | null
          id: string
          payment_cancel_url: string | null
          payment_success_url: string | null
          paypal_client_id: string | null
          paypal_client_secret: string | null
          paypal_environment: string | null
          privacy_url: string | null
          return_policy_url: string | null
          shipping_cost: number | null
          tax_rate: number | null
          terms_url: string | null
          updated_at: string
          webhook_url: string | null
        }
        Insert: {
          contact_email?: string | null
          created_at?: string
          currency?: string | null
          free_shipping_threshold?: number | null
          id?: string
          payment_cancel_url?: string | null
          payment_success_url?: string | null
          paypal_client_id?: string | null
          paypal_client_secret?: string | null
          paypal_environment?: string | null
          privacy_url?: string | null
          return_policy_url?: string | null
          shipping_cost?: number | null
          tax_rate?: number | null
          terms_url?: string | null
          updated_at?: string
          webhook_url?: string | null
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          currency?: string | null
          free_shipping_threshold?: number | null
          id?: string
          payment_cancel_url?: string | null
          payment_success_url?: string | null
          paypal_client_id?: string | null
          paypal_client_secret?: string | null
          paypal_environment?: string | null
          privacy_url?: string | null
          return_policy_url?: string | null
          shipping_cost?: number | null
          tax_rate?: number | null
          terms_url?: string | null
          updated_at?: string
          webhook_url?: string | null
        }
        Relationships: []
      }
      social_auth_settings: {
        Row: {
          created_at: string
          facebook_app_id: string | null
          facebook_app_secret: string | null
          facebook_enabled: boolean | null
          github_client_id: string | null
          github_client_secret: string | null
          github_enabled: boolean | null
          google_client_id: string | null
          google_client_secret: string | null
          google_enabled: boolean | null
          id: string
          linkedin_client_id: string | null
          linkedin_client_secret: string | null
          linkedin_enabled: boolean | null
          twitter_client_id: string | null
          twitter_client_secret: string | null
          twitter_enabled: boolean | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          facebook_app_id?: string | null
          facebook_app_secret?: string | null
          facebook_enabled?: boolean | null
          github_client_id?: string | null
          github_client_secret?: string | null
          github_enabled?: boolean | null
          google_client_id?: string | null
          google_client_secret?: string | null
          google_enabled?: boolean | null
          id?: string
          linkedin_client_id?: string | null
          linkedin_client_secret?: string | null
          linkedin_enabled?: boolean | null
          twitter_client_id?: string | null
          twitter_client_secret?: string | null
          twitter_enabled?: boolean | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          facebook_app_id?: string | null
          facebook_app_secret?: string | null
          facebook_enabled?: boolean | null
          github_client_id?: string | null
          github_client_secret?: string | null
          github_enabled?: boolean | null
          google_client_id?: string | null
          google_client_secret?: string | null
          google_enabled?: boolean | null
          id?: string
          linkedin_client_id?: string | null
          linkedin_client_secret?: string | null
          linkedin_enabled?: boolean | null
          twitter_client_id?: string | null
          twitter_client_secret?: string | null
          twitter_enabled?: boolean | null
          updated_at?: string
        }
        Relationships: []
      }
      tracks: {
        Row: {
          artist_id: string | null
          audio_url: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          duration: number | null
          genre: string | null
          id: string
          pre_save_url: string | null
          price: number | null
          release_date: string | null
          spotify_embed: string | null
          title: string
          track_type: string | null
          updated_at: string
          wav_file_url: string | null
          youtube_embed: string | null
        }
        Insert: {
          artist_id?: string | null
          audio_url?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          duration?: number | null
          genre?: string | null
          id?: string
          pre_save_url?: string | null
          price?: number | null
          release_date?: string | null
          spotify_embed?: string | null
          title: string
          track_type?: string | null
          updated_at?: string
          wav_file_url?: string | null
          youtube_embed?: string | null
        }
        Update: {
          artist_id?: string | null
          audio_url?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          duration?: number | null
          genre?: string | null
          id?: string
          pre_save_url?: string | null
          price?: number | null
          release_date?: string | null
          spotify_embed?: string | null
          title?: string
          track_type?: string | null
          updated_at?: string
          wav_file_url?: string | null
          youtube_embed?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tracks_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      user_registrations: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          ip_address: unknown | null
          registration_type: string
          source_page: string | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          ip_address?: unknown | null
          registration_type: string
          source_page?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          ip_address?: unknown | null
          registration_type?: string
          source_page?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          allowed_track_ids: string[] | null
          created_at: string
          download_access: boolean | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          allowed_track_ids?: string[] | null
          created_at?: string
          download_access?: boolean | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          allowed_track_ids?: string[] | null
          created_at?: string
          download_access?: boolean | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
