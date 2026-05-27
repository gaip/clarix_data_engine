/**
 * mockDACHData.ts — Realistic messy DACH enterprise data
 *
 * Scenario: Katadyn Group — 7 subsidiaries, 5 ERPs
 * Each ERP stores the same real-world customers differently:
 *   - Different legal suffixes (GmbH vs AG vs Inc.)
 *   - Typos, abbreviations, casing
 *   - Different address formats (Strasse vs Str. vs missing)
 *   - Revenue in different currencies
 *   - Missing fields
 *
 * This is what a real CFO's data looks like before MDM.
 */

export type FieldName =
  | 'company_name'
  | 'street'
  | 'postal_code'
  | 'city'
  | 'country'
  | 'vat_id'
  | 'revenue'
  | 'currency'
  | 'contact_email'
  | 'phone';

export interface SourceRecord {
  id: string;
  source_system: string;
  source_icon: string;
  entity_type: 'customer' | 'supplier' | 'product';
  /** Raw field values exactly as they appear in the ERP */
  fields: Record<FieldName, string | number | null>;
  /** When this record was last updated in the source */
  last_updated: string;
  /** Data quality issues flagged */
  quality_flags: string[];
}

export interface MatchCluster {
  cluster_id: string;
  label: string;
  records: SourceRecord[];
}

// ─── Source system definitions ──────────────────────────────────────────────

export const SOURCE_SYSTEMS = [
  { id: 'dynamics-bc',  name: 'Dynamics BC (KD)',      icon: '🔵', color: '#3b82f6' },
  { id: 'navision',     name: 'Navision 2016 (Spectra)', icon: '📦', color: '#8b5cf6' },
  { id: 'abacus',       name: 'Abacus (Optimus)',       icon: '🧮', color: '#10b981' },
  { id: 'gestimum',     name: 'Gestimum (SteriPEN)',    icon: '🇫🇷', color: '#f59e0b' },
  { id: 'dynamics-crm', name: 'Dynamics Sales (CRM)',   icon: '💼', color: '#ef4444' },
] as const;

export type SourceSystemId = typeof SOURCE_SYSTEMS[number]['id'];

// ─── Cluster 1: Alpine Sports International ─────────────────────────────────

const cluster1: SourceRecord[] = [
  {
    id: 'BC-CUST-10042',
    source_system: 'dynamics-bc',
    source_icon: '🔵',
    entity_type: 'customer',
    fields: {
      company_name: 'Alpine Sports International AG',
      street: 'Industriestrasse 47',
      postal_code: '8304',
      city: 'Wallisellen',
      country: 'CH',
      vat_id: 'CHE-109.876.543',
      revenue: 2_340_000,
      currency: 'CHF',
      contact_email: 'procurement@alpinesports.ch',
      phone: '+41 44 832 12 00',
    },
    last_updated: '2026-05-01T08:14:00Z',
    quality_flags: [],
  },
  {
    id: 'NAV-K-5587',
    source_system: 'navision',
    source_icon: '📦',
    entity_type: 'customer',
    fields: {
      company_name: 'Alpine Sports Intl.',
      street: 'Industriestr. 47',
      postal_code: '8304',
      city: 'Wallisellen',
      country: 'Schweiz',
      vat_id: null,
      revenue: 1_870_000,
      currency: 'CHF',
      contact_email: null,
      phone: '044 832 12 00',
    },
    last_updated: '2026-04-28T22:00:00Z',
    quality_flags: ['missing_vat', 'missing_email'],
  },
  {
    id: 'ABA-12890',
    source_system: 'abacus',
    source_icon: '🧮',
    entity_type: 'customer',
    fields: {
      company_name: 'Alpine Sports International',
      street: 'Industriestrasse 47',
      postal_code: '8304',
      city: 'wallisellen',
      country: 'CH',
      vat_id: 'CHE-109.876.543',
      revenue: 890_000,
      currency: 'CHF',
      contact_email: 'info@alpine-sports.ch',
      phone: '+41448321200',
    },
    last_updated: '2026-05-02T06:30:00Z',
    quality_flags: ['city_lowercase'],
  },
  {
    id: 'GS-F-2201',
    source_system: 'gestimum',
    source_icon: '🇫🇷',
    entity_type: 'customer',
    fields: {
      company_name: 'Alpine Sports International SARL',
      street: '47 Rue de l\'Industrie',
      postal_code: '68100',
      city: 'Mulhouse',
      country: 'FR',
      vat_id: 'FR76 432 876 123',
      revenue: 420_000,
      currency: 'EUR',
      contact_email: 'achats@alpinesports.fr',
      phone: '+33 3 89 42 10 00',
    },
    last_updated: '2026-04-15T14:00:00Z',
    quality_flags: ['stale_data'],
  },
];

// ─── Cluster 2: Berghaus Outdoor Equipment ──────────────────────────────────

