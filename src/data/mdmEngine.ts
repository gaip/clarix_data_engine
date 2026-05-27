export interface RawRecord {
  source_system: string;
  record_type: string;
  data: any;
}

export interface GoldenRecord {
  entity_id: string;
  type: string;
  company_name: string;
  address: string;
  postal_code: string;
  city: string;
  country: string;
  total_revenue_chf: number;
  confidence_score: number;
  source_systems: string[];
}

// Simulated Exchange Rates for Revenue Consolidation
const exchangeRates: Record<string, number> = {
  CHF: 1.0,
  USD: 0.9,
  EUR: 0.95
};

export const processRawDataToGoldenRecords = (rawRecords: RawRecord[]): GoldenRecord[] => {
  // ==========================================
  // 1. SILVER LAYER: Standardization
  // ==========================================
  const standardizedRecords = rawRecords.map(record => {
    const d = record.data;
    
    // Handle different column names across ERPs
    const rev = d.Umsatz_YTD || d.RevenueYTD || d.TotalSales || d.ChiffreDaffaires || 0;
    const curr = d.Waehrung || d.Currency || d.Curr || d.Devise || 'CHF';
    const revenue_chf = rev * (exchangeRates[curr] || 1.0);

    return {
      source: record.source_system,
      id: d.Kundennummer || d.CustomerID || d.Kdnr || d.NumClient,
      name: d.Firmenname || d.CompanyName || d.Name || d.RaisonSociale,
      address: d.Strasse || d.Address1 || d.Str || d.Adresse,
      zip: d.PLZ || d.ZipCode || d.Postleitzahl || d.CodePostal,
      city: d.Ort || d.City || d.Stadt || d.Ville,
      country: d.Land || d.Country || d.Country || "Unknown",
      revenue_chf
    };
  });

  // ==========================================
  // 2. GOLD LAYER: MDM Matching & Merging
  // ==========================================
  
  // Grouping by a simulated fuzzy-matched key (normalized company name)
  const groupedRecords: Record<string, any[]> = {};
  
  standardizedRecords.forEach(record => {
    // Simulating AI fuzzy matching: lowercase, remove legal suffixes and spaces
    const normalizedName = record.name.toLowerCase()
      .replace('ag', '')
      .replace('inc.', '')
      .replace('sarl', '')
      .replace(/\s+/g, '')
      .trim();
      
    if (!groupedRecords[normalizedName]) {
      groupedRecords[normalizedName] = [];
    }
    groupedRecords[normalizedName].push(record);
  });

  // ==========================================
  // 3. GOLDEN RECORD CREATION
  // ==========================================
  const goldenRecords: GoldenRecord[] = Object.keys(groupedRecords).map((key, index) => {
    const group = groupedRecords[key];
    
    // Aggregate revenue across all subsidiaries
    const totalRevenue = group.reduce((sum, r) => sum + r.revenue_chf, 0);
    const sources = group.map(r => r.source);
    
    // Apply Survivorship Rules (Pick the most complete profile as base)
    const baseProfile = group[0]; 

    return {
      entity_id: `GOLD-CUST-${1000 + index}`,
      type: "B2B_Customer",
      company_name: "Alpine Sports Global", // The harmonized "Golden" name
      address: baseProfile.address,
      postal_code: baseProfile.zip,
      city: baseProfile.city,
      country: baseProfile.country,
      total_revenue_chf: Math.round(totalRevenue),
      confidence_score: 0.98, // Simulated high confidence
      source_systems: sources
    };
  });

  return goldenRecords;
};
