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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      ai_access_state: {
        Row: {
          owner_id: string
          paused_status: number
          reason: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          owner_id: string
          paused_status: number
          reason: string
          updated_at?: string
        }
        Update: {
          owner_id?: string
          paused_status?: number
          reason?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_conversation_history: {
        Row: {
          conversation_id: string
          messages: NonNullable<Json>
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          messages?: NonNullable<Json>
          owner_id: string
          updated_at?: string
        }
        Update: {
          conversation_id?: string
          messages?: NonNullable<Json>
          owner_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_conversation_history_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: true
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      arrival_feedback: {
        Row: {
          arrival_id: string
          buyer_id: string
          comment: string
          condition: string
          created_at: string
          delivered: boolean
          id: string
          provider_id: string
          rating: number | null
        }
        ComputedFields: never
        Insert: {
          arrival_id: string
          buyer_id: string
          comment?: string
          condition: string
          created_at?: string
          delivered: boolean
          id?: string
          provider_id: string
          rating?: number | null
        }
        Update: {
          arrival_id?: string
          buyer_id?: string
          comment?: string
          condition?: string
          created_at?: string
          delivered?: boolean
          id?: string
          provider_id?: string
          rating?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "arrival_feedback_arrival_id_fkey"
            columns: ["arrival_id"]
            isOneToOne: true
            referencedRelation: "conversation_arrivals"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author: string
          category: string
          content: string
          created_at: string
          excerpt: string
          id: string
          published_at: string
          slot: string
          slug: string
          sources: NonNullable<Json>
          status: string
          tags: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          category?: string
          content: string
          created_at?: string
          excerpt: string
          id?: string
          published_at?: string
          slot: string
          slug: string
          sources?: NonNullable<Json>
          status?: string
          tags?: string[]
          title: string
        }
        Update: {
          author?: string
          category?: string
          content?: string
          created_at?: string
          excerpt?: string
          id?: string
          published_at?: string
          slot?: string
          slug?: string
          sources?: NonNullable<Json>
          status?: string
          tags?: string[]
          title?: string
        }
        Relationships: []
      }
      blog_runs: {
        Row: {
          error: string | null
          finished_at: string | null
          slot: string
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          finished_at?: string | null
          slot: string
          started_at?: string
          status?: string
        }
        Update: {
          error?: string | null
          finished_at?: string | null
          slot?: string
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      business_leads: {
        Row: {
          company_name: string
          company_registration: boolean
          contact_name: string
          conversation_id: string | null
          created_at: string
          customs_clearance: boolean
          dangerous_goods: boolean
          email: string
          id: string
          message: string | null
          monthly_volume: string | null
          nuit: string | null
          order_number: string
          owner_id: string | null
          phone: string
          routes: string | null
          sector: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          company_name: string
          company_registration?: boolean
          contact_name: string
          conversation_id?: string | null
          created_at?: string
          customs_clearance?: boolean
          dangerous_goods?: boolean
          email: string
          id?: string
          message?: string | null
          monthly_volume?: string | null
          nuit?: string | null
          order_number?: string
          owner_id?: string | null
          phone: string
          routes?: string | null
          sector?: string | null
          status?: string
        }
        Update: {
          company_name?: string
          company_registration?: boolean
          contact_name?: string
          conversation_id?: string | null
          created_at?: string
          customs_clearance?: boolean
          dangerous_goods?: boolean
          email?: string
          id?: string
          message?: string | null
          monthly_volume?: string | null
          nuit?: string | null
          order_number?: string
          owner_id?: string | null
          phone?: string
          routes?: string | null
          sector?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_leads_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_contact_codes: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_party_rooms: {
        Row: {
          conversation_id: string
          created_at: string
          first_user: string
          request_id: string | null
          second_user: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          first_user: string
          request_id?: string | null
          second_user: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          first_user?: string
          request_id?: string | null
          second_user?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_party_rooms_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: true
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_party_rooms_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "market_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_arrivals: {
        Row: {
          buyer_id: string
          buyer_reminded_at: string | null
          cancelled_at: string | null
          conversation_id: string
          created_at: string
          created_by: string
          expected_at: string
          feedback_requested_at: string | null
          followup_at: string | null
          id: string
          note: string
          provider_id: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          buyer_reminded_at?: string | null
          cancelled_at?: string | null
          conversation_id: string
          created_at?: string
          created_by: string
          expected_at: string
          feedback_requested_at?: string | null
          followup_at?: string | null
          id?: string
          note?: string
          provider_id: string
        }
        Update: {
          buyer_id?: string
          buyer_reminded_at?: string | null
          cancelled_at?: string | null
          conversation_id?: string
          created_at?: string
          created_by?: string
          expected_at?: string
          feedback_requested_at?: string | null
          followup_at?: string | null
          id?: string
          note?: string
          provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_arrivals_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_attachments: {
        Row: {
          byte_size: number
          category: string
          conversation_id: string
          created_at: string
          file_name: string
          id: string
          message_id: string
          mime_type: string
          path: string
          uploader_id: string
        }
        ComputedFields: never
        Insert: {
          byte_size: number
          category: string
          conversation_id: string
          created_at?: string
          file_name: string
          id?: string
          message_id: string
          mime_type: string
          path: string
          uploader_id: string
        }
        Update: {
          byte_size?: number
          category?: string
          conversation_id?: string
          created_at?: string
          file_name?: string
          id?: string
          message_id?: string
          mime_type?: string
          path?: string
          uploader_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_attachments_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "conversation_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_members: {
        Row: {
          conversation_id: string
          last_read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          last_read_at?: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_members_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_reports: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          reason: string
          reporter_id: string
          resolution: string
          resolved_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          reason: string
          reporter_id: string
          resolution?: string
          resolved_at?: string | null
          status?: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string
          resolution?: string
          resolved_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_reports_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          kind: string
          order_number: string | null
          owner_id: string
          reference_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          order_number?: string | null
          owner_id: string
          reference_id?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          order_number?: string | null
          owner_id?: string
          reference_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      drivers: {
        Row: {
          active: boolean
          created_at: string
          full_name: string
          id: string
          phone: string
          plate: string | null
          user_id: string | null
          vehicle: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          full_name: string
          id?: string
          phone: string
          plate?: string | null
          user_id?: string | null
          vehicle?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          full_name?: string
          id?: string
          phone?: string
          plate?: string | null
          user_id?: string | null
          vehicle?: string | null
        }
        Relationships: []
      }
      market_orders: {
        Row: {
          buyer_name: string
          buyer_phone: string
          buyer_user_id: string
          created_at: string
          destination_city: string
          destination_province: string
          id: string
          note: string | null
          order_number: string
          product_id: string
          quantity: number
          seller_id: string
          seller_note: string | null
          status: string
          unit_price_mzn: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_name: string
          buyer_phone: string
          buyer_user_id: string
          created_at?: string
          destination_city: string
          destination_province: string
          id?: string
          note?: string | null
          order_number?: string
          product_id: string
          quantity: number
          seller_id: string
          seller_note?: string | null
          status?: string
          unit_price_mzn: number
          updated_at?: string
        }
        Update: {
          buyer_name?: string
          buyer_phone?: string
          buyer_user_id?: string
          created_at?: string
          destination_city?: string
          destination_province?: string
          id?: string
          note?: string | null
          order_number?: string
          product_id?: string
          quantity?: number
          seller_id?: string
          seller_note?: string | null
          status?: string
          unit_price_mzn?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "market_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "market_orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      market_products: {
        Row: {
          active: boolean
          category: string
          created_at: string
          description: string | null
          district: string | null
          id: string
          min_order: number
          photo_paths: string[]
          price_mzn: number
          province: string
          seller_id: string
          stock: number | null
          title: string
          unit: string
          weight_kg_per_unit: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          created_at?: string
          description?: string | null
          district?: string | null
          id?: string
          min_order?: number
          photo_paths?: string[]
          price_mzn: number
          province: string
          seller_id: string
          stock?: number | null
          title: string
          unit?: string
          weight_kg_per_unit?: number | null
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          description?: string | null
          district?: string | null
          id?: string
          min_order?: number
          photo_paths?: string[]
          price_mzn?: number
          province?: string
          seller_id?: string
          stock?: number | null
          title?: string
          unit?: string
          weight_kg_per_unit?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "market_products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      market_requests: {
        Row: {
          budget_mzn: number | null
          created_at: string
          details: string | null
          from_province: string | null
          id: string
          order_number: string
          quantity: string | null
          status: string
          title: string
          to_province: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          budget_mzn?: number | null
          created_at?: string
          details?: string | null
          from_province?: string | null
          id?: string
          order_number?: string
          quantity?: string | null
          status?: string
          title: string
          to_province: string
          user_id: string
        }
        Update: {
          budget_mzn?: number | null
          created_at?: string
          details?: string | null
          from_province?: string | null
          id?: string
          order_number?: string
          quantity?: string | null
          status?: string
          title?: string
          to_province?: string
          user_id?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          interest: string
          name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          interest?: string
          name?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          interest?: string
          name?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          read: boolean
          shipment_id: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          read?: boolean
          shipment_id?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read?: boolean
          shipment_id?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      pickup_requests: {
        Row: {
          cargo_type: string
          contact_name: string
          contact_phone: string
          created_at: string
          description: string
          destination: string
          dimensions: string | null
          documents: string[]
          estimate_mzn: number | null
          final_price_mzn: number | null
          id: string
          order_number: string
          origin: string
          pickup_address: string
          pickup_date: string | null
          quantity: string | null
          receiver_name: string
          receiver_phone: string
          shipment_id: string | null
          status: string
          team_note: string | null
          tracking_code: string
          user_id: string
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          cargo_type: string
          contact_name: string
          contact_phone: string
          created_at?: string
          description: string
          destination: string
          dimensions?: string | null
          documents?: string[]
          estimate_mzn?: number | null
          final_price_mzn?: number | null
          id?: string
          order_number?: string
          origin?: string
          pickup_address: string
          pickup_date?: string | null
          quantity?: string | null
          receiver_name: string
          receiver_phone: string
          shipment_id?: string | null
          status?: string
          team_note?: string | null
          tracking_code: string
          user_id: string
          weight_kg: number
        }
        Update: {
          cargo_type?: string
          contact_name?: string
          contact_phone?: string
          created_at?: string
          description?: string
          destination?: string
          dimensions?: string | null
          documents?: string[]
          estimate_mzn?: number | null
          final_price_mzn?: number | null
          id?: string
          order_number?: string
          origin?: string
          pickup_address?: string
          pickup_date?: string | null
          quantity?: string | null
          receiver_name?: string
          receiver_phone?: string
          shipment_id?: string | null
          status?: string
          team_note?: string | null
          tracking_code?: string
          user_id?: string
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "pickup_requests_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sellers: {
        Row: {
          bio: string | null
          created_at: string
          display_name: string
          district: string | null
          gps_district: string | null
          gps_province: string | null
          gps_verified_at: string | null
          id: string
          id_document: string | null
          id_photo_path: string | null
          kind: string
          license_path: string | null
          members_count: number | null
          nuit: string | null
          phone: string
          province: string
          selfie_path: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          display_name: string
          district?: string | null
          gps_district?: string | null
          gps_province?: string | null
          gps_verified_at?: string | null
          id?: string
          id_document?: string | null
          id_photo_path?: string | null
          kind?: string
          license_path?: string | null
          members_count?: number | null
          nuit?: string | null
          phone: string
          province: string
          selfie_path?: string | null
          status?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          display_name?: string
          district?: string | null
          gps_district?: string | null
          gps_province?: string | null
          gps_verified_at?: string | null
          id?: string
          id_document?: string | null
          id_photo_path?: string | null
          kind?: string
          license_path?: string | null
          members_count?: number | null
          nuit?: string | null
          phone?: string
          province?: string
          selfie_path?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      shipment_events: {
        Row: {
          created_at: string
          description: string
          id: string
          location: string | null
          shipment_id: string
          status: Database["public"]["Enums"]["shipment_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          location?: string | null
          shipment_id: string
          status: Database["public"]["Enums"]["shipment_status"]
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          location?: string | null
          shipment_id?: string
          status?: Database["public"]["Enums"]["shipment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "shipment_events_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_templates: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: NonNullable<Json>
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      shipments: {
        Row: {
          cargo_type: string
          created_at: string
          customer_user_id: string | null
          destination: string
          driver_id: string | null
          estimated_delivery: string | null
          id: string
          order_number: string
          origin: string
          receiver_name: string
          receiver_phone: string
          sender_name: string
          sender_phone: string
          status: Database["public"]["Enums"]["shipment_status"]
          tracking_code: string
          updated_at: string
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          cargo_type: string
          created_at?: string
          customer_user_id?: string | null
          destination: string
          driver_id?: string | null
          estimated_delivery?: string | null
          id?: string
          order_number?: string
          origin: string
          receiver_name: string
          receiver_phone: string
          sender_name: string
          sender_phone: string
          status?: Database["public"]["Enums"]["shipment_status"]
          tracking_code: string
          updated_at?: string
          weight?: number | null
        }
        Update: {
          cargo_type?: string
          created_at?: string
          customer_user_id?: string | null
          destination?: string
          driver_id?: string | null
          estimated_delivery?: string | null
          id?: string
          order_number?: string
          origin?: string
          receiver_name?: string
          receiver_phone?: string
          sender_name?: string
          sender_phone?: string
          status?: Database["public"]["Enums"]["shipment_status"]
          tracking_code?: string
          updated_at?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shipments_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      shopper_checkins: {
        Row: {
          accuracy_m: number | null
          city: string | null
          country_code: string
          country_name: string
          created_at: string
          district: string | null
          id: string
          province: string | null
          shopper_id: string
          trip_id: string | null
        }
        ComputedFields: never
        Insert: {
          accuracy_m?: number | null
          city?: string | null
          country_code: string
          country_name: string
          created_at?: string
          district?: string | null
          id?: string
          province?: string | null
          shopper_id: string
          trip_id?: string | null
        }
        Update: {
          accuracy_m?: number | null
          city?: string | null
          country_code?: string
          country_name?: string
          created_at?: string
          district?: string | null
          id?: string
          province?: string | null
          shopper_id?: string
          trip_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shopper_checkins_shopper_id_fkey"
            columns: ["shopper_id"]
            isOneToOne: false
            referencedRelation: "shoppers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopper_checkins_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "shopper_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      shopper_orders: {
        Row: {
          budget_mzn: number | null
          created_at: string
          customer_name: string
          customer_phone: string
          customer_user_id: string
          destination_city: string
          id: string
          inspected_at: string | null
          inspection_note: string | null
          inspection_photos: string[]
          inspection_weight_kg: number | null
          insurance: boolean
          item_description: string
          item_link: string | null
          kg_requested: number | null
          order_number: string
          quantity: number
          shopper_id: string
          shopper_note: string | null
          status: string
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget_mzn?: number | null
          created_at?: string
          customer_name: string
          customer_phone: string
          customer_user_id: string
          destination_city: string
          id?: string
          inspected_at?: string | null
          inspection_note?: string | null
          inspection_photos?: string[]
          inspection_weight_kg?: number | null
          insurance?: boolean
          item_description: string
          item_link?: string | null
          kg_requested?: number | null
          order_number?: string
          quantity?: number
          shopper_id: string
          shopper_note?: string | null
          status?: string
          trip_id: string
          updated_at?: string
        }
        Update: {
          budget_mzn?: number | null
          created_at?: string
          customer_name?: string
          customer_phone?: string
          customer_user_id?: string
          destination_city?: string
          id?: string
          inspected_at?: string | null
          inspection_note?: string | null
          inspection_photos?: string[]
          inspection_weight_kg?: number | null
          insurance?: boolean
          item_description?: string
          item_link?: string | null
          kg_requested?: number | null
          order_number?: string
          quantity?: number
          shopper_id?: string
          shopper_note?: string | null
          status?: string
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopper_orders_shopper_id_fkey"
            columns: ["shopper_id"]
            isOneToOne: false
            referencedRelation: "shoppers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopper_orders_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "shopper_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      shopper_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_user_id: string
          shopper_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reporter_user_id: string
          shopper_id: string
          status?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reporter_user_id?: string
          shopper_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopper_reports_shopper_id_fkey"
            columns: ["shopper_id"]
            isOneToOne: false
            referencedRelation: "shoppers"
            referencedColumns: ["id"]
          },
        ]
      }
      shopper_reviews: {
        Row: {
          comment: string | null
          created_at: string
          customer_user_id: string
          id: string
          order_id: string
          rating: number
          shopper_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          customer_user_id: string
          id?: string
          order_id: string
          rating: number
          shopper_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          customer_user_id?: string
          id?: string
          order_id?: string
          rating?: number
          shopper_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopper_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "shopper_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopper_reviews_shopper_id_fkey"
            columns: ["shopper_id"]
            isOneToOne: false
            referencedRelation: "shoppers"
            referencedColumns: ["id"]
          },
        ]
      }
      shopper_trips: {
        Row: {
          categories: string | null
          city: string | null
          country: string
          created_at: string
          depart_date: string
          fee_note: string | null
          fee_per_kg_mzn: number | null
          id: string
          kg_capacity: number | null
          order_deadline: string
          return_date: string
          shopper_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          categories?: string | null
          city?: string | null
          country: string
          created_at?: string
          depart_date: string
          fee_note?: string | null
          fee_per_kg_mzn?: number | null
          id?: string
          kg_capacity?: number | null
          order_deadline: string
          return_date: string
          shopper_id: string
          status?: string
        }
        Update: {
          categories?: string | null
          city?: string | null
          country?: string
          created_at?: string
          depart_date?: string
          fee_note?: string | null
          fee_per_kg_mzn?: number | null
          id?: string
          kg_capacity?: number | null
          order_deadline?: string
          return_date?: string
          shopper_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopper_trips_shopper_id_fkey"
            columns: ["shopper_id"]
            isOneToOne: false
            referencedRelation: "shoppers"
            referencedColumns: ["id"]
          },
        ]
      }
      shoppers: {
        Row: {
          avatar_path: string | null
          bio: string | null
          city: string
          countries: string
          created_at: string
          display_name: string
          district: string | null
          gallery_paths: string[]
          id: string
          id_document: string | null
          id_photo_path: string | null
          niches: string[]
          nuit: string | null
          phone: string
          province: string | null
          public_profile: boolean
          selfie_path: string | null
          service_scope: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          bio?: string | null
          city: string
          countries: string
          created_at?: string
          display_name: string
          district?: string | null
          gallery_paths?: string[]
          id?: string
          id_document?: string | null
          id_photo_path?: string | null
          niches?: string[]
          nuit?: string | null
          phone: string
          province?: string | null
          public_profile?: boolean
          selfie_path?: string | null
          service_scope?: string
          status?: string
          user_id: string
        }
        Update: {
          avatar_path?: string | null
          bio?: string | null
          city?: string
          countries?: string
          created_at?: string
          display_name?: string
          district?: string | null
          gallery_paths?: string[]
          id?: string
          id_document?: string | null
          id_photo_path?: string | null
          niches?: string[]
          nuit?: string | null
          phone?: string
          province?: string | null
          public_profile?: boolean
          selfie_path?: string | null
          service_scope?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      admin_link_driver: {
        Args: { _driver_id: string; _email: string }
        Returns: string
      }
      admin_open_order: {
        Args: { _id: string; _kind: string }
        Returns: string
      }
      admin_pickup_alert: {
        Args: { _id: string; _kind: string; _note: string }
        Returns: boolean
      }
      admin_review_conversation_report: {
        Args: { _id: string; _response: string; _status: string }
        Returns: boolean
      }
      admin_search_orders: {
        Args: { _search?: string }
        Returns: {
          conversation_id: string
          created_at: string
          kind: string
          order_id: string
          order_number: string
          status: string
          title: string
        }[]
      }
      admin_unlink_driver: { Args: { _driver_id: string }; Returns: string }
      can_define_arrival: {
        Args: { _conversation_id: string }
        Returns: boolean
      }
      can_read_conversation: { Args: { _id: string }; Returns: boolean }
      cancel_conversation_arrival: {
        Args: { _arrival_id: string }
        Returns: boolean
      }
      claim_shipment: {
        Args: { _code: string; _phone: string }
        Returns: boolean
      }
      conversation_order_parties: {
        Args: { _id: string }
        Returns: {
          buyer_id: string
          provider_id: string
        }[]
      }
      create_pickup_request: { Args: { _d: Json }; Returns: Json }
      driver_update_status: {
        Args: {
          _location: string
          _note: string
          _shipment_id: string
          _status: Database["public"]["Enums"]["shipment_status"]
        }
        Returns: boolean
      }
      get_chat_contact_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_unregistered_conversation_file: {
        Args: { _path: string }
        Returns: boolean
      }
      list_verified_shoppers: {
        Args: Record<PropertyKey, never>
        Returns: {
          bio: string
          city: string
          completed: number
          countries: string
          display_name: string
          id: string
          member_since: string
          rating: number
          reviews: number
        }[]
      }
      list_verified_shoppers_v2: {
        Args: Record<PropertyKey, never>
        Returns: {
          bio: string
          city: string
          completed: number
          countries: string
          display_name: string
          id: string
          member_since: string
          niches: string[]
          rating: number
          reviews: number
        }[]
      }
      list_verified_shoppers_v3: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_path: string
          bio: string
          city: string
          completed: number
          countries: string
          display_name: string
          district: string
          id: string
          member_since: string
          niches: string[]
          province: string
          rating: number
          reviews: number
          service_scope: string
        }[]
      }
      mark_conversation_read: { Args: { _id: string }; Returns: undefined }
      market_sellers_public: {
        Args: { _ids: string[] }
        Returns: {
          bio: string
          delivered: number
          display_name: string
          district: string
          gps_district: string
          gps_province: string
          gps_verified_at: string
          has_license: boolean
          has_nuit: boolean
          id: string
          kind: string
          member_since: string
          members_count: number
          province: string
          user_id: string
        }[]
      }
      next_order_number: { Args: Record<PropertyKey, never>; Returns: string }
      open_contact_conversation: { Args: { _code: string }; Returns: string }
      open_conversation: {
        Args: { _kind: string; _reference?: string; _title?: string }
        Returns: string
      }
      open_market_proposal: { Args: { _request: string }; Returns: string }
      open_profile_conversation: {
        Args: { _kind: string; _profile_id: string }
        Returns: string
      }
      process_arrival_notifications: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      schedule_conversation_arrival: {
        Args: { _conversation_id: string; _expected_at: string; _note?: string }
        Returns: string
      }
      send_conversation_message: {
        Args: {
          _attachment?: Json
          _body: string
          _conversation_id: string
          _message_id: string
        }
        Returns: string
      }
      shopper_public_profile: { Args: { _id: string }; Returns: Json }
      submit_arrival_feedback: {
        Args: {
          _arrival_id: string
          _comment?: string
          _condition: string
          _delivered: boolean
          _rating: number
        }
        Returns: string
      }
      submit_business_proposal: { Args: { _data: Json }; Returns: string }
      track_shipment: { Args: { _code: string }; Returns: Json }
      trip_kg_reserved: {
        Args: { _trip_ids: string[] }
        Returns: {
          reserved: number
          trip_id: string
        }[]
      }
      trip_presence: {
        Args: { _trip_ids: string[] }
        Returns: {
          checked_at: string
          city: string
          country_code: string
          country_name: string
          trip_id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
      shipment_status:
        | "pending"
        | "collected"
        | "in_transit"
        | "arrived_hub"
        | "out_for_delivery"
        | "delivered"
        | "returned"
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
      shipment_status: [
        "pending",
        "collected",
        "in_transit",
        "arrived_hub",
        "out_for_delivery",
        "delivered",
        "returned",
      ],
    },
  },
} as const