const cluster2: SourceRecord[] = [
  {
    id: 'BC-CUST-10108',
    source_system: 'dynamics-bc',
    source_icon: '🔵',
    entity_type: 'customer',
    fields: {
      company_name: 'Berghaus Outdoor Equipment GmbH',
      street: 'Am Stadtpark 15',
      postal_code: '80331',
      city: 'München',
      country: 'DE',
      vat_id: 'DE 314 258 769',
      revenue: 1_780_000,
      currency: 'EUR',
      contact_email: 'einkauf@berghaus-outdoor.de',
      phone: '+49 89 123 456 0',
    },
    last_updated: '2026-05-02T07:55:00Z',
    quality_flags: [],
  },
  {
    id: 'NAV-K-6201',
    source_system: 'navision',
    source_icon: '📦',
    entity_type: 'customer',
    fields: {
      company_name: 'Berghaus Outdoor Equipm. GmbH',
      street: 'Am Stadtpark 15',
      postal_code: '80331',
      city: 'Muenchen',
      country: 'DE',
      vat_id: 'DE314258769',
      revenue: 560_000,
      currency: 'EUR',
      contact_email: null,
      phone: '089 123 456 0',
    },
    last_updated: '2026-04-20T22:00:00Z',
    quality_flags: ['missing_email', 'truncated_name'],
  },
  {
    id: 'CRM-ACC-8834',
    source_system: 'dynamics-crm',
    source_icon: '💼',
    entity_type: 'customer',
    fields: {
      company_name: 'Berghaus Outdoor',
      street: null,
      postal_code: null,
      city: 'Munich',
      country: 'Germany',
      vat_id: null,
      revenue: null,
      currency: null,
      contact_email: 'hans.mueller@berghaus-outdoor.de',
      phone: '+49 89 123 456 78',
    },
    last_updated: '2026-05-01T10:30:00Z',
    quality_flags: ['missing_address', 'missing_vat', 'missing_revenue'],
  },
];

// ─── Cluster 3: Schweizer Bundesbahnen (SBB) ───────────────────────────────

const cluster3: SourceRecord[] = [
  {
    id: 'BC-CUST-10001',
    source_system: 'dynamics-bc',
    source_icon: '🔵',
    entity_type: 'customer',
    fields: {
      company_name: 'Schweizerische Bundesbahnen SBB AG',
      street: 'Hilfikerstrasse 1',
      postal_code: '3000',
      city: 'Bern',
      country: 'CH',
      vat_id: 'CHE-105.838.471',
      revenue: 4_200_000,
      currency: 'CHF',
      contact_email: 'beschaffung@sbb.ch',
      phone: '+41 51 220 11 11',
    },
    last_updated: '2026-05-02T08:14:00Z',
    quality_flags: [],
  },
  {
    id: 'ABA-10020',
    source_system: 'abacus',
    source_icon: '🧮',
    entity_type: 'customer',
    fields: {
      company_name: 'SBB AG',
      street: 'Hilfikerstr. 1',
      postal_code: '3000',
      city: 'Bern',
      country: 'CH',
      vat_id: 'CHE-105.838.471',
      revenue: 1_100_000,
      currency: 'CHF',
      contact_email: 'sbb-einkauf@sbb.ch',
      phone: null,
    },
    last_updated: '2026-04-30T06:30:00Z',
    quality_flags: ['missing_phone'],
  },
  {
    id: 'GS-F-1105',
    source_system: 'gestimum',
    source_icon: '🇫🇷',
    entity_type: 'customer',
    fields: {
      company_name: 'CFF SA',
      street: '1 Hilfikerstrasse',
      postal_code: '3000',
      city: 'Berne',
      country: 'CH',
      vat_id: null,
      revenue: 310_000,
      currency: 'CHF',
      contact_email: null,
      phone: null,
    },
    last_updated: '2026-03-15T14:00:00Z',
    quality_flags: ['french_name_variant', 'stale_data', 'missing_vat', 'missing_contact'],
  },
];

// ─── Cluster 4: Globetrotter AG ─────────────────────────────────────────────

const cluster4: SourceRecord[] = [
  {
    id: 'BC-CUST-10205',
    source_system: 'dynamics-bc',
    source_icon: '🔵',
    entity_type: 'customer',
    fields: {
      company_name: 'Globetrotter AG',
      street: 'Neuengasse 23',
      postal_code: '3001',
      city: 'Bern',
      country: 'CH',
      vat_id: 'CHE-112.456.789',
      revenue: 890_000,
      currency: 'CHF',
      contact_email: 'order@globetrotter.ch',
      phone: '+41 31 313 00 10',
    },
    last_updated: '2026-05-01T07:20:00Z',
    quality_flags: [],
  },
  {
    id: 'NAV-K-7788',
    source_system: 'navision',
    source_icon: '📦',
    entity_type: 'customer',
    fields: {
      company_name: 'Globetrotter Travel Service AG',
      street: 'Neuengasse 23',
      postal_code: '3001',
      city: 'Bern',
      country: 'CH',
      vat_id: 'CHE-112.456.789',
      revenue: 340_000,
      currency: 'CHF',
      contact_email: 'bestellungen@globetrotter.ch',
      phone: '+41 31 313 00 10',
    },
    last_updated: '2026-04-25T22:00:00Z',
    quality_flags: [],
  },
];

