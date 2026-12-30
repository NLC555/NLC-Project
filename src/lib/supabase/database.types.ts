// Typed Supabase PostgreSQL definitions matching supabase/migrations/202612290001_initial_schema.sql

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type DivisionSlug = "logistics" | "construction";
export type StaffRole =
  | "super_admin"
  | "admin"
  | "content_manager"
  | "sales_rep"
  | "finance_viewer";
export type AssetKind =
  | "truck"
  | "lcv"
  | "trailer"
  | "container"
  | "closed_body"
  | "excavator"
  | "loader"
  | "crane"
  | "concrete_pump"
  | "compactor"
  | "other";
export type OwnershipType = "owned" | "leased" | "partner";
export type ProjectStatus = "completed" | "ongoing" | "upcoming";
export type MediaType = "image" | "video";
export type EnquiryType =
  | "contact"
  | "service_enquiry"
  | "shipment_enquiry"
  | "project_enquiry"
  | "consultation_request"
  | "quote_request";
export type EnquiryStatus =
  | "new"
  | "in_review"
  | "contacted"
  | "quoted"
  | "won"
  | "closed"
  | "archived";

export interface Database {
  public: {
    Tables: {
      roles: {
        Row: {
          id: string;
          code: StaffRole;
          display_name: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: StaffRole;
          display_name: string;
          description?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["roles"]["Insert"]>;
        Relationships: [];
      };
      divisions: {
        Row: {
          id: string;
          slug: DivisionSlug;
          name: string;
          brand_name: string;
          tagline: string | null;
          hero_media_url: string | null;
          hero_poster_url: string | null;
          accent_hex: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          whatsapp_digits: string | null;
          business_hours: string | null;
          office_address: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: DivisionSlug;
          name: string;
          brand_name: string;
          tagline?: string | null;
          hero_media_url?: string | null;
          hero_poster_url?: string | null;
          accent_hex?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          whatsapp_digits?: string | null;
          business_hours?: string | null;
          office_address?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["divisions"]["Insert"]>;
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          division_id: string;
          slug: string;
          title: string;
          short_title: string | null;
          category: string | null;
          short_summary: string;
          description: string | null;
          typical_use: string | null;
          highlights: Json;
          faqs: Json;
          cover_image_path: string | null;
          cover_image_alt: string | null;
          seo_title: string | null;
          seo_description: string | null;
          is_featured: boolean;
          is_published: boolean;
          sort_order: number;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          division_id: string;
          slug: string;
          title: string;
          short_title?: string | null;
          category?: string | null;
          short_summary: string;
          description?: string | null;
          typical_use?: string | null;
          highlights?: Json;
          faqs?: Json;
          cover_image_path?: string | null;
          cover_image_alt?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          is_featured?: boolean;
          is_published?: boolean;
          sort_order?: number;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["services"]["Insert"]>;
        Relationships: [];
      };
      assets_catalog: {
        Row: {
          id: string;
          division_id: string;
          slug: string;
          name: string;
          asset_kind: AssetKind;
          category_label: string;
          ownership_type: OwnershipType | null;
          short_summary: string | null;
          load_capacity: string | null;
          body_dimensions: string | null;
          usage_notes: string | null;
          specifications: Json;
          image_path: string | null;
          image_alt: string | null;
          quantity_display: string | null;
          is_featured: boolean;
          is_published: boolean;
          sort_order: number;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          division_id: string;
          slug: string;
          name: string;
          asset_kind: AssetKind;
          category_label: string;
          ownership_type?: OwnershipType | null;
          short_summary?: string | null;
          load_capacity?: string | null;
          body_dimensions?: string | null;
          usage_notes?: string | null;
          specifications?: Json;
          image_path?: string | null;
          image_alt?: string | null;
          quantity_display?: string | null;
          is_featured?: boolean;
          is_published?: boolean;
          sort_order?: number;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["assets_catalog"]["Insert"]>;
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          division_id: string;
          slug: string;
          title: string;
          project_status: ProjectStatus;
          sector: string | null;
          location_label: string | null;
          client_name: string | null;
          short_summary: string;
          case_study_body: string | null;
          metrics: Json;
          start_date: string | null;
          completion_date: string | null;
          cover_image_path: string | null;
          cover_image_alt: string | null;
          seo_title: string | null;
          seo_description: string | null;
          is_featured: boolean;
          is_published: boolean;
          sort_order: number;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          division_id: string;
          slug: string;
          title: string;
          project_status?: ProjectStatus;
          sector?: string | null;
          location_label?: string | null;
          client_name?: string | null;
          short_summary: string;
          case_study_body?: string | null;
          metrics?: Json;
          start_date?: string | null;
          completion_date?: string | null;
          cover_image_path?: string | null;
          cover_image_alt?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          is_featured?: boolean;
          is_published?: boolean;
          sort_order?: number;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
        Relationships: [];
      };
      coverage_regions: {
        Row: {
          id: string;
          division_id: string;
          slug: string;
          zone_name: string;
          description: string;
          frequency: string;
          is_published: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          division_id: string;
          slug: string;
          zone_name: string;
          description: string;
          frequency: string;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["coverage_regions"]["Insert"]>;
        Relationships: [];
      };
      logistics_routes: {
        Row: {
          id: string;
          division_id: string;
          slug: string;
          route_label: string;
          origin_label: string | null;
          dest_label: string | null;
          is_published: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          division_id: string;
          slug: string;
          route_label: string;
          origin_label?: string | null;
          dest_label?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["logistics_routes"]["Insert"]>;
        Relationships: [];
      };
      faqs: {
        Row: {
          id: string;
          division_id: string;
          slug: string;
          question: string;
          answer: string;
          category: string | null;
          is_published: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          division_id: string;
          slug: string;
          question: string;
          answer: string;
          category?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["faqs"]["Insert"]>;
        Relationships: [];
      };
      enquiries: {
        Row: {
          id: string;
          reference_code: string;
          division_id: string | null;
          division_slug: DivisionSlug;
          service_id: string | null;
          project_id: string | null;
          asset_id: string | null;
          enquiry_type: EnquiryType;
          status: EnquiryStatus;
          full_name: string;
          company_name: string | null;
          phone: string;
          email: string | null;
          pickup_location: string | null;
          drop_location: string | null;
          material_type: string | null;
          approx_weight: string | null;
          vehicle_type: string | null;
          project_type: string | null;
          site_location: string | null;
          preferred_date: string | null;
          subject: string | null;
          notes: string | null;
          metadata: Json;
          automated_alert_sent: boolean;
          alert_sent_at: string | null;
          consent_privacy: boolean;
          source_page: string | null;
          idempotency_key: string | null;
          assigned_to: string | null;
          internal_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reference_code?: string;
          division_id?: string | null;
          division_slug?: DivisionSlug;
          service_id?: string | null;
          project_id?: string | null;
          asset_id?: string | null;
          enquiry_type?: EnquiryType;
          status?: EnquiryStatus;
          full_name: string;
          company_name?: string | null;
          phone: string;
          email?: string | null;
          pickup_location?: string | null;
          drop_location?: string | null;
          material_type?: string | null;
          approx_weight?: string | null;
          vehicle_type?: string | null;
          project_type?: string | null;
          site_location?: string | null;
          preferred_date?: string | null;
          subject?: string | null;
          notes?: string | null;
          metadata?: Json;
          automated_alert_sent?: boolean;
          alert_sent_at?: string | null;
          consent_privacy?: boolean;
          source_page?: string | null;
          idempotency_key?: string | null;
          assigned_to?: string | null;
          internal_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["enquiries"]["Insert"]>;
        Relationships: [];
      };
      site_settings: {
        Row: {
          key: string;
          value: Json;
          is_public: boolean;
          description: string | null;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          key: string;
          value?: Json;
          is_public?: boolean;
          description?: string | null;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["site_settings"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      generate_enquiry_reference: {
        Args: { p_division: DivisionSlug };
        Returns: string;
      };
    };
    Enums: {
      division_slug: DivisionSlug;
      staff_role: StaffRole;
      asset_kind: AssetKind;
      ownership_type: OwnershipType;
      project_status: ProjectStatus;
      media_type: MediaType;
      enquiry_type: EnquiryType;
      enquiry_status: EnquiryStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
