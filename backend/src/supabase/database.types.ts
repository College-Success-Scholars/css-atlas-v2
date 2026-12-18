/**
 * Generated Postgres types for public schema. Do not edit by hand.
 * Regen: npm run db:types -w @css-atlas/backend
 */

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
      am_pm_form_logs: {
        Row: {
          created_at: string | null
          id: number
          leader_name: string | null
          shift: string | null
          task_completion: Json | null
          uid: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: never
          leader_name?: string | null
          shift?: string | null
          task_completion?: Json | null
          uid?: string | null
        }
        Update: {
          created_at?: string | null
          id?: never
          leader_name?: string | null
          shift?: string | null
          task_completion?: Json | null
          uid?: string | null
        }
        Relationships: []
      }
      assignment_completions: {
        Row: {
          assignment_id: string
          completed_at: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          completed_at?: string
          profile_id?: string
        }
        Update: {
          assignment_id?: string
          completed_at?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_completions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_completions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          archived_at: string | null
          audience_teams: string[]
          created_at: string
          created_by: string | null
          due_date: string | null
          form_url: string
          id: string
          message: string | null
          source: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          audience_teams?: string[]
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          form_url: string
          id?: string
          message?: string | null
          source?: string
          title: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          audience_teams?: string[]
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          form_url?: string
          id?: string
          message?: string | null
          source?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          description: string | null
          end_time: string
          google_event_id: string
          id: string
          location: string | null
          recording_url: string | null
          start_time: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          end_time: string
          google_event_id: string
          id?: string
          location?: string | null
          recording_url?: string | null
          start_time: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          description?: string | null
          end_time?: string
          google_event_id?: string
          id?: string
          location?: string | null
          recording_url?: string | null
          start_time?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      calendar_sync_state: {
        Row: {
          id: number
          last_synced_at: string | null
          sync_token: string | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          last_synced_at?: string | null
          sync_token?: string | null
        }
        Update: {
          id?: number
          last_synced_at?: string | null
          sync_token?: string | null
        }
        Relationships: []
      }
      career_opportunities: {
        Row: {
          class_years: string[]
          created_at: string
          created_by: string | null
          deadline: string | null
          deadline_rolling: boolean
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          experience_required: string | null
          id: number
          industries: string[]
          link: string | null
          location: string | null
          majors: string[]
          organization: string
          pay_max: number | null
          pay_min: number | null
          pay_unit: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          tags: string[]
          title: string
          type: string
          updated_at: string
          work_mode: string | null
        }
        ComputedFields: never
        Insert: {
          class_years?: string[]
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          deadline_rolling?: boolean
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          experience_required?: string | null
          id?: number
          industries?: string[]
          link?: string | null
          location?: string | null
          majors?: string[]
          organization: string
          pay_max?: number | null
          pay_min?: number | null
          pay_unit?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          tags?: string[]
          title: string
          type?: string
          updated_at?: string
          work_mode?: string | null
        }
        Update: {
          class_years?: string[]
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          deadline_rolling?: boolean
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          experience_required?: string | null
          id?: number
          industries?: string[]
          link?: string | null
          location?: string | null
          majors?: string[]
          organization?: string
          pay_max?: number | null
          pay_min?: number | null
          pay_unit?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          tags?: string[]
          title?: string
          type?: string
          updated_at?: string
          work_mode?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "career_opportunities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "career_opportunities_deleted_by_fkey"
            columns: ["deleted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "career_opportunities_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_scholar_activity: {
        Row: {
          activity_date: string
          duration_minutes: number | null
          log_source: string
          scholar_uid: string
          week_num: number | null
        }
        ComputedFields: never
        Insert: {
          activity_date: string
          duration_minutes?: number | null
          log_source: string
          scholar_uid: string
          week_num?: number | null
        }
        Update: {
          activity_date?: string
          duration_minutes?: number | null
          log_source?: string
          scholar_uid?: string
          week_num?: number | null
        }
        Relationships: []
      }
      dev_test_profiles: {
        Row: {
          app_role: string | null
          cohort: number | null
          created_at: string
          fd_required: number | null
          first_name: string | null
          id: string
          is_active: boolean
          label: string
          last_name: string | null
          majors: string[]
          mentee_count: number
          mentee_uids: string[]
          program_role: string | null
          roster_uid: string
          ss_required: number | null
          teams: string[]
        }
        ComputedFields: never
        Insert: {
          app_role?: string | null
          cohort?: number | null
          created_at?: string
          fd_required?: number | null
          first_name?: string | null
          id?: string
          is_active?: boolean
          label: string
          last_name?: string | null
          majors?: string[]
          mentee_count?: number
          mentee_uids?: string[]
          program_role?: string | null
          roster_uid: string
          ss_required?: number | null
          teams?: string[]
        }
        Update: {
          app_role?: string | null
          cohort?: number | null
          created_at?: string
          fd_required?: number | null
          first_name?: string | null
          id?: string
          is_active?: boolean
          label?: string
          last_name?: string | null
          majors?: string[]
          mentee_count?: number
          mentee_uids?: string[]
          program_role?: string | null
          roster_uid?: string
          ss_required?: number | null
          teams?: string[]
        }
        Relationships: []
      }
      front_desk_logs: {
        Row: {
          action_type: string | null
          created_at: string | null
          id: string
          rep_name: string | null
          scholar_name: string | null
          scholar_uid: string | null
          submitted_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          created_at?: string | null
          id?: string
          rep_name?: string | null
          scholar_name?: string | null
          scholar_uid?: string | null
          submitted_by_email?: string | null
        }
        Update: {
          action_type?: string | null
          created_at?: string | null
          id?: string
          rep_name?: string | null
          scholar_name?: string | null
          scholar_uid?: string | null
          submitted_by_email?: string | null
        }
        Relationships: []
      }
      front_desk_records_legacy: {
        Row: {
          excuse: string | null
          excuse_min: number | null
          fri_min: number | null
          id: number
          mon_min: number | null
          thurs_min: number | null
          tues_min: number | null
          uid: number | null
          wed_min: number | null
          week_num: number | null
        }
        ComputedFields: never
        Insert: {
          excuse?: string | null
          excuse_min?: number | null
          fri_min?: number | null
          id?: number
          mon_min?: number | null
          thurs_min?: number | null
          tues_min?: number | null
          uid?: number | null
          wed_min?: number | null
          week_num?: number | null
        }
        Update: {
          excuse?: string | null
          excuse_min?: number | null
          fri_min?: number | null
          id?: number
          mon_min?: number | null
          thurs_min?: number | null
          tues_min?: number | null
          uid?: number | null
          wed_min?: number | null
          week_num?: number | null
        }
        Relationships: []
      }
      mcf_form_logs: {
        Row: {
          created_at: string
          id: string
          last_goal_met: string | null
          meeting_date: string | null
          meeting_notes: string | null
          meeting_time: string | null
          mentee_name: string | null
          mentee_uid: string | null
          mentor_name: string | null
          mentor_uid: string | null
          met_in_person: string | null
          needs_tutor: string | null
          next_week_goal: string | null
          reason_no_meeting: string | null
          submitted_by_email: string | null
          support_rank: string | null
          tasks_completed: string | null
          tutoring_status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_goal_met?: string | null
          meeting_date?: string | null
          meeting_notes?: string | null
          meeting_time?: string | null
          mentee_name?: string | null
          mentee_uid?: string | null
          mentor_name?: string | null
          mentor_uid?: string | null
          met_in_person?: string | null
          needs_tutor?: string | null
          next_week_goal?: string | null
          reason_no_meeting?: string | null
          submitted_by_email?: string | null
          support_rank?: string | null
          tasks_completed?: string | null
          tutoring_status?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          last_goal_met?: string | null
          meeting_date?: string | null
          meeting_notes?: string | null
          meeting_time?: string | null
          mentee_name?: string | null
          mentee_uid?: string | null
          mentor_name?: string | null
          mentor_uid?: string | null
          met_in_person?: string | null
          needs_tutor?: string | null
          next_week_goal?: string | null
          reason_no_meeting?: string | null
          submitted_by_email?: string | null
          support_rank?: string | null
          tasks_completed?: string | null
          tutoring_status?: string | null
        }
        Relationships: []
      }
      mentee_meeting_preferences: {
        Row: {
          created_at: string
          meeting_time: string
          mentee_uid: string
          mentor_id: string
          updated_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          meeting_time: string
          mentee_uid: string
          mentor_id: string
          updated_at?: string
          weekday: number
        }
        Update: {
          created_at?: string
          meeting_time?: string
          mentee_uid?: string
          mentor_id?: string
          updated_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "mentee_meeting_preferences_mentee_uid_fkey"
            columns: ["mentee_uid"]
            isOneToOne: false
            referencedRelation: "user_roster"
            referencedColumns: ["uid"]
          },
          {
            foreignKeyName: "mentee_meeting_preferences_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_mentee: {
        Row: {
          created_at: string
          id: number
          mentee_uid: string
          mentor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          mentee_uid: string
          mentor_id: string
        }
        Update: {
          created_at?: string
          id?: never
          mentee_uid?: string
          mentor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_mentee_mentee_uid_fkey"
            columns: ["mentee_uid"]
            isOneToOne: false
            referencedRelation: "user_roster"
            referencedColumns: ["uid"]
          },
          {
            foreignKeyName: "mentor_mentee_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_log: {
        Row: {
          attempt_count: number
          channel: string
          channel_target: string
          created_at: string
          error: string | null
          event_ref_id: string | null
          event_type: string
          id: string
          idempotency_key: string
          payload: NonNullable<Json>
          recipient_id: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          channel: string
          channel_target: string
          created_at?: string
          error?: string | null
          event_ref_id?: string | null
          event_type: string
          id?: string
          idempotency_key: string
          payload: NonNullable<Json>
          recipient_id: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempt_count?: number
          channel?: string
          channel_target?: string
          created_at?: string
          error?: string | null
          event_ref_id?: string | null
          event_type?: string
          id?: string
          idempotency_key?: string
          payload?: NonNullable<Json>
          recipient_id?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_log_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunity_outcomes: {
        Row: {
          created_at: string
          id: number
          opportunity_id: number | null
          organization: string
          outcome: string
          profile_id: string | null
          program: string | null
          source: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          opportunity_id?: number | null
          organization: string
          outcome?: string
          profile_id?: string | null
          program?: string | null
          source?: string
          year: number
        }
        Update: {
          created_at?: string
          id?: number
          opportunity_id?: number | null
          organization?: string
          outcome?: string
          profile_id?: string | null
          program?: string | null
          source?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_outcomes_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "career_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunity_outcomes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunity_preferences: {
        Row: {
          completed: boolean
          experience: string | null
          exploring: boolean
          industries: string[]
          profile_id: string
          skills: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          experience?: string | null
          exploring?: boolean
          industries?: string[]
          profile_id: string
          skills?: string[]
          updated_at?: string
        }
        Update: {
          completed?: boolean
          experience?: string | null
          exploring?: boolean
          industries?: string[]
          profile_id?: string
          skills?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          app_role: string | null
          cohort: number | null
          created_at: string
          emails: string[] | null
          fd_required: number | null
          first_name: string | null
          full_name: string | null
          id: string
          last_name: string | null
          majors: string[] | null
          mentee_count: number | null
          minors: string[] | null
          phone_number: string | null
          program_role: string | null
          slack_user_id: string | null
          ss_required: number | null
          status: string | null
          student_id: string | null
          teams: string[] | null
        }
        ComputedFields: never
        Insert: {
          app_role?: string | null
          cohort?: number | null
          created_at?: string
          emails?: string[] | null
          fd_required?: number | null
          first_name?: string | null
          full_name?: never
          id?: string
          last_name?: string | null
          majors?: string[] | null
          mentee_count?: number | null
          minors?: string[] | null
          phone_number?: string | null
          program_role?: string | null
          slack_user_id?: string | null
          ss_required?: number | null
          status?: string | null
          student_id?: string | null
          teams?: string[] | null
        }
        Update: {
          app_role?: string | null
          cohort?: number | null
          created_at?: string
          emails?: string[] | null
          fd_required?: number | null
          first_name?: string | null
          full_name?: never
          id?: string
          last_name?: string | null
          majors?: string[] | null
          mentee_count?: number | null
          minors?: string[] | null
          phone_number?: string | null
          program_role?: string | null
          slack_user_id?: string | null
          ss_required?: number | null
          status?: string | null
          student_id?: string | null
          teams?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "user_roster"
            referencedColumns: ["uid"]
          },
        ]
      }
      schedule_change_slots: {
        Row: {
          change_id: string
          day_of_week: number
          end_time: string
          id: string
          session_kind: Database["public"]["Enums"]["session_kind"]
          start_time: string
        }
        ComputedFields: never
        Insert: {
          change_id: string
          day_of_week: number
          end_time: string
          id?: string
          session_kind: Database["public"]["Enums"]["session_kind"]
          start_time: string
        }
        Update: {
          change_id?: string
          day_of_week?: number
          end_time?: string
          id?: string
          session_kind?: Database["public"]["Enums"]["session_kind"]
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "schedule_change_slots_change_id_fkey"
            columns: ["change_id"]
            isOneToOne: false
            referencedRelation: "schedule_changes"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_changes: {
        Row: {
          base_version: string | null
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          direct: boolean
          end_date: string | null
          end_week: number | null
          id: string
          kinds: Database["public"]["Enums"]["session_kind"][]
          reason: string
          requested_at: string
          requested_by: string | null
          scholar_id: string
          semester_id: number
          start_date: string
          start_week: number
          status: string
        }
        ComputedFields: never
        Insert: {
          base_version?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          direct?: boolean
          end_date?: string | null
          end_week?: number | null
          id?: string
          kinds: Database["public"]["Enums"]["session_kind"][]
          reason: string
          requested_at?: string
          requested_by?: string | null
          scholar_id: string
          semester_id: number
          start_date: string
          start_week: number
          status: string
        }
        Update: {
          base_version?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          direct?: boolean
          end_date?: string | null
          end_week?: number | null
          id?: string
          kinds?: Database["public"]["Enums"]["session_kind"][]
          reason?: string
          requested_at?: string
          requested_by?: string | null
          scholar_id?: string
          semester_id?: number
          start_date?: string
          start_week?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "schedule_changes_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "schedule_changes_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "schedule_changes_scholar_id_fkey"
            columns: ["scholar_id"]
            isOneToOne: false
            referencedRelation: "user_roster"
            referencedColumns: ["uid"]
          },
          {
            foreignKeyName: "schedule_changes_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
        ]
      }
      scholar_shift_assignments_legacy: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_active: boolean
          scholar_id: string
          semester_id: number
          session_kind: Database["public"]["Enums"]["session_kind"]
          start_time: string
          week_minute_range: unknown
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          is_active?: boolean
          scholar_id: string
          semester_id: number
          session_kind: Database["public"]["Enums"]["session_kind"]
          start_time: string
          week_minute_range?: never
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_active?: boolean
          scholar_id?: string
          semester_id?: number
          session_kind?: Database["public"]["Enums"]["session_kind"]
          start_time?: string
          week_minute_range?: never
        }
        Relationships: [
          {
            foreignKeyName: "scholar_shift_assignments_scholar_id_fkey"
            columns: ["scholar_id"]
            isOneToOne: false
            referencedRelation: "user_roster"
            referencedColumns: ["uid"]
          },
          {
            foreignKeyName: "scholar_shift_assignments_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
        ]
      }
      scholar_week_excuses: {
        Row: {
          description: string | null
          excuse_min: number | null
          kind: string
          scholar_uid: string
          updated_at: string
          updated_by: string | null
          week_num: number
          week_start: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          excuse_min?: number | null
          kind: string
          scholar_uid: string
          updated_at?: string
          updated_by?: string | null
          week_num: number
          week_start: string
        }
        Update: {
          description?: string | null
          excuse_min?: number | null
          kind?: string
          scholar_uid?: string
          updated_at?: string
          updated_by?: string | null
          week_num?: number
          week_start?: string
        }
        Relationships: []
      }
      scholar_weekly_stats: {
        Row: {
          fd_completion: number
          fd_minutes: number
          grade_trend: string | null
          is_flagged: boolean
          mcf_submitted: boolean
          missed_tutoring: boolean
          scholar_uid: string
          semester_id: number
          ss_completion: number
          ss_minutes: number
          updated_at: string
          wahf_submitted: boolean
          week_num: number
          weeks_flagged: number
          wpl_submitted: boolean
        }
        ComputedFields: never
        Insert: {
          fd_completion?: number
          fd_minutes?: number
          grade_trend?: string | null
          is_flagged?: boolean
          mcf_submitted?: boolean
          missed_tutoring?: boolean
          scholar_uid: string
          semester_id: number
          ss_completion?: number
          ss_minutes?: number
          updated_at?: string
          wahf_submitted?: boolean
          week_num: number
          weeks_flagged?: number
          wpl_submitted?: boolean
        }
        Update: {
          fd_completion?: number
          fd_minutes?: number
          grade_trend?: string | null
          is_flagged?: boolean
          mcf_submitted?: boolean
          missed_tutoring?: boolean
          scholar_uid?: string
          semester_id?: number
          ss_completion?: number
          ss_minutes?: number
          updated_at?: string
          wahf_submitted?: boolean
          week_num?: number
          weeks_flagged?: number
          wpl_submitted?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "scholar_weekly_stats_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
        ]
      }
      semester_breaks: {
        Row: {
          created_at: string
          end_date: string
          id: number
          name: string
          semester_id: number
          start_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date: string
          id?: number
          name: string
          semester_id: number
          start_date: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: number
          name?: string
          semester_id?: number
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "semester_breaks_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
        ]
      }
      semesters: {
        Row: {
          created_at: string
          end_date: string
          id: number
          is_active: boolean
          iso_week_offset: number
          name: string
          start_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date: string
          id?: number
          is_active?: boolean
          iso_week_offset?: number
          name: string
          start_date: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: number
          is_active?: boolean
          iso_week_offset?: number
          name?: string
          start_date?: string
        }
        Relationships: []
      }
      study_session_logs: {
        Row: {
          action_type: string | null
          created_at: string | null
          id: string
          rep_name: string | null
          scholar_name: string | null
          scholar_uid: string | null
          session_type: string | null
          submitted_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          created_at?: string | null
          id?: string
          rep_name?: string | null
          scholar_name?: string | null
          scholar_uid?: string | null
          session_type?: string | null
          submitted_by_email?: string | null
        }
        Update: {
          action_type?: string | null
          created_at?: string | null
          id?: string
          rep_name?: string | null
          scholar_name?: string | null
          scholar_uid?: string | null
          session_type?: string | null
          submitted_by_email?: string | null
        }
        Relationships: []
      }
      study_session_records_legacy: {
        Row: {
          excuse: string | null
          excuse_min: number | null
          fri_min: number | null
          id: number
          mon_min: number | null
          thurs_min: number | null
          tues_min: number | null
          uid: number | null
          wed_min: number | null
          week_num: number | null
        }
        ComputedFields: never
        Insert: {
          excuse?: string | null
          excuse_min?: number | null
          fri_min?: number | null
          id?: number
          mon_min?: number | null
          thurs_min?: number | null
          tues_min?: number | null
          uid?: number | null
          wed_min?: number | null
          week_num?: number | null
        }
        Update: {
          excuse?: string | null
          excuse_min?: number | null
          fri_min?: number | null
          id?: number
          mon_min?: number | null
          thurs_min?: number | null
          tues_min?: number | null
          uid?: number | null
          wed_min?: number | null
          week_num?: number | null
        }
        Relationships: []
      }
      traffic: {
        Row: {
          created_at: string
          duration_min: string | null
          id: number
          traffic_type: string | null
          uid: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_min?: string | null
          id?: number
          traffic_type?: string | null
          uid?: string | null
        }
        Update: {
          created_at?: string
          duration_min?: string | null
          id?: number
          traffic_type?: string | null
          uid?: string | null
        }
        Relationships: []
      }
      traffic_weekly_summary: {
        Row: {
          semester_id: number
          total_entries: number
          tutoring_sessions: number
          week_num: number
        }
        ComputedFields: never
        Insert: {
          semester_id: number
          total_entries?: number
          tutoring_sessions?: number
          week_num: number
        }
        Update: {
          semester_id?: number
          total_entries?: number
          tutoring_sessions?: number
          week_num?: number
        }
        Relationships: [
          {
            foreignKeyName: "traffic_weekly_summary_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
        ]
      }
      tutor_report_logs: {
        Row: {
          courses: string[]
          created_at: string | null
          date: string | null
          end_time: string
          id: number
          scholar_uid: string | null
          start_time: string
          tutor_name: string
        }
        ComputedFields: never
        Insert: {
          courses: string[]
          created_at?: string | null
          date?: string | null
          end_time: string
          id?: never
          scholar_uid?: string | null
          start_time: string
          tutor_name: string
        }
        Update: {
          courses?: string[]
          created_at?: string | null
          date?: string | null
          end_time?: string
          id?: never
          scholar_uid?: string | null
          start_time?: string
          tutor_name?: string
        }
        Relationships: []
      }
      tutoring_availability: {
        Row: {
          end_time: string
          id: string
          scholar_uid: string | null
          semester_id: number
          start_time: string
          tutor_id: string | null
          weekday: number
        }
        ComputedFields: never
        Insert: {
          end_time: string
          id?: string
          scholar_uid?: string | null
          semester_id: number
          start_time: string
          tutor_id?: string | null
          weekday: number
        }
        Update: {
          end_time?: string
          id?: string
          scholar_uid?: string | null
          semester_id?: number
          start_time?: string
          tutor_id?: string | null
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "tutoring_availability_scholar_uid_fkey"
            columns: ["scholar_uid"]
            isOneToOne: false
            referencedRelation: "user_roster"
            referencedColumns: ["uid"]
          },
          {
            foreignKeyName: "tutoring_availability_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tutoring_availability_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "tutors"
            referencedColumns: ["id"]
          },
        ]
      }
      tutoring_needs: {
        Row: {
          courses: string[]
          scholar_uid: string
          semester_id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          courses?: string[]
          scholar_uid: string
          semester_id: number
          updated_at?: string
        }
        Update: {
          courses?: string[]
          scholar_uid?: string
          semester_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tutoring_needs_scholar_uid_fkey"
            columns: ["scholar_uid"]
            isOneToOne: false
            referencedRelation: "user_roster"
            referencedColumns: ["uid"]
          },
          {
            foreignKeyName: "tutoring_needs_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
        ]
      }
      tutoring_session_scholars: {
        Row: {
          scholar_uid: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          scholar_uid: string
          session_id: string
        }
        Update: {
          scholar_uid?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tutoring_session_scholars_scholar_uid_fkey"
            columns: ["scholar_uid"]
            isOneToOne: false
            referencedRelation: "user_roster"
            referencedColumns: ["uid"]
          },
          {
            foreignKeyName: "tutoring_session_scholars_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "tutoring_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      tutoring_sessions: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          end_time: string
          id: string
          semester_id: number
          start_time: string
          tutor_id: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          end_time: string
          id?: string
          semester_id: number
          start_time: string
          tutor_id: string
          weekday: number
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          end_time?: string
          id?: string
          semester_id?: number
          start_time?: string
          tutor_id?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "tutoring_sessions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tutoring_sessions_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tutoring_sessions_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "tutors"
            referencedColumns: ["id"]
          },
        ]
      }
      tutors: {
        Row: {
          active: boolean
          courses: string[]
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          courses?: string[]
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          courses?: string[]
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roster: {
        Row: {
          app_role: string | null
          cohort: number | null
          created_at: string
          email: string | null
          fd_required: number | null
          first_name: string | null
          id: number
          invite_accepted_at: string | null
          invite_sent_at: string | null
          last_name: string | null
          majors: string[] | null
          mentee_count: number | null
          mentee_uids: string[] | null
          minors: string[] | null
          phone_number: string | null
          program_role: string | null
          ss_required: number | null
          status: string | null
          teams: string[] | null
          uid: string | null
        }
        ComputedFields: never
        Insert: {
          app_role?: string | null
          cohort?: number | null
          created_at?: string
          email?: string | null
          fd_required?: number | null
          first_name?: string | null
          id?: number
          invite_accepted_at?: string | null
          invite_sent_at?: string | null
          last_name?: string | null
          majors?: string[] | null
          mentee_count?: number | null
          mentee_uids?: string[] | null
          minors?: string[] | null
          phone_number?: string | null
          program_role?: string | null
          ss_required?: number | null
          status?: string | null
          teams?: string[] | null
          uid?: string | null
        }
        Update: {
          app_role?: string | null
          cohort?: number | null
          created_at?: string
          email?: string | null
          fd_required?: number | null
          first_name?: string | null
          id?: number
          invite_accepted_at?: string | null
          invite_sent_at?: string | null
          last_name?: string | null
          majors?: string[] | null
          mentee_count?: number | null
          mentee_uids?: string[] | null
          minors?: string[] | null
          phone_number?: string | null
          program_role?: string | null
          ss_required?: number | null
          status?: string | null
          teams?: string[] | null
          uid?: string | null
        }
        Relationships: []
      }
      whaf_form_logs: {
        Row: {
          assignment_grades: Json | null
          course_change_details: string | null
          course_changes: string | null
          created_at: string
          hardest_class_confidence: number | null
          id: string
          missed_assignments: string | null
          missed_class_count: number | null
          missed_classes: string | null
          scholar_name: string | null
          scholar_uid: string | null
          submitted_by_email: string | null
          team_leader_contact: string | null
          tl_meeting_in_person: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_grades?: Json | null
          course_change_details?: string | null
          course_changes?: string | null
          created_at?: string
          hardest_class_confidence?: number | null
          id?: string
          missed_assignments?: string | null
          missed_class_count?: number | null
          missed_classes?: string | null
          scholar_name?: string | null
          scholar_uid?: string | null
          submitted_by_email?: string | null
          team_leader_contact?: string | null
          tl_meeting_in_person?: string | null
        }
        Update: {
          assignment_grades?: Json | null
          course_change_details?: string | null
          course_changes?: string | null
          created_at?: string
          hardest_class_confidence?: number | null
          id?: string
          missed_assignments?: string | null
          missed_class_count?: number | null
          missed_classes?: string | null
          scholar_name?: string | null
          scholar_uid?: string | null
          submitted_by_email?: string | null
          team_leader_contact?: string | null
          tl_meeting_in_person?: string | null
        }
        Relationships: []
      }
      wpl_form_logs: {
        Row: {
          created_at: string | null
          explanation: string | null
          full_name: string | null
          hours_worked: number | null
          id: number
          met_with_all: string | null
          projects: Json | null
          scholar_uid: string | null
          submitted_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          explanation?: string | null
          full_name?: string | null
          hours_worked?: number | null
          id?: never
          met_with_all?: string | null
          projects?: Json | null
          scholar_uid?: string | null
          submitted_by_email?: string | null
        }
        Update: {
          created_at?: string | null
          explanation?: string | null
          full_name?: string | null
          hours_worked?: number | null
          id?: never
          met_with_all?: string | null
          projects?: Json | null
          scholar_uid?: string | null
          submitted_by_email?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      compute_grade_trend: { Args: { scores: number[] }; Returns: string }
      count_break_days: {
        Args: { p_end: string; p_semester_id: number; p_start: string }
        Returns: number
      }
      extract_avg_grade_pct: { Args: { grades: Json }; Returns: number }
      full_resync_daily_scholar_activity: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_effective_requirement: {
        Args: {
          p_base_required: number
          p_semester_id: number
          p_week_start: string
        }
        Returns: number
      }
      get_mentee_activity: {
        Args: { p_semester_id: number; p_week_num: number }
        Returns: {
          activity_date: string
          duration_minutes: number
          log_source: string
          scholar_uid: string
        }[]
      }
      get_my_mentees: {
        Args: Record<PropertyKey, never>
        Returns: {
          fd_required: number
          first_name: string
          last_name: string
          scholar_uid: string
          ss_required: number
        }[]
      }
      get_week_breaks: {
        Args: { p_semester_id: number; p_week_num: number }
        Returns: {
          break_days: number
          breaks: Json
          is_break_week: boolean
        }[]
      }
      get_weekly_memo: {
        Args: { p_semester_id: number; p_week_num: number }
        Returns: Json
      }
      insert_schedule_change: {
        Args: { p_change: Json; p_slots: Json }
        Returns: string
      }
      is_break_day: {
        Args: { p_date: string; p_semester_id: number }
        Returns: boolean
      }
      is_developer: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_team_leader_or_above: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      list_roster_majors: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      opportunity_track_record: {
        Args: Record<PropertyKey, never>
        Returns: {
          organization: string
          placements: number
        }[]
      }
      replace_mentor_mentee_assignments: {
        Args: { p_mentee_uids: string[]; p_mentor_id: string }
        Returns: undefined
      }
      safe_text_array: { Args: { val: Json }; Returns: string[] }
      sync_mentee_denormalization: {
        Args: { p_mentor_id: string }
        Returns: undefined
      }
    }
    Enums: {
      session_kind: "front_desk" | "study_session"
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
      session_kind: ["front_desk", "study_session"],
    },
  },
} as const