// ─── Cluster 5: Decathlon SE ────────────────────────────────────────────────

const cluster5: SourceRecord[] = [
  {
    id: 'BC-CUST-10312',
    source_system: 'dynamics-bc',
    source_icon: '🔵',
    entity_type: 'customer',
    fields: {
      company_name: 'Decathlon SE',
      street: '4 Boulevard de Mons',
      postal_code: '59650',
      city: 'Villeneuve-d\'Ascq',
      country: 'FR',
      vat_id: 'FR 40 306 138 900',
      revenue: 3_100_000,
      currency: 'EUR',
      contact_email: 'sourcing@decathlon.com',
      phone: '+33 3 20 19 60 00',
    },
    last_updated: '2026-05-02T07:55:00Z',
    quality_flags: [],
  },
  {
    id: 'GS-F-3302',
    source_system: 'gestimum',
    source_icon: '🇫🇷',
    entity_type: 'customer',
    fields: {
      company_name: 'DECATHLON',
      street: '4 Bd de Mons',
      postal_code: '59650',
      city: 'Villeneuve d\'Ascq',
      country: 'FR',
      vat_id: 'FR40306138900',
      revenue: 1_250_000,
      currency: 'EUR',
      contact_email: 'achats@decathlon.fr',
      phone: '03 20 19 60 00',
    },
    last_updated: '2026-04-10T14:00:00Z',
    quality_flags: ['all_caps_name'],
  },
  {
    id: 'CRM-ACC-9102',
    source_system: 'dynamics-crm',
    source_icon: '💼',
    entity_type: 'customer',
    fields: {
      company_name: 'Decathlon Sports',
      street: null,
      postal_code: null,
      city: 'Lille',
      country: 'France',
      vat_id: null,
      revenue: null,
      currency: null,
      contact_email: 'jean.dupont@decathlon.com',
      phone: null,
    },
    last_updated: '2026-05-01T15:00:00Z',
    quality_flags: ['missing_address', 'missing_vat', 'wrong_city'],
  },
];

// ─── Cluster 6 (unmatched singleton) ────────────────────────────────────────

const singleton1: SourceRecord[] = [
  {
    id: 'ABA-19001',
    source_system: 'abacus',
    source_icon: '🧮',
    entity_type: 'customer',
    fields: {
      company_name: 'Mammut Sports Group AG',
      street: 'Birren',
      postal_code: '5703',
      city: 'Seon',
      country: 'CH',
      vat_id: 'CHE-100.155.369',
      revenue: 620_000,
      currency: 'CHF',
      contact_email: 'supply@mammut.com',
      phone: '+41 62 769 81 81',
    },
    last_updated: '2026-05-02T06:30:00Z',
    quality_flags: [],
  },
];

// ─── Export all clusters ────────────────────────────────────────────────────

export const MATCH_CLUSTERS: MatchCluster[] = [
  { cluster_id: 'CL-001', label: 'Alpine Sports International', records: cluster1 },
  { cluster_id: 'CL-002', label: 'Berghaus Outdoor Equipment',  records: cluster2 },
  { cluster_id: 'CL-003', label: 'SBB / CFF',                   records: cluster3 },
  { cluster_id: 'CL-004', label: 'Globetrotter AG',             records: cluster4 },
  { cluster_id: 'CL-005', label: 'Decathlon SE',                records: cluster5 },
  { cluster_id: 'CL-006', label: 'Mammut Sports Group',         records: singleton1 },
];

export const ALL_RECORDS: SourceRecord[] = MATCH_CLUSTERS.flatMap(c => c.records);

// ─── Field metadata for the UI ──────────────────────────────────────────────

export const FIELD_META: Record<FieldName, { label: string; category: 'identity' | 'address' | 'financial' | 'contact' }> = {
  company_name:  { label: 'Company Name',  category: 'identity' },
  street:        { label: 'Street',        category: 'address' },
  postal_code:   { label: 'Postal Code',   category: 'address' },
  city:          { label: 'City',          category: 'address' },
  country:       { label: 'Country',       category: 'address' },
  vat_id:        { label: 'VAT / UID',    category: 'identity' },
  revenue:       { label: 'Revenue',       category: 'financial' },
  currency:      { label: 'Currency',      category: 'financial' },
  contact_email: { label: 'Contact Email', category: 'contact' },
  phone:         { label: 'Phone',         category: 'contact' },
};
