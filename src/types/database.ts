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
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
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
  public: {
    Tables: {
      ai_reports: {
        Row: {
          content: Json
          created_at: string | null
          id: string
          property_id: string | null
          report_type: string
          suburb_report_id: string | null
          summary: string | null
          title: string
          user_id: string
        }
        Insert: {
          content: Json
          created_at?: string | null
          id?: string
          property_id?: string | null
          report_type: string
          suburb_report_id?: string | null
          summary?: string | null
          title: string
          user_id: string
        }
        Update: {
          content?: Json
          created_at?: string | null
          id?: string
          property_id?: string | null
          report_type?: string
          suburb_report_id?: string | null
          summary?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_reports_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_reports_suburb_report_id_fkey"
            columns: ["suburb_report_id"]
            isOneToOne: false
            referencedRelation: "suburb_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      email_logs: {
        Row: {
          created_at: string | null
          email: string
          id: string
          resend_id: string | null
          status: string | null
          subject: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          resend_id?: string | null
          status?: string | null
          subject: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          resend_id?: string | null
          status?: string | null
          subject?: string
          user_id?: string | null
        }
        Relationships: []
      }
      portfolio_items: {
        Row: {
          created_at: string | null
          current_value: number | null
          id: string
          loan_balance: number | null
          monthly_expenses: number | null
          name: string
          property_id: string | null
          purchase_date: string | null
          purchase_price: number | null
          updated_at: string | null
          user_id: string
          weekly_rent: number | null
        }
        Insert: {
          created_at?: string | null
          current_value?: number | null
          id?: string
          loan_balance?: number | null
          monthly_expenses?: number | null
          name: string
          property_id?: string | null
          purchase_date?: string | null
          purchase_price?: number | null
          updated_at?: string | null
          user_id: string
          weekly_rent?: number | null
        }
        Update: {
          created_at?: string | null
          current_value?: number | null
          id?: string
          loan_balance?: number | null
          monthly_expenses?: number | null
          name?: string
          property_id?: string | null
          purchase_date?: string | null
          purchase_price?: number | null
          updated_at?: string | null
          user_id?: string
          weekly_rent?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_items_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          role: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          role?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      properties: {
        Row: {
          address: string | null
          bathrooms: number | null
          bedrooms: number | null
          car_spaces: number | null
          council_rates_annual: number | null
          created_at: string | null
          deposit_amount: number | null
          id: string
          insurance_annual: number | null
          interest_rate: number | null
          latitude: number | null
          loan_amount: number | null
          loan_term_years: number | null
          longitude: number | null
          maintenance_annual: number | null
          notes: string | null
          postcode: string | null
          property_type: string | null
          property_url: string | null
          purchase_price: number | null
          state: string | null
          strata_annual: number | null
          suburb: string | null
          title: string
          updated_at: string | null
          user_id: string
          weekly_rent: number | null
        }
        Insert: {
          address?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          car_spaces?: number | null
          council_rates_annual?: number | null
          created_at?: string | null
          deposit_amount?: number | null
          id?: string
          insurance_annual?: number | null
          interest_rate?: number | null
          latitude?: number | null
          loan_amount?: number | null
          loan_term_years?: number | null
          longitude?: number | null
          maintenance_annual?: number | null
          notes?: string | null
          postcode?: string | null
          property_type?: string | null
          property_url?: string | null
          purchase_price?: number | null
          state?: string | null
          strata_annual?: number | null
          suburb?: string | null
          title: string
          updated_at?: string | null
          user_id: string
          weekly_rent?: number | null
        }
        Update: {
          address?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          car_spaces?: number | null
          council_rates_annual?: number | null
          created_at?: string | null
          deposit_amount?: number | null
          id?: string
          insurance_annual?: number | null
          interest_rate?: number | null
          latitude?: number | null
          loan_amount?: number | null
          loan_term_years?: number | null
          longitude?: number | null
          maintenance_annual?: number | null
          notes?: string | null
          postcode?: string | null
          property_type?: string | null
          property_url?: string | null
          purchase_price?: number | null
          state?: string | null
          strata_annual?: number | null
          suburb?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
          weekly_rent?: number | null
        }
        Relationships: []
      }
      property_analyses: {
        Row: {
          ai_rating: string | null
          ai_summary: string | null
          annual_cash_flow: number | null
          created_at: string | null
          gross_yield: number | null
          id: string
          monthly_cash_flow: number | null
          monthly_expenses: number | null
          monthly_income: number | null
          monthly_repayment: number | null
          net_yield: number | null
          property_id: string
          risk_notes: string | null
          user_id: string
        }
        Insert: {
          ai_rating?: string | null
          ai_summary?: string | null
          annual_cash_flow?: number | null
          created_at?: string | null
          gross_yield?: number | null
          id?: string
          monthly_cash_flow?: number | null
          monthly_expenses?: number | null
          monthly_income?: number | null
          monthly_repayment?: number | null
          net_yield?: number | null
          property_id: string
          risk_notes?: string | null
          user_id: string
        }
        Update: {
          ai_rating?: string | null
          ai_summary?: string | null
          annual_cash_flow?: number | null
          created_at?: string | null
          gross_yield?: number | null
          id?: string
          monthly_cash_flow?: number | null
          monthly_expenses?: number | null
          monthly_income?: number | null
          monthly_repayment?: number | null
          net_yield?: number | null
          property_id?: string
          risk_notes?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_analyses_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      suburb_reports: {
        Row: {
          ai_summary: string | null
          created_at: string | null
          gross_yield: number | null
          id: string
          latitude: number | null
          longitude: number | null
          median_house_price: number | null
          median_unit_price: number | null
          nearby_schools: Json | null
          nearby_shops: Json | null
          nearby_transport: Json | null
          population_growth: number | null
          postcode: string | null
          state: string | null
          suburb: string
          user_id: string
          vacancy_rate: number | null
        }
        Insert: {
          ai_summary?: string | null
          created_at?: string | null
          gross_yield?: number | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          median_house_price?: number | null
          median_unit_price?: number | null
          nearby_schools?: Json | null
          nearby_shops?: Json | null
          nearby_transport?: Json | null
          population_growth?: number | null
          postcode?: string | null
          state?: string | null
          suburb: string
          user_id: string
          vacancy_rate?: number | null
        }
        Update: {
          ai_summary?: string | null
          created_at?: string | null
          gross_yield?: number | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          median_house_price?: number | null
          median_unit_price?: number | null
          nearby_schools?: Json | null
          nearby_shops?: Json | null
          nearby_transport?: Json | null
          population_growth?: number | null
          postcode?: string | null
          state?: string | null
          suburb?: string
          user_id?: string
          vacancy_rate?: number | null
        }
        Relationships: []
      }
      watchlists: {
        Row: {
          created_at: string | null
          id: string
          item_name: string
          item_type: string
          notes: string | null
          state: string | null
          suburb: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          item_name: string
          item_type: string
          notes?: string | null
          state?: string | null
          suburb?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          item_name?: string
          item_type?: string
          notes?: string | null
          state?: string | null
          suburb?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

export type PortfolioItem = Database["public"]["Tables"]["portfolio_items"]["Row"]
export type WatchlistItem = Database["public"]["Tables"]["watchlists"]["Row"]
export type AiReport = Database["public"]["Tables"]["ai_reports"]["Row"]
export type Property = Database["public"]["Tables"]["properties"]["Row"]
export type Profile = Database["public"]["Tables"]["profiles"]["Row"]
