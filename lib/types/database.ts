// Hand-written Supabase types. Uses `type` aliases (not `interface`) so that
// each Row satisfies `Record<string, unknown>` — required by @supabase/postgrest-js's
// GenericTable constraint. With interfaces, the assignability check fails and
// .from()/.select() return `never`.

export type Role = 'staff' | 'client_admin' | 'client_viewer';
export type TicketPriority = 'baja' | 'media' | 'alta' | 'urgente';
export type TicketStatus = 'abierto' | 'programado' | 'en_progreso' | 'cerrado';

export type Organization = {
  id: string;
  name: string;
  logo_url: string | null;
  created_at: string;
};

export type Profile = {
  id: string;
  // Nullable: staff users (Selladores Cobian employees) do not belong to a
  // client organization. Enforced by a DB CHECK constraint that requires
  // organization_id IS NOT NULL whenever role != 'staff'.
  organization_id: string | null;
  full_name: string;
  role: Role;
  created_at: string;
};

export type TicketComment = {
  id: string;
  ticket_id: string;
  author_id: string;
  body: string;
  is_internal: boolean;
  created_at: string;
};

export type Property = {
  id: string;
  organization_id: string;
  name: string;
  brand: string | null;
  address: string;
  city: string;
  country: string;
  photo_url: string | null;
  created_at: string;
};

export type RoofZone = {
  id: string;
  property_id: string;
  name: string;
  area_sqm: number;
  area_sqft: number;
  system_manufacturer: string;
  system_product: string;
  system_category: string;
  install_date: string;
  warranty_years: number;
  warranty_expiry_date: string;
  installer: string;
  notes: string | null;
  created_at: string;
};

export type Inspection = {
  id: string;
  roof_zone_id: string;
  inspection_date: string;
  inspector_name: string;
  report_pdf_url: string | null;
  summary: string;
  created_at: string;
};

export type InspectionPhoto = {
  id: string;
  inspection_id: string;
  photo_url: string;
  caption: string | null;
};

export type Ticket = {
  id: string;
  organization_id: string;
  property_id: string;
  roof_zone_id: string | null;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  created_by: string;
  assigned_to: string | null;
  created_at: string;
  closed_at: string | null;
  resolution_notes: string | null;
};

export type TicketPhoto = {
  id: string;
  ticket_id: string;
  photo_url: string;
};

type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      organizations: Table<Organization>;
      profiles: Table<Profile>;
      properties: Table<Property>;
      roof_zones: Table<RoofZone>;
      inspections: Table<Inspection>;
      inspection_photos: Table<InspectionPhoto>;
      tickets: Table<Ticket>;
      ticket_photos: Table<TicketPhoto>;
      ticket_comments: Table<TicketComment>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
