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
      profiles: {
        Row: {
          user_id: string
          full_name: string
          phone: string
          avatar_url: string | null
          first_name: string
          last_name: string
          work_phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          full_name?: string
          phone?: string
          avatar_url?: string | null
          first_name?: string
          last_name?: string
          work_phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          full_name?: string
          phone?: string
          avatar_url?: string | null
          first_name?: string
          last_name?: string
          work_phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      seller_applications: {
        Row: {
          id: string
          user_id: string
          first_name: string
          last_name: string
          organization_name: string
          organization_type: string
          latitude: number | null
          longitude: number | null
          address_text: string
          building_photo_path: string | null
          whatsapp_phone: string | null
          telegram_contact: string | null
          status: string
          owner_note: string | null
          submitted_at: string
          reviewed_at: string | null
          reviewed_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          first_name: string
          last_name: string
          organization_name: string
          organization_type: string
          latitude?: number | null
          longitude?: number | null
          address_text: string
          building_photo_path?: string | null
          whatsapp_phone?: string | null
          telegram_contact?: string | null
          status?: string
          owner_note?: string | null
          submitted_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          first_name?: string
          last_name?: string
          organization_name?: string
          organization_type?: string
          latitude?: number | null
          longitude?: number | null
          address_text?: string
          building_photo_path?: string | null
          whatsapp_phone?: string | null
          telegram_contact?: string | null
          status?: string
          owner_note?: string | null
          submitted_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Relationships: []
      }
      seller_story_uploads: {
        Row: {
          id: string
          owner_id: string
          storage_path: string
          uploaded_on: string
          uploaded_at: string
          expires_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          owner_id: string
          storage_path: string
          uploaded_on: string
          uploaded_at?: string
          expires_at: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          owner_id?: string
          storage_path?: string
          uploaded_on?: string
          uploaded_at?: string
          expires_at?: string
          deleted_at?: string | null
        }
        Relationships: []
      }
      admins: {
        Row: {
          user_id: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      buyer_store_chats: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          product_id: string
          seller_id: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          product_id: string
          seller_id: string
          store_id: string
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          id?: string
          product_id?: string
          seller_id?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_store_chats_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_store_chats_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_store_messages: {
        Row: {
          chat_id: string
          created_at: string
          id: string
          message: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          created_at?: string
          id?: string
          message: string
          sender_id: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          id?: string
          message?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_store_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "buyer_store_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      order_messages: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          message: string | null
          order_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          message?: string | null
          order_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          message?: string | null
          order_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_messages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          price: number
          product_id: string
          product_name: string
          quantity: number
          seller_id: string
          shipping_address: string | null
          buyer_phone: string | null
          payment_method: string
          status: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          price?: number
          product_id: string
          product_name: string
          quantity?: number
          seller_id: string
          shipping_address?: string | null
          buyer_phone?: string | null
          payment_method?: string
          status?: string
          store_id: string
        }
        Update: {
          status?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          lat: number | null
          lng: number | null
          name: string
          photo_url: string | null
          price: number
          store_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          name: string
          photo_url?: string | null
          price: number
          store_id: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          name?: string
          photo_url?: string | null
          price?: number
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          address: string | null
          created_at: string
          facebook: string | null
          id: string
          instagram: string | null
          lat: number | null
          lng: number | null
          logo_url: string | null
          name: string
          owner_id: string
          phone: string
          public_slug: string | null
          status: string
          telegram: string | null
          tiktok: string | null
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          facebook?: string | null
          id?: string
          instagram?: string | null
          lat?: number | null
          lng?: number | null
          logo_url?: string | null
          name: string
          owner_id: string
          phone: string
          public_slug?: string | null
          status?: string
          telegram?: string | null
          tiktok?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          facebook?: string | null
          id?: string
          instagram?: string | null
          lat?: number | null
          lng?: number | null
          logo_url?: string | null
          name?: string
          owner_id?: string
          phone?: string
          public_slug?: string | null
          status?: string
          telegram?: string | null
          tiktok?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_manage_moderator_by_email: { Args: { p_email: string; p_action: string }; Returns: Json }
      current_staff_role: { Args: Record<PropertyKey, never>; Returns: string | null }
      get_owner_dashboard_metrics: { Args: Record<PropertyKey, never>; Returns: Json }
      get_seller_media_usage: { Args: Record<PropertyKey, never>; Returns: Json }
      list_public_bozorcha_stories: {
        Args: { p_store_id?: string | null }
        Returns: {
          story_id: string
          store_id: string
          store_name: string
          public_slug: string | null
          logo_url: string | null
          storage_path: string
          mime_type: string
          uploaded_at: string
          expires_at: string
        }[]
      }
      list_staff_members: { Args: Record<PropertyKey, never>; Returns: { user_id: string; email: string; role: string; active: boolean; created_at: string }[] }
      owner_manage_staff_by_email: { Args: { p_email: string; p_role: string; p_action: string }; Returns: Json }
      create_bozorcha_orders: { Args: { p_items: Json; p_shipping_address: string; p_buyer_phone: string }; Returns: Json }
      set_bozorcha_order_status: { Args: { p_order_id: string; p_status: string }; Returns: Json }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_bozorcha_owner_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      owner_publish_store: {
        Args: { p_slug: string; p_store_id: string }
        Returns: Json
      }
      owner_set_store_status: {
        Args: { p_status: string; p_store_id: string }
        Returns: Json
      }
      owner_review_seller_application: {
        Args: { p_application_id: string; p_status: string; p_owner_note?: string | null }
        Returns: Json
      }
      reply_bozorcha_message: {
        Args: { p_chat_id: string; p_message: string }
        Returns: Json
      }
      send_bozorcha_message: {
        Args: { p_message: string; p_product_id: string; p_store_id: string }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
