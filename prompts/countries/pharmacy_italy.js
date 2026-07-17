/**
 * PHARMACY ITALY - Profilo utenti farmacie italiane
 * Fonte dati: ISTAT, Federfarma, AIFA OsMed 2023, Doxa Pharma, Censis-Federfarma 2025
 * Ultimo aggiornamento: Ottobre 2025
 * 
 * Questo file contiene le distribuzioni demografiche e comportamentali
 * per generare personas sintetiche rappresentative degli utenti delle farmacie in Italia
 */

export const pharmacyItalyProfile = {
  
  // ============================================
  // METADATA
  // ============================================
  sector: "pharmacy_retail",
  country: "IT",
  target_population: "Utenti farmacie italiane",
  sample_base: "720M ingressi/anno (2023)",
  last_updated: "2025-10",
  
  // ============================================
  // DEMOGRAFIA
  // ============================================
  demographics: {
    
    // ETÀ - Distribuzione per fasce
    age: {
      distribution: [
        { range: "18-29", weight: 0.08, notes: "Bassa frequenza, uso occasionale" },
        { range: "30-49", weight: 0.34, notes: "Adulti attivi, farmaci da banco e pediatrici" },
        { range: "50-69", weight: 0.42, notes: "Fascia più rappresentata, uso regolare" },
        { range: "70+", weight: 0.24, notes: "Altissima frequenza, polifarmacoterapia" }
      ],
      mean_age: 50,
      median_age: 52,
      notes: "L'età media è 50 anni, ma gli over 70 hanno frequenza settimanale molto più alta (41.8%)"
    },
    
    // GENERE - Differenze marcate
    gender: {
      distribution: [
        { value: "F", weight: 0.53, consumption_index: 1.13 }, // Donne consumano più farmaci (60.7% vs 53.6%)
        { value: "M", weight: 0.47, consumption_index: 1.00 }
      ],
      notes: "Le donne mostrano maggiore frequenza (fino a 72% nei campioni survey) e consumo più alto di farmaci"
    },
    
    // ISTRUZIONE - Popolazione mediamente istruita
    education: {
      distribution: [
        { level: "elementary", label: "Licenza media o inferiore", weight: 0.13 },
        { level: "high_school", label: "Diploma superiore", weight: 0.53 },
        { level: "bachelor", label: "Laurea triennale", weight: 0.20 },
        { level: "master", label: "Laurea magistrale/specialistica", weight: 0.14 }
      ],
      notes: "34% laureati (sopra media nazionale). Chi ha titolo basso usa più farmaci con prescrizione; chi ha titolo alto usa più OTC"
    },
    
    // GEOGRAFIA - Forte variabilità Nord-Sud
    geography: {
      distribution: [
        { 
          macro_area: "Nord-Ovest", 
          weight: 0.26,
          regions: ["Piemonte", "Valle d'Aosta", "Lombardia", "Liguria"],
          prescription_rate: 0.642,
          notes: "Liguria: 35% farmaci Classe C (con ricetta ma a pagamento)"
        },
        { 
          macro_area: "Nord-Est", 
          weight: 0.20,
          regions: ["Trentino-Alto Adige", "Veneto", "Friuli-Venezia Giulia", "Emilia-Romagna"],
          prescription_rate: 0.642,
          notes: "Trentino: 21% acquisti sono OTC/automedicazione"
        },
        { 
          macro_area: "Centro", 
          weight: 0.20,
          regions: ["Toscana", "Umbria", "Marche", "Lazio"],
          prescription_rate: 0.694,
          notes: "Prevalenza prescrizioni intermedia"
        },
        { 
          macro_area: "Sud e Isole", 
          weight: 0.34,
          regions: ["Abruzzo", "Molise", "Campania", "Puglia", "Basilicata", "Calabria", "Sicilia", "Sardegna"],
          prescription_rate: 0.705,
          notes: "Maggior uso farmaci SSN. Basilicata: 70% accessi per farmaci rimborsati"
        }
      ],
      notes: "Sud: più farmaci rimborsati SSN. Nord: più automedicazione e farmaci a pagamento"
    }
  },
  
  // ============================================
  // COMPORTAMENTI
  // ============================================
  behaviors: {
    
    // FREQUENZA DI VISITA
    visit_frequency: {
      distribution: [
        { frequency: "weekly", label: "Almeno 1 volta/settimana", weight: 0.288, typical_age: "65+" },
        { frequency: "monthly", label: "Circa 1 volta/mese", weight: 0.500, typical_age: "30-64" },
        { frequency: "quarterly", label: "Ogni 3-6 mesi", weight: 0.183, typical_age: "18-34" },
        { frequency: "rarely", label: "Meno di 2 volte/anno", weight: 0.029, typical_age: "18-29" }
      ],
      age_correlation: {
        "18-34": { weekly: 0.15, monthly: 0.45, quarterly: 0.30, rarely: 0.10 },
        "35-64": { weekly: 0.25, monthly: 0.55, quarterly: 0.18, rarely: 0.02 },
        "65+": { weekly: 0.418, monthly: 0.50, quarterly: 0.08, rarely: 0.002 }
      },
      notes: "41.8% degli over 64 va almeno 1 volta/settimana. Frequenza cresce fortemente con l'età"
    },
    
    // FIDELIZZAZIONE
    loyalty: {
      has_trusted_pharmacy: 0.60, // 60% popolazione generale
      by_age: [
        { age_group: "18-34", loyalty_rate: 0.57 },
        { age_group: "35-64", loyalty_rate: 0.60 },
        { age_group: "65+", loyalty_rate: 0.742 }
      ],
      chronic_patients: 0.75, // Pazienti cronici ancora più fedeli
      notes: "La fidelizzazione cresce con l'età: 74.2% over 65 vs 57% giovani 18-34"
    },
    
    // TIPOLOGIA ACQUISTI
    purchase_types: {
      prescription_drugs_SSN: {
        label: "Farmaci con ricetta SSN (rimborsati)",
        national_avg: 0.45,
        by_region: {
          "Sud": 0.60,      // Basilicata fino a 70%
          "Centro": 0.48,
          "Nord": 0.35
        }
      },
      prescription_drugs_private: {
        label: "Farmaci Classe C (con ricetta, a pagamento)",
        national_avg: 0.25,
        by_region: {
          "Nord": 0.35,     // Liguria fino a 35%
          "Centro": 0.25,
          "Sud": 0.15
        }
      },
      OTC_SOP: {
        label: "Farmaci automedicazione (senza ricetta)",
        national_avg: 0.30,
        by_region: {
          "Nord": 0.30,     // Trentino fino a 21%
          "Centro": 0.27,
          "Sud": 0.25
        },
        top_products: ["Ibuprofene", "Diclofenac", "Paracetamolo"],
        growth_2023: 0.048 // +4.8% nel 2023
      },
      generic_drugs: {
        habitual_users: 0.365,      // 36.5% sceglie abitualmente equivalenti
        tried_at_least_once: 0.84,  // 84% li ha usati almeno 1 volta
        chronic_patients: 0.913,    // 91.3% pazienti cronici
        motivations: {
          "economic_savings": 0.521,
          "pharmacist_trust": 0.440,
          "doctor_prescription": 0.201
        }
      }
    },
    
    // PATTERN TEMPORALI
    temporal_patterns: {
      seasonal: {
        peak_month: "dicembre",
        peak_visits: 67_000_000, // 67M ingressi
        low_month: "agosto",
        low_visits: 54_000_000,  // 54M ingressi
        monthly_avg: 60_000_000,
        notes: "Picco invernale legato a influenza/festività. Calo estivo per ferie"
      },
      daily: {
        peak_times: ["7:00-9:00", "18:00-20:00"],
        low_times: ["13:00-15:00"],
        night_visits: 0.02, // Solo 2% va in farmacia di notte
        notes: "Concentrazione mattino presto e sera. Primo pomeriggio tranquillo"
      },
      yearly_trend: {
        total_visits_2023: 720_000_000,
        visits_per_pharmacy_month: 3_000,
        visits_per_pharmacy_day: 120,
        notes: "Media 120 pazienti/giorno per farmacia"
      }
    }
  },
  
  // ============================================
  // MOTIVAZIONI E ATTITUDINI
  // ============================================
  motivations: {
    
    // CRITERI DI SCELTA FARMACIA
    selection_criteria: [
      { factor: "proximity", label: "Vicinanza casa/lavoro", weight: 0.66, rank: 1 },
      { factor: "staff_competence", label: "Competenza personale", weight: 0.49, rank: 2 },
      { factor: "trust_pharmacist", label: "Fiducia nel farmacista", weight: 0.43, rank: 3 },
      { factor: "quality_advice", label: "Qualità consigli", weight: 0.34, rank: 4 },
      { factor: "professionalism", label: "Professionalità generale", weight: 0.70, rank: 1 }
    ],
    notes: "Prossimità è dominante (66%), ma professionalità/competenza sono determinanti per fidelizzazione (70%)"
  },
  
  // PERCEZIONE POST-PANDEMIA
  post_covid_perception: {
    essential_services: 0.90, // >90% ritiene servizi farmacia essenziali
    new_services_appreciation: [
      "Tamponi COVID-19",
      "Vaccinazioni",
      "Consulenze preventive",
      "Screening salute"
    ],
    impact_on_youth: "Anche i giovani frequentano di più e apprezzano il ruolo preventivo",
    notes: "Pandemia ha consolidato percezione farmacia come presidio sanitario prossimità"
  },
  
  // ============================================
  // SEGMENTI TIPICI
  // ============================================
  typical_segments: [
    {
      segment_id: "elderly_chronic",
      label: "Anziani con patologie croniche",
      size: 0.24,
      characteristics: {
        age: "70+",
        visit_frequency: "weekly",
        loyalty: "very_high",
        prescription_rate: 1.00, // Praticamente 100%
        main_needs: ["Farmaci cronici SSN", "Consulenza terapeutica", "Prossimità"],
        geography: "Omogeneamente distribuiti, lieve prevalenza Sud"
      }
    },
    {
      segment_id: "active_adults",
      label: "Adulti attivi 30-50",
      size: 0.34,
      characteristics: {
        age: "30-49",
        visit_frequency: "monthly",
        loyalty: "medium",
        main_needs: ["Farmaci pediatrici", "OTC sintomatici", "Rapidità servizio"],
        geography: "Prevalenza Nord, città medie-grandi"
      }
    },
    {
      segment_id: "mature_regulars",
      label: "Maturi con consumo regolare",
      size: 0.42,
      characteristics: {
        age: "50-69",
        visit_frequency: "monthly-weekly",
        loyalty: "high",
        main_needs: ["Mix prescrizione/automedicazione", "Consigli preventivi", "Fiducia farmacista"],
        geography: "Distribuiti omogeneamente"
      }
    },
    {
      segment_id: "young_occasional",
      label: "Giovani occasionali",
      size: 0.08,
      characteristics: {
        age: "18-29",
        visit_frequency: "quarterly",
        loyalty: "low",
        main_needs: ["OTC sintomatici", "Contraccettivi", "Integratori sport"],
        geography: "Città universitarie, aree urbane"
      }
    }
  ],
  
  // ============================================
  // CORRELAZIONI CHIAVE
  // ============================================
  correlations: {
    age_vs_frequency: {
      correlation: 0.85,
      type: "strong_positive",
      note: "Età è il predittore più forte della frequenza di visita"
    },
    gender_vs_consumption: {
      female_index: 1.13,
      male_index: 1.00,
      note: "Donne consumano 13% in più di farmaci, maggiore su OTC"
    },
    education_vs_drug_type: {
      low_education: "Più farmaci con prescrizione",
      high_education: "Più farmaci automedicazione (OTC)",
      note: "Relazione inversa rispetto ad altri paesi UE"
    },
    geography_vs_reimbursement: {
      south_SSN_rate: 0.70,
      north_SSN_rate: 0.35,
      note: "Sud usa molto più farmaci rimborsati. Nord più privati/OTC"
    },
    loyalty_vs_age: {
      correlation: 0.75,
      type: "strong_positive",
      note: "Fidelizzazione cresce linearmente con età (57% giovani → 74% anziani)"
    }
  },
  
  // ============================================
  // NOTE METODOLOGICHE
  // ============================================
  methodology: {
    primary_sources: [
      "Federfarma - Relazione 2024 (dati 2023)",
      "AIFA OsMed 2023 - Rapporto nazionale",
      "Doxa Pharma - Barometro Farmacie 2023 (n=2000)",
      "Censis-Federfarma 2025 - Indagine nazionale",
      "Cittadinanzattiva-Federfarma - VI Rapporto (n=4000)",
      "ISTAT - Annuario statistico 2023",
      "Eurostat - Health Interview Survey 2019"
    ],
    sample_quality: "Alta - fonti multiple, campioni ampi, dati amministrativi",
    geographic_coverage: "Nazionale con dettaglio regionale",
    temporal_coverage: "2023-2025 (dati recenti post-pandemia)",
    limitations: [
      "Survey online tendono a sovrarappresentare donne e persone istruite",
      "Dati amministrativi (prescrizioni) non catturano acquisti all'estero o online",
      "Variabilità regionale alta, medie nazionali possono mascherare differenze locali"
    ]
  },
  
  // ============================================
  // UTILITIES PER GENERAZIONE PERSONAS
  // ============================================
  generation_utils: {
    
    /**
     * Suggerisce peso campionario per età basato su frequenza effettiva di visita
     * Gli anziani vanno sovracampionati perché visitano più spesso
     */
    weighted_age_sampling: [
      { age_range: "18-29", demo_weight: 0.08, visit_weight: 0.03 },  // Pochi e rari
      { age_range: "30-49", demo_weight: 0.34, visit_weight: 0.28 },  // Molti ma non frequentissimi
      { age_range: "50-69", demo_weight: 0.42, visit_weight: 0.45 },  // Molti e frequenti
      { age_range: "70+", demo_weight: 0.24, visit_weight: 0.32 }     // Meno numerosi ma ultra-frequenti
    ],
    
    /**
     * Matrice di probabilità condizionata: date età e genere, quale tipo di acquisto?
     */
    purchase_likelihood_matrix: {
      "F_18-29": { prescription: 0.30, OTC: 0.70, chronic: 0.05 },
      "F_30-49": { prescription: 0.50, OTC: 0.50, chronic: 0.15 },
      "F_50-69": { prescription: 0.70, OTC: 0.30, chronic: 0.45 },
      "F_70+": { prescription: 0.90, OTC: 0.10, chronic: 0.85 },
      "M_18-29": { prescription: 0.25, OTC: 0.75, chronic: 0.03 },
      "M_30-49": { prescription: 0.45, OTC: 0.55, chronic: 0.12 },
      "M_50-69": { prescription: 0.65, OTC: 0.35, chronic: 0.40 },
      "M_70+": { prescription: 0.88, OTC: 0.12, chronic: 0.80 }
    },
    
    /**
     * Generatore di motivazioni tipiche per profilo
     */
    typical_reasons_by_profile: {
      "elderly_chronic": [
        "Ritiro farmaci per ipertensione/diabete",
        "Controllo pressione gratuito",
        "Consulenza su interazioni farmaci",
        "Acquisto prodotti per incontinenza"
      ],
      "active_adults": [
        "Farmaci antipiretici per bambini",
        "Prodotti per raffreddore/influenza",
        "Integratori vitaminici famiglia",
        "Prodotti solari estate"
      ],
      "mature_regulars": [
        "Farmaci per colesterolo/pressione",
        "Antidolorifici per dolori articolari",
        "Consulenza su sintomi nuovi",
        "Controlli preventivi (glicemia, colesterolo)"
      ],
      "young_occasional": [
        "Farmaci da banco per mal di testa",
        "Test gravidanza",
        "Prodotti dermatologici (acne)",
        "Integratori sportivi"
      ]
    }
  }
};

// Export default per compatibilità
export default pharmacyItalyProfile;
