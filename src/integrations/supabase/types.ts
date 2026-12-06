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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      asn_data_cache: {
        Row: {
          asn: number
          cached_at: string | null
          country_code: string | null
          created_at: string | null
          description: string | null
          expires_at: string | null
          ipv4_prefixes: Json | null
          ipv6_prefixes: Json | null
          name: string | null
          peers: Json | null
          peers_count: number | null
          prefixes_count: number | null
          rir_allocation: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          asn: number
          cached_at?: string | null
          country_code?: string | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          ipv4_prefixes?: Json | null
          ipv6_prefixes?: Json | null
          name?: string | null
          peers?: Json | null
          peers_count?: number | null
          prefixes_count?: number | null
          rir_allocation?: string | null
          website?: string | null
        }
        Update: {
          asn?: number
          cached_at?: string | null
          country_code?: string | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          ipv4_prefixes?: Json | null
          ipv6_prefixes?: Json | null
          name?: string | null
          peers?: Json | null
          peers_count?: number | null
          prefixes_count?: number | null
          rir_allocation?: string | null
          website?: string | null
        }
        Relationships: []
      }
      asn_search_cache: {
        Row: {
          cached_at: string | null
          created_at: string | null
          expires_at: string | null
          id: string
          results: NonNullable<Json>
          search_term: string
        }
        ComputedFields: never
        Insert: {
          cached_at?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          results: NonNullable<Json>
          search_term: string
        }
        Update: {
          cached_at?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          results?: NonNullable<Json>
          search_term?: string
        }
        Relationships: []
      }
      benchmark_methodology: {
        Row: {
          is_current: boolean
          markdown: string
          published_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          is_current?: boolean
          markdown: string
          published_at?: string
          version: string
        }
        Update: {
          is_current?: boolean
          markdown?: string
          published_at?: string
          version?: string
        }
        Relationships: []
      }
      benchmark_results: {
        Row: {
          cls: number | null
          company_id: string
          composite_score: number | null
          error: string | null
          fcp_ms: number | null
          has_brotli: boolean | null
          http_version: string | null
          id: string
          lcp_ms: number | null
          lighthouse_a11y: number | null
          lighthouse_perf: number | null
          lighthouse_seo: number | null
          measured_at: string
          raw_json: Json | null
          run_id: string
          server_software: string | null
          ttfb_median_ms: number | null
          ttfb_p95_ms: number | null
          ttfb_samples: Json | null
          uptime_30d_pct: number | null
        }
        ComputedFields: never
        Insert: {
          cls?: number | null
          company_id: string
          composite_score?: number | null
          error?: string | null
          fcp_ms?: number | null
          has_brotli?: boolean | null
          http_version?: string | null
          id?: string
          lcp_ms?: number | null
          lighthouse_a11y?: number | null
          lighthouse_perf?: number | null
          lighthouse_seo?: number | null
          measured_at?: string
          raw_json?: Json | null
          run_id: string
          server_software?: string | null
          ttfb_median_ms?: number | null
          ttfb_p95_ms?: number | null
          ttfb_samples?: Json | null
          uptime_30d_pct?: number | null
        }
        Update: {
          cls?: number | null
          company_id?: string
          composite_score?: number | null
          error?: string | null
          fcp_ms?: number | null
          has_brotli?: boolean | null
          http_version?: string | null
          id?: string
          lcp_ms?: number | null
          lighthouse_a11y?: number | null
          lighthouse_perf?: number | null
          lighthouse_seo?: number | null
          measured_at?: string
          raw_json?: Json | null
          run_id?: string
          server_software?: string | null
          ttfb_median_ms?: number | null
          ttfb_p95_ms?: number | null
          ttfb_samples?: Json | null
          uptime_30d_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "benchmark_results_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "benchmark_results_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "benchmark_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      benchmark_runs: {
        Row: {
          id: string
          methodology_version: string
          notes: string | null
          run_date: string
          status: string
          total_providers: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          methodology_version?: string
          notes?: string | null
          run_date?: string
          status?: string
          total_providers?: number
        }
        Update: {
          id?: string
          methodology_version?: string
          notes?: string | null
          run_date?: string
          status?: string
          total_providers?: number
        }
        Relationships: []
      }
      certification_categories: {
        Row: {
          badge_image_url: string | null
          created_at: string | null
          criteria: Json | null
          description: string | null
          display_order: number | null
          free_tier_features: Json | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          premium_features: Json | null
          premium_price_clp: number | null
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badge_image_url?: string | null
          created_at?: string | null
          criteria?: Json | null
          description?: string | null
          display_order?: number | null
          free_tier_features?: Json | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          premium_features?: Json | null
          premium_price_clp?: number | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          badge_image_url?: string | null
          created_at?: string | null
          criteria?: Json | null
          description?: string | null
          display_order?: number | null
          free_tier_features?: Json | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          premium_features?: Json | null
          premium_price_clp?: number | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      company_audit_log: {
        Row: {
          company_id: string
          complaints_data: Json | null
          created_at: string
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          scraped_data: Json | null
          status: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          complaints_data?: Json | null
          created_at?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          scraped_data?: Json | null
          status?: string
        }
        Update: {
          company_id?: string
          complaints_data?: Json | null
          created_at?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          scraped_data?: Json | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_audit_log_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_certifications: {
        Row: {
          category_id: string
          company_id: string
          created_at: string | null
          display_order: number | null
          expires_at: string | null
          granted_at: string | null
          granted_by: string | null
          id: string
          link_back_verified: boolean | null
          link_back_verified_at: string | null
          payment_amount: number | null
          payment_date: string | null
          payment_reference: string | null
          payment_status: string | null
          position: number | null
          requires_link_back: boolean | null
          status: Database["public"]["Enums"]["certification_status"] | null
          tier: Database["public"]["Enums"]["certification_tier"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category_id: string
          company_id: string
          created_at?: string | null
          display_order?: number | null
          expires_at?: string | null
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          link_back_verified?: boolean | null
          link_back_verified_at?: string | null
          payment_amount?: number | null
          payment_date?: string | null
          payment_reference?: string | null
          payment_status?: string | null
          position?: number | null
          requires_link_back?: boolean | null
          status?: Database["public"]["Enums"]["certification_status"] | null
          tier?: Database["public"]["Enums"]["certification_tier"] | null
          updated_at?: string | null
        }
        Update: {
          category_id?: string
          company_id?: string
          created_at?: string | null
          display_order?: number | null
          expires_at?: string | null
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          link_back_verified?: boolean | null
          link_back_verified_at?: string | null
          payment_amount?: number | null
          payment_date?: string | null
          payment_reference?: string | null
          payment_status?: string | null
          position?: number | null
          requires_link_back?: boolean | null
          status?: Database["public"]["Enums"]["certification_status"] | null
          tier?: Database["public"]["Enums"]["certification_tier"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_certifications_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "certification_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_certifications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      complaint_verifications: {
        Row: {
          complaint_id: string
          created_at: string
          email: string
          expires_at: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          complaint_id: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          complaint_id?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "complaint_verifications_complaint_id_fkey"
            columns: ["complaint_id"]
            isOneToOne: false
            referencedRelation: "public_complaints"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "complaint_verifications_complaint_id_fkey"
            columns: ["complaint_id"]
            isOneToOne: false
            referencedRelation: "public_complaints_public"
            referencedColumns: ["id"]
          },
        ]
      }
      complaint_votes: {
        Row: {
          complaint_id: string
          created_at: string
          id: string
          ip_hash: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          complaint_id: string
          created_at?: string
          id?: string
          ip_hash: string
          user_id?: string | null
        }
        Update: {
          complaint_id?: string
          created_at?: string
          id?: string
          ip_hash?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "complaint_votes_complaint_id_fkey"
            columns: ["complaint_id"]
            isOneToOne: false
            referencedRelation: "public_complaints"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "complaint_votes_complaint_id_fkey"
            columns: ["complaint_id"]
            isOneToOne: false
            referencedRelation: "public_complaints_public"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_history: {
        Row: {
          contact_date: string
          contact_type: string
          created_at: string
          domain_id: string
          id: string
          notes: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          contact_date?: string
          contact_type: string
          created_at?: string
          domain_id: string
          id?: string
          notes?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          contact_date?: string
          contact_type?: string
          created_at?: string
          domain_id?: string
          id?: string
          notes?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_history_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_hash: string | null
          message: string
          name: string
          status: string
          subject: string | null
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_hash?: string | null
          message: string
          name: string
          status?: string
          subject?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_hash?: string | null
          message?: string
          name?: string
          status?: string
          subject?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      dns_info: {
        Row: {
          aaaa_records: string[] | null
          cname_records: Json | null
          created_at: string
          domain_id: string
          id: string
          ip: string | null
          mx_records: Json | null
          ns: string[] | null
          ns_status: string | null
          txt_records: string[] | null
          updated_at: string
          user_id: string | null
          verified: boolean
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          aaaa_records?: string[] | null
          cname_records?: Json | null
          created_at?: string
          domain_id: string
          id?: string
          ip?: string | null
          mx_records?: Json | null
          ns?: string[] | null
          ns_status?: string | null
          txt_records?: string[] | null
          updated_at?: string
          user_id?: string | null
          verified?: boolean
          verified_at?: string | null
        }
        Update: {
          aaaa_records?: string[] | null
          cname_records?: Json | null
          created_at?: string
          domain_id?: string
          id?: string
          ip?: string | null
          mx_records?: Json | null
          ns?: string[] | null
          ns_status?: string | null
          txt_records?: string[] | null
          updated_at?: string
          user_id?: string | null
          verified?: boolean
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dns_info_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: true
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      domain_analysis: {
        Row: {
          analyzed_at: string
          business_type: string | null
          created_at: string
          domain_id: string
          estimated_value: number | null
          id: string
          is_active: boolean | null
          screenshot_url: string | null
          seo_score: number | null
          technology_detected: string[] | null
          traffic_estimate: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analyzed_at?: string
          business_type?: string | null
          created_at?: string
          domain_id: string
          estimated_value?: number | null
          id?: string
          is_active?: boolean | null
          screenshot_url?: string | null
          seo_score?: number | null
          technology_detected?: string[] | null
          traffic_estimate?: number | null
          updated_at?: string
        }
        Update: {
          analyzed_at?: string
          business_type?: string | null
          created_at?: string
          domain_id?: string
          estimated_value?: number | null
          id?: string
          is_active?: boolean | null
          screenshot_url?: string | null
          seo_score?: number | null
          technology_detected?: string[] | null
          traffic_estimate?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "domain_analysis_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      domain_categories: {
        Row: {
          category: string
          confidence_score: number | null
          created_at: string
          detected_at: string
          domain_id: string
          id: string
          keywords: string[] | null
          subcategory: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          confidence_score?: number | null
          created_at?: string
          detected_at?: string
          domain_id: string
          id?: string
          keywords?: string[] | null
          subcategory?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          confidence_score?: number | null
          created_at?: string
          detected_at?: string
          domain_id?: string
          id?: string
          keywords?: string[] | null
          subcategory?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "domain_categories_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      domain_inquiries: {
        Row: {
          created_at: string | null
          domain_id: string
          email: string
          id: string
          message: string | null
          name: string | null
          offer_amount: number | null
          phone: string | null
          status: Database["public"]["Enums"]["inquiry_status"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          domain_id: string
          email: string
          id?: string
          message?: string | null
          name?: string | null
          offer_amount?: number | null
          phone?: string | null
          status?: Database["public"]["Enums"]["inquiry_status"] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          domain_id?: string
          email?: string
          id?: string
          message?: string | null
          name?: string | null
          offer_amount?: number | null
          phone?: string | null
          status?: Database["public"]["Enums"]["inquiry_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "domain_inquiries_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "my_domain_portfolio"
            referencedColumns: ["id"]
          },
        ]
      }
      domain_opportunities: {
        Row: {
          ai_category: string | null
          ai_rationale: string | null
          ai_score: number | null
          analyzed_at: string | null
          created_at: string | null
          detected_at: string | null
          domain_name: string
          estimated_value: number | null
          expiration_date: string | null
          had_website: boolean | null
          id: string
          page_rank: number | null
          page_rank_updated_at: string | null
          source: string | null
          source_url: string | null
          status:
            | Database["public"]["Enums"]["domain_opportunity_status"]
            | null
          tld: string | null
          updated_at: string | null
          wayback_checked: boolean | null
          wayback_content_type: string | null
          wayback_first_seen: string | null
          wayback_last_seen: string | null
          wayback_snapshots: number | null
        }
        ComputedFields: never
        Insert: {
          ai_category?: string | null
          ai_rationale?: string | null
          ai_score?: number | null
          analyzed_at?: string | null
          created_at?: string | null
          detected_at?: string | null
          domain_name: string
          estimated_value?: number | null
          expiration_date?: string | null
          had_website?: boolean | null
          id?: string
          page_rank?: number | null
          page_rank_updated_at?: string | null
          source?: string | null
          source_url?: string | null
          status?:
            | Database["public"]["Enums"]["domain_opportunity_status"]
            | null
          tld?: string | null
          updated_at?: string | null
          wayback_checked?: boolean | null
          wayback_content_type?: string | null
          wayback_first_seen?: string | null
          wayback_last_seen?: string | null
          wayback_snapshots?: number | null
        }
        Update: {
          ai_category?: string | null
          ai_rationale?: string | null
          ai_score?: number | null
          analyzed_at?: string | null
          created_at?: string | null
          detected_at?: string | null
          domain_name?: string
          estimated_value?: number | null
          expiration_date?: string | null
          had_website?: boolean | null
          id?: string
          page_rank?: number | null
          page_rank_updated_at?: string | null
          source?: string | null
          source_url?: string | null
          status?:
            | Database["public"]["Enums"]["domain_opportunity_status"]
            | null
          tld?: string | null
          updated_at?: string | null
          wayback_checked?: boolean | null
          wayback_content_type?: string | null
          wayback_first_seen?: string | null
          wayback_last_seen?: string | null
          wayback_snapshots?: number | null
        }
        Relationships: []
      }
      domain_sniper_settings: {
        Row: {
          auto_sniper_enabled: boolean | null
          daily_budget: number | null
          id: string
          max_domain_price: number | null
          min_score_auto_buy: number | null
          notify_email: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          auto_sniper_enabled?: boolean | null
          daily_budget?: number | null
          id?: string
          max_domain_price?: number | null
          min_score_auto_buy?: number | null
          notify_email?: string | null
          updated_at?: string | null
        }
        Update: {
          auto_sniper_enabled?: boolean | null
          daily_budget?: number | null
          id?: string
          max_domain_price?: number | null
          min_score_auto_buy?: number | null
          notify_email?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      domain_trends: {
        Row: {
          count: number | null
          created_at: string
          id: string
          keyword: string
          trend_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          count?: number | null
          created_at?: string
          id?: string
          keyword: string
          trend_date?: string
          updated_at?: string
        }
        Update: {
          count?: number | null
          created_at?: string
          id?: string
          keyword?: string
          trend_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      domains: {
        Row: {
          contacted: boolean
          created_at: string
          domain: string
          extraction_method: string | null
          id: string
          source: string | null
          timestamp: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          contacted?: boolean
          created_at?: string
          domain: string
          extraction_method?: string | null
          id?: string
          source?: string | null
          timestamp?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          contacted?: boolean
          created_at?: string
          domain?: string
          extraction_method?: string | null
          id?: string
          source?: string | null
          timestamp?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      hosting_companies: {
        Row: {
          benchmark_enabled: boolean
          benchmark_target_url: string | null
          border_color: string | null
          button_color: string | null
          claimed_at: string | null
          claimed_by: string | null
          cons: string[] | null
          contact_address: string | null
          contact_email: string | null
          contact_hours: string | null
          contact_phone: string | null
          corporate_group: string | null
          correction_date: string | null
          correction_note: string | null
          country: string
          created_at: string | null
          cta_micro_copy: string | null
          cta_text: string | null
          curated_at: string | null
          curation_notes: string | null
          data_confidence: Json | null
          datacenter_certifications: string | null
          datacenter_certifications_sources: string[] | null
          datacenter_location: string | null
          description: string | null
          description_editorial: string | null
          display_name_first: string | null
          display_name_first_color: string | null
          display_name_second: string | null
          display_name_second_color: string | null
          editorial_summary: string | null
          fecha_verificacion: string | null
          foundation_year: number | null
          fuentes: string | null
          has_migration_free: boolean | null
          has_ssl_free: boolean | null
          id: string
          is_curated: boolean | null
          is_fake_comparison: boolean | null
          is_featured: boolean | null
          is_independent: boolean | null
          is_recommended: boolean
          is_verified: boolean | null
          last_scraped_at: string | null
          legal_name: string | null
          logo_url: string | null
          name: string
          original_price: number | null
          overall_rating: number | null
          payment_methods: string[] | null
          precio_fuente: string | null
          precio_periodo: string | null
          precio_promo_clp: number | null
          precio_regex: string | null
          precio_regular_clp: number | null
          precio_url: string | null
          precio_verificado_at: string | null
          price_period: string
          price_rating: number | null
          promo_price: number | null
          pros: string[] | null
          ranking_badges: string[]
          ranking_features: string[]
          ranking_position: number | null
          reputation_sync_enabled: boolean
          site_type: string | null
          slug: string
          social_media: Json | null
          speed_rating: number | null
          support_rating: number | null
          technologies: string[] | null
          total_reviews: number | null
          unique_selling_point: string | null
          updated_at: string | null
          uptime_guarantee: string | null
          verified_reviews: number | null
          website: string | null
          website_status: string | null
          year_founded: number | null
        }
        ComputedFields: never
        Insert: {
          benchmark_enabled?: boolean
          benchmark_target_url?: string | null
          border_color?: string | null
          button_color?: string | null
          claimed_at?: string | null
          claimed_by?: string | null
          cons?: string[] | null
          contact_address?: string | null
          contact_email?: string | null
          contact_hours?: string | null
          contact_phone?: string | null
          corporate_group?: string | null
          correction_date?: string | null
          correction_note?: string | null
          country?: string
          created_at?: string | null
          cta_micro_copy?: string | null
          cta_text?: string | null
          curated_at?: string | null
          curation_notes?: string | null
          data_confidence?: Json | null
          datacenter_certifications?: string | null
          datacenter_certifications_sources?: string[] | null
          datacenter_location?: string | null
          description?: string | null
          description_editorial?: string | null
          display_name_first?: string | null
          display_name_first_color?: string | null
          display_name_second?: string | null
          display_name_second_color?: string | null
          editorial_summary?: string | null
          fecha_verificacion?: string | null
          foundation_year?: number | null
          fuentes?: string | null
          has_migration_free?: boolean | null
          has_ssl_free?: boolean | null
          id?: string
          is_curated?: boolean | null
          is_fake_comparison?: boolean | null
          is_featured?: boolean | null
          is_independent?: boolean | null
          is_recommended?: boolean
          is_verified?: boolean | null
          last_scraped_at?: string | null
          legal_name?: string | null
          logo_url?: string | null
          name: string
          original_price?: number | null
          overall_rating?: number | null
          payment_methods?: string[] | null
          precio_fuente?: string | null
          precio_periodo?: string | null
          precio_promo_clp?: number | null
          precio_regex?: string | null
          precio_regular_clp?: number | null
          precio_url?: string | null
          precio_verificado_at?: string | null
          price_period?: string
          price_rating?: number | null
          promo_price?: number | null
          pros?: string[] | null
          ranking_badges?: string[]
          ranking_features?: string[]
          ranking_position?: number | null
          reputation_sync_enabled?: boolean
          site_type?: string | null
          slug: string
          social_media?: Json | null
          speed_rating?: number | null
          support_rating?: number | null
          technologies?: string[] | null
          total_reviews?: number | null
          unique_selling_point?: string | null
          updated_at?: string | null
          uptime_guarantee?: string | null
          verified_reviews?: number | null
          website?: string | null
          website_status?: string | null
          year_founded?: number | null
        }
        Update: {
          benchmark_enabled?: boolean
          benchmark_target_url?: string | null
          border_color?: string | null
          button_color?: string | null
          claimed_at?: string | null
          claimed_by?: string | null
          cons?: string[] | null
          contact_address?: string | null
          contact_email?: string | null
          contact_hours?: string | null
          contact_phone?: string | null
          corporate_group?: string | null
          correction_date?: string | null
          correction_note?: string | null
          country?: string
          created_at?: string | null
          cta_micro_copy?: string | null
          cta_text?: string | null
          curated_at?: string | null
          curation_notes?: string | null
          data_confidence?: Json | null
          datacenter_certifications?: string | null
          datacenter_certifications_sources?: string[] | null
          datacenter_location?: string | null
          description?: string | null
          description_editorial?: string | null
          display_name_first?: string | null
          display_name_first_color?: string | null
          display_name_second?: string | null
          display_name_second_color?: string | null
          editorial_summary?: string | null
          fecha_verificacion?: string | null
          foundation_year?: number | null
          fuentes?: string | null
          has_migration_free?: boolean | null
          has_ssl_free?: boolean | null
          id?: string
          is_curated?: boolean | null
          is_fake_comparison?: boolean | null
          is_featured?: boolean | null
          is_independent?: boolean | null
          is_recommended?: boolean
          is_verified?: boolean | null
          last_scraped_at?: string | null
          legal_name?: string | null
          logo_url?: string | null
          name?: string
          original_price?: number | null
          overall_rating?: number | null
          payment_methods?: string[] | null
          precio_fuente?: string | null
          precio_periodo?: string | null
          precio_promo_clp?: number | null
          precio_regex?: string | null
          precio_regular_clp?: number | null
          precio_url?: string | null
          precio_verificado_at?: string | null
          price_period?: string
          price_rating?: number | null
          promo_price?: number | null
          pros?: string[] | null
          ranking_badges?: string[]
          ranking_features?: string[]
          ranking_position?: number | null
          reputation_sync_enabled?: boolean
          site_type?: string | null
          slug?: string
          social_media?: Json | null
          speed_rating?: number | null
          support_rating?: number | null
          technologies?: string[] | null
          total_reviews?: number | null
          unique_selling_point?: string | null
          updated_at?: string | null
          uptime_guarantee?: string | null
          verified_reviews?: number | null
          website?: string | null
          website_status?: string | null
          year_founded?: number | null
        }
        Relationships: []
      }
      hosting_plans: {
        Row: {
          bandwidth: string | null
          company_id: string
          created_at: string | null
          display_order: number | null
          domains_allowed: number | null
          features: Json | null
          id: string
          is_active: boolean | null
          name: string
          price_monthly: number | null
          storage_gb: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          bandwidth?: string | null
          company_id: string
          created_at?: string | null
          display_order?: number | null
          domains_allowed?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          name: string
          price_monthly?: number | null
          storage_gb?: number | null
          updated_at?: string | null
        }
        Update: {
          bandwidth?: string | null
          company_id?: string
          created_at?: string | null
          display_order?: number | null
          domains_allowed?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          name?: string
          price_monthly?: number | null
          storage_gb?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hosting_plans_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      hosting_review_submissions: {
        Row: {
          comment: string
          created_at: string
          id: string
          ip_hash: string | null
          moderated_at: string | null
          moderated_by: string | null
          moderation_notes: string | null
          provider_name: string
          rating_overall: number
          rating_price: number | null
          rating_speed: number | null
          rating_support: number | null
          reviewer_email: string
          reviewer_name: string
          status: string
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          comment: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          provider_name: string
          rating_overall: number
          rating_price?: number | null
          rating_speed?: number | null
          rating_support?: number | null
          reviewer_email: string
          reviewer_name: string
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          comment?: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          provider_name?: string
          rating_overall?: number
          rating_price?: number | null
          rating_speed?: number | null
          rating_support?: number | null
          reviewer_email?: string
          reviewer_name?: string
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      hosting_reviews: {
        Row: {
          comment: string
          company_id: string
          cons: string[] | null
          created_at: string | null
          customer_duration: string | null
          helpful_count: number | null
          id: string
          is_verified_customer: boolean | null
          moderated_at: string | null
          moderated_by: string | null
          moderation_notes: string | null
          overall_rating: number
          price_rating: number | null
          pros: string[] | null
          speed_rating: number | null
          status: Database["public"]["Enums"]["review_status"] | null
          support_rating: number | null
          title: string | null
          updated_at: string | null
          user_id: string
          verification_email: string | null
          verification_method: string | null
          verification_proof_url: string | null
          would_recommend: boolean | null
        }
        ComputedFields: never
        Insert: {
          comment: string
          company_id: string
          cons?: string[] | null
          created_at?: string | null
          customer_duration?: string | null
          helpful_count?: number | null
          id?: string
          is_verified_customer?: boolean | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          overall_rating: number
          price_rating?: number | null
          pros?: string[] | null
          speed_rating?: number | null
          status?: Database["public"]["Enums"]["review_status"] | null
          support_rating?: number | null
          title?: string | null
          updated_at?: string | null
          user_id: string
          verification_email?: string | null
          verification_method?: string | null
          verification_proof_url?: string | null
          would_recommend?: boolean | null
        }
        Update: {
          comment?: string
          company_id?: string
          cons?: string[] | null
          created_at?: string | null
          customer_duration?: string | null
          helpful_count?: number | null
          id?: string
          is_verified_customer?: boolean | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          overall_rating?: number
          price_rating?: number | null
          pros?: string[] | null
          speed_rating?: number | null
          status?: Database["public"]["Enums"]["review_status"] | null
          support_rating?: number | null
          title?: string | null
          updated_at?: string | null
          user_id?: string
          verification_email?: string | null
          verification_method?: string | null
          verification_proof_url?: string | null
          would_recommend?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "hosting_reviews_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      job_boards_data: {
        Row: {
          created_at: string | null
          domain_id: string
          id: string
          platforms_searched: string[] | null
          platforms_with_presence: number | null
          results: Json | null
          scraped_at: string | null
          search_term: string | null
          total_jobs_found: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          domain_id: string
          id?: string
          platforms_searched?: string[] | null
          platforms_with_presence?: number | null
          results?: Json | null
          scraped_at?: string | null
          search_term?: string | null
          total_jobs_found?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          domain_id?: string
          id?: string
          platforms_searched?: string[] | null
          platforms_with_presence?: number | null
          results?: Json | null
          scraped_at?: string | null
          search_term?: string | null
          total_jobs_found?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_boards_data_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: true
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      latam_site_checks: {
        Row: {
          asn: string | null
          asn_org: string | null
          checked_at: string
          checked_url: string
          company_id: string
          created_at: string
          error: string | null
          http_status: number | null
          id: string
          resolved_ip: string | null
          ssl_issuer: string | null
          ssl_valid_from: string | null
          ssl_valid_to: string | null
          ttfb_ms: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asn?: string | null
          asn_org?: string | null
          checked_at?: string
          checked_url: string
          company_id: string
          created_at?: string
          error?: string | null
          http_status?: number | null
          id?: string
          resolved_ip?: string | null
          ssl_issuer?: string | null
          ssl_valid_from?: string | null
          ssl_valid_to?: string | null
          ttfb_ms?: number | null
          updated_at?: string
        }
        Update: {
          asn?: string | null
          asn_org?: string | null
          checked_at?: string
          checked_url?: string
          company_id?: string
          created_at?: string
          error?: string | null
          http_status?: number | null
          id?: string
          resolved_ip?: string | null
          ssl_issuer?: string | null
          ssl_valid_from?: string | null
          ssl_valid_to?: string | null
          ttfb_ms?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "latam_site_checks_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      my_domain_portfolio: {
        Row: {
          annual_cost: number | null
          created_at: string | null
          domain_name: string
          id: string
          inquiries_count: number | null
          is_for_sale: boolean | null
          listing_price: number | null
          notes: string | null
          page_views: number | null
          purchase_date: string | null
          purchase_price: number | null
          purchase_reference: string | null
          purchase_source: string | null
          renewal_date: string | null
          sale_status: Database["public"]["Enums"]["domain_sale_status"] | null
          tld: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          annual_cost?: number | null
          created_at?: string | null
          domain_name: string
          id?: string
          inquiries_count?: number | null
          is_for_sale?: boolean | null
          listing_price?: number | null
          notes?: string | null
          page_views?: number | null
          purchase_date?: string | null
          purchase_price?: number | null
          purchase_reference?: string | null
          purchase_source?: string | null
          renewal_date?: string | null
          sale_status?: Database["public"]["Enums"]["domain_sale_status"] | null
          tld?: string | null
          updated_at?: string | null
        }
        Update: {
          annual_cost?: number | null
          created_at?: string | null
          domain_name?: string
          id?: string
          inquiries_count?: number | null
          is_for_sale?: boolean | null
          listing_price?: number | null
          notes?: string | null
          page_views?: number | null
          purchase_date?: string | null
          purchase_price?: number | null
          purchase_reference?: string | null
          purchase_source?: string | null
          renewal_date?: string | null
          sale_status?: Database["public"]["Enums"]["domain_sale_status"] | null
          tld?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      news_articles: {
        Row: {
          category: string | null
          created_at: string | null
          excerpt: string | null
          id: string
          image_url: string | null
          indexed: boolean | null
          original_source: string | null
          original_url: string | null
          published_at: string | null
          rewritten_content: string
          slug: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          excerpt?: string | null
          id?: string
          image_url?: string | null
          indexed?: boolean | null
          original_source?: string | null
          original_url?: string | null
          published_at?: string | null
          rewritten_content: string
          slug: string
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          excerpt?: string | null
          id?: string
          image_url?: string | null
          indexed?: boolean | null
          original_source?: string | null
          original_url?: string | null
          published_at?: string | null
          rewritten_content?: string
          slug?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      performance_metrics: {
        Row: {
          created_at: string | null
          cumulative_layout_shift: number | null
          domain_id: string
          first_contentful_paint_ms: number | null
          id: string
          largest_contentful_paint_ms: number | null
          load_time_ms: number | null
          measured_at: string | null
          page_size_kb: number | null
          pagespeed_score: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          cumulative_layout_shift?: number | null
          domain_id: string
          first_contentful_paint_ms?: number | null
          id?: string
          largest_contentful_paint_ms?: number | null
          load_time_ms?: number | null
          measured_at?: string | null
          page_size_kb?: number | null
          pagespeed_score?: number | null
        }
        Update: {
          created_at?: string | null
          cumulative_layout_shift?: number | null
          domain_id?: string
          first_contentful_paint_ms?: number | null
          id?: string
          largest_contentful_paint_ms?: number | null
          load_time_ms?: number | null
          measured_at?: string | null
          page_size_kb?: number | null
          pagespeed_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "performance_metrics_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: true
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      price_checks: {
        Row: {
          delta_pct: number | null
          fetched_at: string
          id: string
          needs_review: boolean
          precio_detectado_clp: number | null
          provider_id: string
          raw_snippet: string | null
          source_url: string
          status: string
        }
        ComputedFields: never
        Insert: {
          delta_pct?: number | null
          fetched_at?: string
          id?: string
          needs_review?: boolean
          precio_detectado_clp?: number | null
          provider_id: string
          raw_snippet?: string | null
          source_url: string
          status: string
        }
        Update: {
          delta_pct?: number | null
          fetched_at?: string
          id?: string
          needs_review?: boolean
          precio_detectado_clp?: number | null
          provider_id?: string
          raw_snippet?: string | null
          source_url?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_checks_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      public_complaints: {
        Row: {
          admin_notes: string | null
          category: Database["public"]["Enums"]["complaint_category"]
          company_id: string
          created_at: string
          description: string
          email_verified: boolean
          evidence_url: string | null
          id: string
          incident_date: string | null
          ip_hash: string | null
          provider_responded_at: string | null
          provider_responded_by: string | null
          provider_response: string | null
          reporter_email: string
          reporter_name: string | null
          severity: number
          status: Database["public"]["Enums"]["complaint_status"]
          title: string
          updated_at: string
          verified_at: string | null
          votes_count: number
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          category?: Database["public"]["Enums"]["complaint_category"]
          company_id: string
          created_at?: string
          description: string
          email_verified?: boolean
          evidence_url?: string | null
          id?: string
          incident_date?: string | null
          ip_hash?: string | null
          provider_responded_at?: string | null
          provider_responded_by?: string | null
          provider_response?: string | null
          reporter_email: string
          reporter_name?: string | null
          severity?: number
          status?: Database["public"]["Enums"]["complaint_status"]
          title: string
          updated_at?: string
          verified_at?: string | null
          votes_count?: number
        }
        Update: {
          admin_notes?: string | null
          category?: Database["public"]["Enums"]["complaint_category"]
          company_id?: string
          created_at?: string
          description?: string
          email_verified?: boolean
          evidence_url?: string | null
          id?: string
          incident_date?: string | null
          ip_hash?: string | null
          provider_responded_at?: string | null
          provider_responded_by?: string | null
          provider_response?: string | null
          reporter_email?: string
          reporter_name?: string | null
          severity?: number
          status?: Database["public"]["Enums"]["complaint_status"]
          title?: string
          updated_at?: string
          verified_at?: string | null
          votes_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "public_complaints_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      reputation_snapshots: {
        Row: {
          company_id: string
          created_at: string
          id: string
          main_complaints: Json | null
          measured_at: string
          methodology_version: string
          note: string | null
          sentiment_score: number | null
          severity: string | null
          sources: Json | null
          texts_extracted: number | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          main_complaints?: Json | null
          measured_at?: string
          methodology_version?: string
          note?: string | null
          sentiment_score?: number | null
          severity?: string | null
          sources?: Json | null
          texts_extracted?: number | null
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          main_complaints?: Json | null
          measured_at?: string
          methodology_version?: string
          note?: string | null
          sentiment_score?: number | null
          severity?: string | null
          sources?: Json | null
          texts_extracted?: number | null
        }
        Relationships: []
      }
      reverse_ip_cache: {
        Row: {
          cached_at: string | null
          created_at: string | null
          domain_count: number | null
          domains: NonNullable<Json>
          expires_at: string | null
          id: string
          ip_prefix: string
        }
        ComputedFields: never
        Insert: {
          cached_at?: string | null
          created_at?: string | null
          domain_count?: number | null
          domains?: NonNullable<Json>
          expires_at?: string | null
          id?: string
          ip_prefix: string
        }
        Update: {
          cached_at?: string | null
          created_at?: string | null
          domain_count?: number | null
          domains?: NonNullable<Json>
          expires_at?: string | null
          id?: string
          ip_prefix?: string
        }
        Relationships: []
      }
      review_helpful_votes: {
        Row: {
          created_at: string | null
          id: string
          ip_address: unknown
          review_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          ip_address?: unknown
          review_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          ip_address?: unknown
          review_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "review_helpful_votes_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "hosting_reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_helpful_votes_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "hosting_reviews_public"
            referencedColumns: ["id"]
          },
        ]
      }
      review_responses: {
        Row: {
          company_id: string
          created_at: string | null
          id: string
          responded_by: string
          response_text: string
          review_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string | null
          id?: string
          responded_by: string
          response_text: string
          review_id: string
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          id?: string
          responded_by?: string
          response_text?: string
          review_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "review_responses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_responses_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: true
            referencedRelation: "hosting_reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_responses_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: true
            referencedRelation: "hosting_reviews_public"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          author_email: string
          author_name: string
          comment: string
          created_at: string
          id: string
          moderated_at: string | null
          moderated_by: string | null
          provider_slug: string
          rating: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_email: string
          author_name: string
          comment: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          provider_slug: string
          rating: number
          status?: string
          updated_at?: string
        }
        Update: {
          author_email?: string
          author_name?: string
          comment?: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          provider_slug?: string
          rating?: number
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_audit_domains: {
        Row: {
          country_code: string | null
          created_at: string
          current_score: number | null
          domain: string
          id: string
          is_active: boolean
          language_code: string | null
          last_audited_at: string | null
          subscription_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          current_score?: number | null
          domain: string
          id?: string
          is_active?: boolean
          language_code?: string | null
          last_audited_at?: string | null
          subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          country_code?: string | null
          created_at?: string
          current_score?: number | null
          domain?: string
          id?: string
          is_active?: boolean
          language_code?: string | null
          last_audited_at?: string | null
          subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_audit_domains_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "seo_audit_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_audit_issues: {
        Row: {
          affected_url: string | null
          audit_id: string
          category: Database["public"]["Enums"]["seo_issue_category"]
          created_at: string
          description: string | null
          details: Json | null
          id: string
          impact_score: number | null
          recommendation: string | null
          severity: Database["public"]["Enums"]["seo_issue_severity"]
          title: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          affected_url?: string | null
          audit_id: string
          category: Database["public"]["Enums"]["seo_issue_category"]
          created_at?: string
          description?: string | null
          details?: Json | null
          id?: string
          impact_score?: number | null
          recommendation?: string | null
          severity: Database["public"]["Enums"]["seo_issue_severity"]
          title: string
          user_id?: string | null
        }
        Update: {
          affected_url?: string | null
          audit_id?: string
          category?: Database["public"]["Enums"]["seo_issue_category"]
          created_at?: string
          description?: string | null
          details?: Json | null
          id?: string
          impact_score?: number | null
          recommendation?: string | null
          severity?: Database["public"]["Enums"]["seo_issue_severity"]
          title?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_audit_issues_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "seo_audits"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_audit_keywords: {
        Row: {
          cpc: number | null
          difficulty: number | null
          domain_id: string
          id: string
          keyword: string
          measured_at: string
          position: number | null
          previous_position: number | null
          search_volume: number | null
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cpc?: number | null
          difficulty?: number | null
          domain_id: string
          id?: string
          keyword: string
          measured_at?: string
          position?: number | null
          previous_position?: number | null
          search_volume?: number | null
          url?: string | null
          user_id: string
        }
        Update: {
          cpc?: number | null
          difficulty?: number | null
          domain_id?: string
          id?: string
          keyword?: string
          measured_at?: string
          position?: number | null
          previous_position?: number | null
          search_volume?: number | null
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_audit_keywords_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "seo_audit_domains"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_audit_leads: {
        Row: {
          contacted: boolean | null
          converted: boolean | null
          created_at: string
          domain: string
          email: string | null
          id: string
          mini_audit_id: string | null
          mini_score: number | null
          name: string | null
          phone: string | null
          source: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          contacted?: boolean | null
          converted?: boolean | null
          created_at?: string
          domain: string
          email?: string | null
          id?: string
          mini_audit_id?: string | null
          mini_score?: number | null
          name?: string | null
          phone?: string | null
          source?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          contacted?: boolean | null
          converted?: boolean | null
          created_at?: string
          domain?: string
          email?: string | null
          id?: string
          mini_audit_id?: string | null
          mini_score?: number | null
          name?: string | null
          phone?: string | null
          source?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_audit_leads_mini_audit_id_fkey"
            columns: ["mini_audit_id"]
            isOneToOne: false
            referencedRelation: "seo_audits"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_audit_rate_limit: {
        Row: {
          bucket_date: string
          count: number
          ip_hash: string
          last_request_at: string
        }
        ComputedFields: never
        Insert: {
          bucket_date?: string
          count?: number
          ip_hash: string
          last_request_at?: string
        }
        Update: {
          bucket_date?: string
          count?: number
          ip_hash?: string
          last_request_at?: string
        }
        Relationships: []
      }
      seo_audit_subscriptions: {
        Row: {
          audit_frequency: string
          created_at: string
          current_period_end: string | null
          domains_quota: number
          id: string
          keywords_quota: number
          payment_provider: string | null
          payment_subscription_id: string | null
          plan: Database["public"]["Enums"]["seo_audit_plan"]
          status: Database["public"]["Enums"]["seo_audit_sub_status"]
          trial_ends_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audit_frequency?: string
          created_at?: string
          current_period_end?: string | null
          domains_quota?: number
          id?: string
          keywords_quota?: number
          payment_provider?: string | null
          payment_subscription_id?: string | null
          plan?: Database["public"]["Enums"]["seo_audit_plan"]
          status?: Database["public"]["Enums"]["seo_audit_sub_status"]
          trial_ends_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          audit_frequency?: string
          created_at?: string
          current_period_end?: string | null
          domains_quota?: number
          id?: string
          keywords_quota?: number
          payment_provider?: string | null
          payment_subscription_id?: string | null
          plan?: Database["public"]["Enums"]["seo_audit_plan"]
          status?: Database["public"]["Enums"]["seo_audit_sub_status"]
          trial_ends_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      seo_audits: {
        Row: {
          completed_at: string | null
          cost_usd: number | null
          created_at: string
          domain: string
          domain_id: string | null
          error_message: string | null
          id: string
          is_mini: boolean
          report_data: NonNullable<Json>
          score_backlinks: number | null
          score_content: number | null
          score_serp: number | null
          score_technical: number | null
          score_total: number | null
          score_ux: number | null
          started_at: string | null
          status: Database["public"]["Enums"]["seo_audit_status"]
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          cost_usd?: number | null
          created_at?: string
          domain: string
          domain_id?: string | null
          error_message?: string | null
          id?: string
          is_mini?: boolean
          report_data?: NonNullable<Json>
          score_backlinks?: number | null
          score_content?: number | null
          score_serp?: number | null
          score_technical?: number | null
          score_total?: number | null
          score_ux?: number | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["seo_audit_status"]
          user_id?: string | null
        }
        Update: {
          completed_at?: string | null
          cost_usd?: number | null
          created_at?: string
          domain?: string
          domain_id?: string | null
          error_message?: string | null
          id?: string
          is_mini?: boolean
          report_data?: NonNullable<Json>
          score_backlinks?: number | null
          score_content?: number | null
          score_serp?: number | null
          score_technical?: number | null
          score_total?: number | null
          score_ux?: number | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["seo_audit_status"]
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_audits_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "seo_audit_domains"
            referencedColumns: ["id"]
          },
        ]
      }
      sii_data: {
        Row: {
          business_activity: string | null
          company_name: string | null
          created_at: string | null
          domain_id: string
          found_in_sii: boolean | null
          id: string
          rut_found: string | null
          scraped_at: string | null
          search_details: Json | null
          search_method: string | null
          search_term: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          business_activity?: string | null
          company_name?: string | null
          created_at?: string | null
          domain_id: string
          found_in_sii?: boolean | null
          id?: string
          rut_found?: string | null
          scraped_at?: string | null
          search_details?: Json | null
          search_method?: string | null
          search_term?: string | null
          updated_at?: string | null
        }
        Update: {
          business_activity?: string | null
          company_name?: string | null
          created_at?: string | null
          domain_id?: string
          found_in_sii?: boolean | null
          id?: string
          rut_found?: string | null
          scraped_at?: string | null
          search_details?: Json | null
          search_method?: string | null
          search_term?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sii_data_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: true
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      ssl_info: {
        Row: {
          created_at: string | null
          domain_id: string
          https_redirect: boolean | null
          id: string
          security_headers: Json | null
          ssl_enabled: boolean | null
          ssl_expires_date: string | null
          ssl_grade: string | null
          ssl_issuer: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          domain_id: string
          https_redirect?: boolean | null
          id?: string
          security_headers?: Json | null
          ssl_enabled?: boolean | null
          ssl_expires_date?: string | null
          ssl_grade?: string | null
          ssl_issuer?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          domain_id?: string
          https_redirect?: boolean | null
          id?: string
          security_headers?: Json | null
          ssl_enabled?: boolean | null
          ssl_expires_date?: string | null
          ssl_grade?: string | null
          ssl_issuer?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ssl_info_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: true
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      tech_stack: {
        Row: {
          analytics_tools: string[] | null
          cdn_provider: string | null
          cms_detected: string | null
          country_location: string | null
          created_at: string | null
          database_type: string | null
          detected_at: string | null
          domain_id: string
          framework_detected: string | null
          hosting_provider: string | null
          id: string
          programming_language: string | null
          server_software: string | null
        }
        ComputedFields: never
        Insert: {
          analytics_tools?: string[] | null
          cdn_provider?: string | null
          cms_detected?: string | null
          country_location?: string | null
          created_at?: string | null
          database_type?: string | null
          detected_at?: string | null
          domain_id: string
          framework_detected?: string | null
          hosting_provider?: string | null
          id?: string
          programming_language?: string | null
          server_software?: string | null
        }
        Update: {
          analytics_tools?: string[] | null
          cdn_provider?: string | null
          cms_detected?: string | null
          country_location?: string | null
          created_at?: string | null
          database_type?: string | null
          detected_at?: string | null
          domain_id?: string
          framework_detected?: string | null
          hosting_provider?: string | null
          id?: string
          programming_language?: string | null
          server_software?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tech_stack_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: true
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      uptime_pings: {
        Row: {
          company_id: string
          error: string | null
          id: number
          measured_at: string
          ok: boolean
          region: string | null
          status_code: number | null
          total_ms: number | null
          ttfb_ms: number | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          error?: string | null
          id?: number
          measured_at?: string
          ok?: boolean
          region?: string | null
          status_code?: number | null
          total_ms?: number | null
          ttfb_ms?: number | null
        }
        Update: {
          company_id?: string
          error?: string | null
          id?: number
          measured_at?: string
          ok?: boolean
          region?: string | null
          status_code?: number | null
          total_ms?: number | null
          ttfb_ms?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "uptime_pings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      whois_info: {
        Row: {
          address: string | null
          cached_at: string | null
          created_at: string
          created_date: string | null
          dnssec_status: string | null
          domain_id: string
          email: string | null
          expires_date: string | null
          id: string
          name_servers: string[] | null
          organization: string | null
          owner_name: string | null
          phone: string | null
          registrar: string | null
          registry_lock: boolean | null
          status: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          cached_at?: string | null
          created_at?: string
          created_date?: string | null
          dnssec_status?: string | null
          domain_id: string
          email?: string | null
          expires_date?: string | null
          id?: string
          name_servers?: string[] | null
          organization?: string | null
          owner_name?: string | null
          phone?: string | null
          registrar?: string | null
          registry_lock?: boolean | null
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          cached_at?: string | null
          created_at?: string
          created_date?: string | null
          dnssec_status?: string | null
          domain_id?: string
          email?: string | null
          expires_date?: string | null
          id?: string
          name_servers?: string[] | null
          organization?: string | null
          owner_name?: string | null
          phone?: string | null
          registrar?: string | null
          registry_lock?: boolean | null
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whois_info_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: true
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      hosting_reviews_public: {
        Row: {
          comment: string | null
          company_id: string | null
          cons: string[] | null
          created_at: string | null
          customer_duration: string | null
          helpful_count: number | null
          id: string | null
          is_verified_customer: boolean | null
          moderated_at: string | null
          moderated_by: string | null
          moderation_notes: string | null
          overall_rating: number | null
          price_rating: number | null
          pros: string[] | null
          speed_rating: number | null
          status: Database["public"]["Enums"]["review_status"] | null
          support_rating: number | null
          title: string | null
          updated_at: string | null
          user_id: string | null
          verification_method: string | null
          verification_proof_url: string | null
          would_recommend: boolean | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          company_id?: string | null
          cons?: string[] | null
          created_at?: string | null
          customer_duration?: string | null
          helpful_count?: number | null
          id?: string | null
          is_verified_customer?: boolean | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          overall_rating?: number | null
          price_rating?: number | null
          pros?: string[] | null
          speed_rating?: number | null
          status?: Database["public"]["Enums"]["review_status"] | null
          support_rating?: number | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
          verification_method?: string | null
          verification_proof_url?: string | null
          would_recommend?: boolean | null
        }
        Update: {
          comment?: string | null
          company_id?: string | null
          cons?: string[] | null
          created_at?: string | null
          customer_duration?: string | null
          helpful_count?: number | null
          id?: string | null
          is_verified_customer?: boolean | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          overall_rating?: number | null
          price_rating?: number | null
          pros?: string[] | null
          speed_rating?: number | null
          status?: Database["public"]["Enums"]["review_status"] | null
          support_rating?: number | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
          verification_method?: string | null
          verification_proof_url?: string | null
          would_recommend?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "hosting_reviews_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      public_complaints_public: {
        Row: {
          category: Database["public"]["Enums"]["complaint_category"] | null
          company_id: string | null
          created_at: string | null
          description: string | null
          email_verified: boolean | null
          evidence_url: string | null
          id: string | null
          incident_date: string | null
          provider_responded_at: string | null
          provider_responded_by: string | null
          provider_response: string | null
          severity: number | null
          status: Database["public"]["Enums"]["complaint_status"] | null
          title: string | null
          updated_at: string | null
          verified_at: string | null
          votes_count: number | null
        }
        ComputedFields: never
        Insert: {
          category?: Database["public"]["Enums"]["complaint_category"] | null
          company_id?: string | null
          created_at?: string | null
          description?: string | null
          email_verified?: boolean | null
          evidence_url?: string | null
          id?: string | null
          incident_date?: string | null
          provider_responded_at?: string | null
          provider_responded_by?: string | null
          provider_response?: string | null
          severity?: number | null
          status?: Database["public"]["Enums"]["complaint_status"] | null
          title?: string | null
          updated_at?: string | null
          verified_at?: string | null
          votes_count?: number | null
        }
        Update: {
          category?: Database["public"]["Enums"]["complaint_category"] | null
          company_id?: string | null
          created_at?: string | null
          description?: string | null
          email_verified?: boolean | null
          evidence_url?: string | null
          id?: string | null
          incident_date?: string | null
          provider_responded_at?: string | null
          provider_responded_by?: string | null
          provider_response?: string | null
          severity?: number | null
          status?: Database["public"]["Enums"]["complaint_status"] | null
          title?: string | null
          updated_at?: string | null
          verified_at?: string | null
          votes_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "public_complaints_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "hosting_companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      get_company_reputation: {
        Args: { _company_id: string }
        Returns: {
          company_id: string
          internal_complaints_12m: number
          internal_complaints_high: number
          last_synced_at: string
          main_complaints: Json
          sentiment_score: number
          severity: string
          sources: Json
          verified_reviews_avg: number
          verified_reviews_count: number
        }[]
      }
      get_public_domains: {
        Args: Record<PropertyKey, never>
        Returns: {
          analyzed_at: string
          business_type: string
          cms_detected: string
          country_location: string
          domain: string
          framework_detected: string
          hosting_provider: string
          is_active: boolean
          source: string
          timestamp: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      verify_cron_secret: { Args: { _candidate: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "hosting_provider" | "user"
      certification_status: "pending" | "active" | "expired" | "revoked"
      certification_tier: "free" | "premium"
      complaint_category:
        | "service_quality"
        | "support"
        | "billing"
        | "downtime"
        | "cancellation"
        | "misleading_advertising"
        | "other"
      complaint_status:
        | "pending_verification"
        | "verified"
        | "resolved"
        | "rejected"
        | "flagged"
      domain_opportunity_status:
        | "pending_analysis"
        | "analyzed"
        | "discarded"
        | "queued_for_buy"
        | "purchased"
        | "failed"
      domain_sale_status: "available" | "negotiating" | "sold" | "not_for_sale"
      inquiry_status:
        | "new"
        | "contacted"
        | "negotiating"
        | "closed"
        | "rejected"
      review_status: "pending" | "approved" | "rejected" | "flagged"
      seo_audit_plan: "starter" | "pro" | "agency"
      seo_audit_status: "queued" | "running" | "completed" | "failed"
      seo_audit_sub_status:
        | "trialing"
        | "active"
        | "past_due"
        | "canceled"
        | "paused"
      seo_issue_category:
        | "technical"
        | "on_page"
        | "content"
        | "backlinks"
        | "ux"
        | "mobile"
        | "security"
        | "schema"
        | "international"
      seo_issue_severity: "critical" | "high" | "medium" | "low" | "info"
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
      app_role: ["admin", "hosting_provider", "user"],
      certification_status: ["pending", "active", "expired", "revoked"],
      certification_tier: ["free", "premium"],
      complaint_category: [
        "service_quality",
        "support",
        "billing",
        "downtime",
        "cancellation",
        "misleading_advertising",
        "other",
      ],
      complaint_status: [
        "pending_verification",
        "verified",
        "resolved",
        "rejected",
        "flagged",
      ],
      domain_opportunity_status: [
        "pending_analysis",
        "analyzed",
        "discarded",
        "queued_for_buy",
        "purchased",
        "failed",
      ],
      domain_sale_status: ["available", "negotiating", "sold", "not_for_sale"],
      inquiry_status: ["new", "contacted", "negotiating", "closed", "rejected"],
      review_status: ["pending", "approved", "rejected", "flagged"],
      seo_audit_plan: ["starter", "pro", "agency"],
      seo_audit_status: ["queued", "running", "completed", "failed"],
      seo_audit_sub_status: [
        "trialing",
        "active",
        "past_due",
        "canceled",
        "paused",
      ],
      seo_issue_category: [
        "technical",
        "on_page",
        "content",
        "backlinks",
        "ux",
        "mobile",
        "security",
        "schema",
        "international",
      ],
      seo_issue_severity: ["critical", "high", "medium", "low", "info"],
    },
  },
} as const
