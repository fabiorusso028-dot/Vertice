export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          logo_url: string | null;
          default_overhead_pct: number;
          default_margin_pct: number;
          currency: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          logo_url?: string | null;
          default_overhead_pct?: number;
          default_margin_pct?: number;
          currency?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          logo_url?: string | null;
          default_overhead_pct?: number;
          default_margin_pct?: number;
          currency?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      org_api_keys: {
        Row: {
          id: string;
          org_id: string;
          name: string;
          key_prefix: string;
          key_hash: string;
          created_by: string | null;
          last_used_at: string | null;
          revoked_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          name: string;
          key_prefix: string;
          key_hash: string;
          created_by?: string | null;
          last_used_at?: string | null;
          revoked_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          name?: string;
          key_prefix?: string;
          key_hash?: string;
          created_by?: string | null;
          last_used_at?: string | null;
          revoked_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "org_api_keys_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      org_webhooks: {
        Row: {
          id: string;
          org_id: string;
          name: string;
          target_url: string;
          events: string[];
          secret: string | null;
          is_enabled: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          name: string;
          target_url: string;
          events?: string[];
          secret?: string | null;
          is_enabled?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          name?: string;
          target_url?: string;
          events?: string[];
          secret?: string | null;
          is_enabled?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "org_webhooks_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      webhook_events: {
        Row: {
          id: string;
          org_id: string;
          webhook_id: string | null;
          estimate_id: string | null;
          event_type: string;
          payload: Record<string, unknown>;
          status: string;
          attempts: number;
          last_attempted_at: string | null;
          delivered_at: string | null;
          last_error: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          webhook_id?: string | null;
          estimate_id?: string | null;
          event_type: string;
          payload: Record<string, unknown>;
          status?: string;
          attempts?: number;
          last_attempted_at?: string | null;
          delivered_at?: string | null;
          last_error?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          webhook_id?: string | null;
          estimate_id?: string | null;
          event_type?: string;
          payload?: Record<string, unknown>;
          status?: string;
          attempts?: number;
          last_attempted_at?: string | null;
          delivered_at?: string | null;
          last_error?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      org_memberships: {
        Row: {
          id: string;
          user_id: string;
          org_id: string;
          role: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          org_id: string;
          role?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          org_id?: string;
          role?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "org_memberships_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string | null;
          org_id: string;
          active_org_id: string | null;
          is_platform_admin: boolean;
          role: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name?: string | null;
          org_id: string;
          active_org_id?: string | null;
          is_platform_admin?: boolean;
          role?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string | null;
          org_id?: string;
          active_org_id?: string | null;
          is_platform_admin?: boolean;
          role?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      activities: {
        Row: {
          id: string;
          org_id: string;
          code: string;
          name: string;
          unit: string;
          category: string | null;
          default_labor_hours: number;
          default_labor_rate: number;
          default_material_cost: number;
          default_equipment_cost: number;
          ai_description: string | null;
          is_archived: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          code: string;
          name: string;
          unit: string;
          category?: string | null;
          default_labor_hours?: number;
          default_labor_rate?: number;
          default_material_cost?: number;
          default_equipment_cost?: number;
          ai_description?: string | null;
          is_archived?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          code?: string;
          name?: string;
          unit?: string;
          category?: string | null;
          default_labor_hours?: number;
          default_labor_rate?: number;
          default_material_cost?: number;
          default_equipment_cost?: number;
          ai_description?: string | null;
          is_archived?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activities_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      materials: {
        Row: {
          id: string;
          org_id: string;
          code: string;
          name: string;
          unit: string;
          unit_price: number;
          supplier_id: string | null;
          transport_included: boolean;
          is_archived: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          code: string;
          name: string;
          unit: string;
          unit_price?: number;
          supplier_id?: string | null;
          transport_included?: boolean;
          is_archived?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          code?: string;
          name?: string;
          unit?: string;
          unit_price?: number;
          supplier_id?: string | null;
          transport_included?: boolean;
          is_archived?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "materials_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "materials_supplier_id_fkey";
            columns: ["supplier_id"];
            isOneToOne: false;
            referencedRelation: "suppliers";
            referencedColumns: ["id"];
          },
        ];
      };
      estimates: {
        Row: {
          id: string;
          org_id: string;
          code: string;
          name: string;
          client_name: string | null;
          client_id: string | null;
          status: string;
          version: number;
          overhead_pct: number;
          margin_pct: number;
          final_price_override: number | null;
          internal_notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          code: string;
          name: string;
          client_name?: string | null;
          client_id?: string | null;
          status?: string;
          version?: number;
          overhead_pct?: number;
          margin_pct?: number;
          final_price_override?: number | null;
          internal_notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          code?: string;
          name?: string;
          client_name?: string | null;
          client_id?: string | null;
          status?: string;
          version?: number;
          overhead_pct?: number;
          margin_pct?: number;
          final_price_override?: number | null;
          internal_notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "estimates_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      estimate_items: {
        Row: {
          id: string;
          estimate_id: string;
          activity_id: string | null;
          quantity: number;
          unit: string;
          labor_hours: number;
          labor_rate: number;
          material_cost: number;
          equipment_cost: number;
          supplier_cost: number;
          transport_cost: number;
          subcontractor_cost: number;
          unit_total: number;
          line_total: number;
          manual_override: boolean;
          override_value: number | null;
          sort_order: number;
          group_label: string | null;
        };
        Insert: {
          id?: string;
          estimate_id: string;
          activity_id?: string | null;
          quantity?: number;
          unit?: string;
          labor_hours?: number;
          labor_rate?: number;
          material_cost?: number;
          equipment_cost?: number;
          supplier_cost?: number;
          transport_cost?: number;
          subcontractor_cost?: number;
          unit_total?: number;
          line_total?: number;
          manual_override?: boolean;
          override_value?: number | null;
          sort_order?: number;
          group_label?: string | null;
        };
        Update: {
          id?: string;
          estimate_id?: string;
          activity_id?: string | null;
          quantity?: number;
          unit?: string;
          labor_hours?: number;
          labor_rate?: number;
          material_cost?: number;
          equipment_cost?: number;
          supplier_cost?: number;
          transport_cost?: number;
          subcontractor_cost?: number;
          unit_total?: number;
          line_total?: number;
          manual_override?: boolean;
          override_value?: number | null;
          sort_order?: number;
          group_label?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "estimate_items_estimate_id_fkey";
            columns: ["estimate_id"];
            isOneToOne: false;
            referencedRelation: "estimates";
            referencedColumns: ["id"];
          },
        ];
      };
      proposals: {
        Row: {
          id: string;
          estimate_id: string;
          org_id: string;
          title: string;
          scope_intro: string | null;
          observations: string | null;
          exclusions: string | null;
          optional_items: Json;
          final_value: number | null;
          ai_generated_description: string | null;
          ai_generated_exclusions: string | null;
          pdf_url: string | null;
          status: string;
          sent_at: string | null;
          share_token: string;
          public_enabled: boolean;
          public_expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          estimate_id: string;
          org_id: string;
          title: string;
          scope_intro?: string | null;
          observations?: string | null;
          exclusions?: string | null;
          optional_items?: Json;
          final_value?: number | null;
          ai_generated_description?: string | null;
          ai_generated_exclusions?: string | null;
          pdf_url?: string | null;
          status?: string;
          sent_at?: string | null;
          share_token?: string;
          public_enabled?: boolean;
          public_expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          estimate_id?: string;
          org_id?: string;
          title?: string;
          scope_intro?: string | null;
          observations?: string | null;
          exclusions?: string | null;
          optional_items?: Json;
          final_value?: number | null;
          ai_generated_description?: string | null;
          ai_generated_exclusions?: string | null;
          pdf_url?: string | null;
          status?: string;
          sent_at?: string | null;
          share_token?: string;
          public_enabled?: boolean;
          public_expires_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "proposals_estimate_id_fkey";
            columns: ["estimate_id"];
            isOneToOne: true;
            referencedRelation: "estimates";
            referencedColumns: ["id"];
          },
        ];
      };
      templates: {
        Row: {
          id: string;
          org_id: string;
          name: string;
          source_estimate_id: string | null;
          items: Json;
          is_archived: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          name: string;
          source_estimate_id?: string | null;
          items?: Json;
          is_archived?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          name?: string;
          source_estimate_id?: string | null;
          items?: Json;
          is_archived?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "templates_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_log: {
        Row: {
          id: string;
          org_id: string;
          table_name: string;
          record_id: string;
          action: string;
          old_data: Json | null;
          new_data: Json | null;
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          table_name: string;
          record_id: string;
          action: string;
          old_data?: Json | null;
          new_data?: Json | null;
          user_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          table_name?: string;
          record_id?: string;
          action?: string;
          old_data?: Json | null;
          new_data?: Json | null;
          user_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "audit_log_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      suppliers: {
        Row: {
          id: string;
          org_id: string;
          name: string;
          contact: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          name: string;
          contact?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          name?: string;
          contact?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "suppliers_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_public_proposal: {
        Args: { p_token: string };
        Returns: Json;
      };
      switch_active_org: {
        Args: { p_org_id: string };
        Returns: undefined;
      };
      create_organization: {
        Args: { p_name: string };
        Returns: string;
      };
      create_org_api_key: {
        Args: { p_name: string };
        Returns: Json;
      };
      revoke_org_api_key: {
        Args: { p_key_id: string };
        Returns: undefined;
      };
      api_export_estimates: {
        Args: { p_key: string };
        Returns: Json;
      };
      api_export_estimate: {
        Args: { p_key: string; p_estimate_id: string };
        Returns: Json;
      };
      invite_org_member: {
        Args: { p_org_id: string; p_email: string; p_role?: string };
        Returns: undefined;
      };
      list_org_members: {
        Args: { p_org_id: string };
        Returns: Json;
      };
      list_webhooks_for_dispatch: {
        Args: { p_org_id: string };
        Returns: {
          id: string;
          target_url: string;
          secret: string | null;
          events: string[];
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Organization = Database["public"]["Tables"]["organizations"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Activity = Database["public"]["Tables"]["activities"]["Row"];
export type Material = Database["public"]["Tables"]["materials"]["Row"];
export type Supplier = Database["public"]["Tables"]["suppliers"]["Row"];
export type EstimateRow = Database["public"]["Tables"]["estimates"]["Row"];
export type EstimateItemRow = Database["public"]["Tables"]["estimate_items"]["Row"];
export type ProposalRow = Database["public"]["Tables"]["proposals"]["Row"];
export type OrgMembership = Database["public"]["Tables"]["org_memberships"]["Row"];
export type TemplateRow = Database["public"]["Tables"]["templates"]["Row"];
export type AuditLogRow = Database["public"]["Tables"]["audit_log"]["Row"];
