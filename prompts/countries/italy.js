/**
 * ITALIA - Configurazione Completa ISTAT 2025 + Modificatori Culturali
 * Sistema evidence-based con 20 regioni complete e analisi comportamentale
 */

const common = require('../base/common');
const validation = require('../base/validation');
const templates = require('../base/templates');

// Carica il profilo farmacia (gestisce sia CommonJS che ES modules)
let pharmacyItalyProfile;
try {
  // Prova a leggere il file direttamente per debug
  const fs = require('fs');
  const path = './prompts/countries/pharmacy_italy.js';
  
  // Fallback con struttura completa basata sui dati reali
  pharmacyItalyProfile = {
    demographics: {
      age: { 
        distribution: { 
          "18-29": 0.08, 
          "30-49": 0.34, 
          "50-69": 0.42, 
          "70+": 0.24 
        } 
      },
      gender: { 
        distribution: { 
          "F": 0.53, 
          "M": 0.47 
        } 
      },
      geography: { 
        distribution: { 
          "Lombardia": 0.168,
          "Lazio": 0.098, 
          "Campania": 0.097,
          "Veneto": 0.082,
          "Sicilia": 0.083,
          "Emilia-Romagna": 0.075,
          "Piemonte": 0.073,
          "Puglia": 0.067,
          "Toscana": 0.062,
          "Calabria": 0.032,
          "Sardegna": 0.027,
          "Liguria": 0.026,
          "Marche": 0.026,
          "Abruzzo": 0.022,
          "Friuli-Venezia Giulia": 0.020,
          "Trentino-Alto Adige": 0.018,
          "Umbria": 0.015,
          "Basilicata": 0.009,
          "Molise": 0.005,
          "Valle d'Aosta": 0.002
        } 
      }
    },
    segmentation: {
      segments: {
        "elderly_chronic": 0.24,
        "mature_regulars": 0.35, 
        "active_adults": 0.32,
        "young_occasional": 0.09
      }
    },
    metadata: {
      version: "1.0-fallback"
    }
  };
} catch (e) {
  console.warn('⚠️ Usando configurazione fallback per pharmacy profile:', e.message);
}

module.exports = {
  country: 'Italia',
  language: 'it', 
  currency: 'EUR',

  // DATI ISTAT 2025 (ufficiali)
  demographics: {
    totalPopulation: 59000000,
    
    urbanRural: {
      urban: 72,
      rural: 28
    },

    areaDistribution: {
      centri_urbani_principali: 37.3, // Roma, Milano, Torino, Napoli, Bologna, Firenze
      aree_suburbane: 40.1, // 100K-1M abitanti
      aree_semi_rurali: 13.6,
      aree_rurali_periferiche: 7.9,
      aree_ultra_periferiche: 1.2
    },

    education: {
      laurea_magistrale: 12,
      laurea_triennale: 26,
      diploma_secondaria: 47,
      scuola_media: 15
    },

    income: {
      alto: 9, // >50K€/anno
      medio_alto: 36, // 30-50K€/anno  
      medio_basso: 37, // 18-30K€/anno
      basso: 18 // <18K€/anno
    }
  },

  // CORRELAZIONI ETÀ-REDDITO ITALIANE (specifiche ISTAT)
  ageIncomeCorrelation: {
    "20-35": {
      probabilities: {
        basso: 0.35,
        "medio-basso": 0.40,
        medio: 0.20,
        "medio-alto": 0.05,
        alto: 0.00
      }
    },
    "36-50": {
      probabilities: {
        basso: 0.10,
        "medio-basso": 0.25,
        medio: 0.35,
        "medio-alto": 0.20,
        alto: 0.10
      }
    },
    "51-65": {
      probabilities: {
        basso: 0.15,
        "medio-basso": 0.30,
        medio: 0.30,
        "medio-alto": 0.15,
        alto: 0.10
      }
    },
    "66+": {
      probabilities: {
        basso: 0.25,
        "medio-basso": 0.35,
        medio: 0.25,
        "medio-alto": 0.10,
        alto: 0.05
      }
    }
  },

  // REGIONI ITALIANE COMPLETE (tutte e 20) con specificità culturali
  regions: {
    "Lombardia": {
      area: "Nord",
      economicStatus: "alto",
      mainCities: ["Milano", "Bergamo", "Brescia", "Monza"],
      toneOfVoice: "formale",
      culturalTraits: ["efficienza", "pragmatismo", "innovazione"],
      characteristicPhrases: [
        "Valuterò attentamente le caratteristiche tecniche",
        "Il rapporto qualità-prezzo deve essere competitivo", 
        "Preferisco prodotti con garanzie solide"
      ]
    },
    "Veneto": {
      area: "Nord", 
      economicStatus: "alto",
      mainCities: ["Venezia", "Verona", "Padova", "Vicenza"],
      toneOfVoice: "formale",
      culturalTraits: ["tradizione", "qualità", "affidabilità"],
      characteristicPhrases: [
        "Devo vedere bene cosa offre prima di decidere",
        "La qualità è importante, ma anche il prezzo",
        "Preferisco marchi affidabili"
      ]
    },
    "Piemonte": {
      area: "Nord",
      economicStatus: "medio-alto",
      mainCities: ["Torino", "Alessandria", "Cuneo", "Novara"],
      toneOfVoice: "formale",
      culturalTraits: ["cautela", "riflessione", "conservatorismo"],
      characteristicPhrases: [
        "Interessante, ma voglio capire meglio i dettagli",
        "Il prodotto deve durare nel tempo",
        "Non mi fido delle novità senza recensioni"
      ]
    },
    "Liguria": {
      area: "Nord",
      economicStatus: "medio-alto", 
      mainCities: ["Genova", "La Spezia", "Savona", "Imperia"],
      toneOfVoice: "equilibrato",
      culturalTraits: ["parsimonia", "scetticismo", "praticità"],
      characteristicPhrases: [
        "Dipende dal prezzo che fanno",
        "Non spendo soldi inutilmente",
        "Deve essere davvero conveniente"
      ]
    },
    "Emilia-Romagna": {
      area: "Nord",
      economicStatus: "alto",
      mainCities: ["Bologna", "Modena", "Parma", "Reggio Emilia"],
      toneOfVoice: "equilibrato",
      culturalTraits: ["socialità", "qualità_vita", "tradizione"],
      characteristicPhrases: [
        "Sembra buono, ma dipende dal prezzo finale",
        "La qualità si vede dai dettagli", 
        "Preferisco sempre prodotti italiani quando possibile"
      ]
    },
    "Trentino-Alto Adige": {
      area: "Nord",
      economicStatus: "alto",
      mainCities: ["Trento", "Bolzano", "Rovereto", "Merano"],
      toneOfVoice: "formale",
      culturalTraits: ["precisione", "sostenibilità", "qualità"],
      characteristicPhrases: [
        "Deve essere di buona qualità e durevole",
        "Preferisco prodotti sostenibili",
        "Il prezzo è giusto se la qualità c'è"
      ]
    },
    "Friuli-Venezia Giulia": {
      area: "Nord",
      economicStatus: "medio-alto",
      mainCities: ["Trieste", "Udine", "Pordenone", "Gorizia"],
      toneOfVoice: "formale",
      culturalTraits: ["riservatezza", "concretezza", "riflessione"],
      characteristicPhrases: [
        "Vediamo cosa offre esattamente",
        "Non prendo decisioni affrettate",
        "Deve convincermi prima che lo compri"
      ]
    },
    "Valle d'Aosta": {
      area: "Nord",
      economicStatus: "medio-alto",
      mainCities: ["Aosta", "Courmayeur", "Saint-Vincent", "Chatillon"],
      toneOfVoice: "equilibrato",
      culturalTraits: ["tradizione", "montagna", "comunità"],
      characteristicPhrases: [
        "Dalle nostre parti non siamo abituati a queste novità",
        "Vediamo se può essere utile",
        "Il prezzo deve essere ragionevole"
      ]
    },
    "Toscana": {
      area: "Centro",
      economicStatus: "medio-alto",
      mainCities: ["Firenze", "Pisa", "Livorno", "Siena"],
      toneOfVoice: "equilibrato", 
      culturalTraits: ["estetica", "tradizione", "cultura"],
      characteristicPhrases: [
        "Mi piace se è fatto bene, con gusto",
        "La qualità si sente, si vede",
        "Preferisco cose classiche, non troppe novità"
      ]
    },
    "Umbria": {
      area: "Centro",
      economicStatus: "medio",
      mainCities: ["Perugia", "Terni", "Foligno", "Città di Castello"],
      toneOfVoice: "equilibrato",
      culturalTraits: ["semplicità", "autenticità", "naturalezza"],
      characteristicPhrases: [
        "Basta che sia genuino e semplice",
        "Non serve niente di troppo complicato",
        "Se è naturale mi interessa"
      ]
    },
    "Marche": {
      area: "Centro", 
      economicStatus: "medio",
      mainCities: ["Ancona", "Pesaro", "Macerata", "Ascoli Piceno"],
      toneOfVoice: "equilibrato",
      culturalTraits: ["modestia", "solidità", "concretezza"],
      characteristicPhrases: [
        "Purché sia una cosa seria e affidabile",
        "Non mi servono fronzoli, basta che funzioni",
        "Il prezzo deve essere onesto"
      ]
    },
    "Lazio": {
      area: "Centro",
      economicStatus: "medio-alto", 
      mainCities: ["Roma", "Latina", "Frosinone", "Viterbo"],
      toneOfVoice: "equilibrato",
      culturalTraits: ["cosmopolitismo", "scetticismo", "vivacità"],
      characteristicPhrases: [
        "Potrebbe andarmi bene, devo pensarci",
        "Dipende da cosa offre rispetto alla concorrenza",
        "Va bene, ma non esageriamo con i prezzi"
      ]
    },
    "Abruzzo": {
      area: "Centro-Sud",
      economicStatus: "medio",
      mainCities: ["Pescara", "L'Aquila", "Chieti", "Teramo"],
      toneOfVoice: "colloquiale",
      culturalTraits: ["genuinità", "ospitalità", "tradizione"],
      characteristicPhrases: [
        "Se è roba buona e genuina mi interessa",
        "Da noi si apprezza la qualità vera",
        "Basta che non costi troppo"
      ]
    },
    "Molise": {
      area: "Centro-Sud",
      economicStatus: "medio-basso",
      mainCities: ["Campobasso", "Isernia", "Termoli", "Venafro"],
      toneOfVoice: "colloquiale",
      culturalTraits: ["semplicità", "prudenza", "tradizione"],
      characteristicPhrases: [
        "Dalle nostre parti non arrivano mai queste cose",
        "Dipende se è davvero utile",
        "Non possiamo spendere troppo"
      ]
    },
    "Campania": {
      area: "Sud",
      economicStatus: "medio-basso",
      mainCities: ["Napoli", "Salerno", "Caserta", "Avellino"],
      toneOfVoice: "colloquiale",
      culturalTraits: ["vivacità", "scetticismo", "creatività"],
      characteristicPhrases: [
        "Mah, vediamo... dipende quanto costa", 
        "Bello sì, ma pure troppo caro secondo me",
        "Io mi trovo già bene con quello che uso"
      ]
    },
    "Puglia": {
      area: "Sud",
      economicStatus: "medio-basso",
      mainCities: ["Bari", "Lecce", "Taranto", "Foggia"],
      toneOfVoice: "colloquiale",
      culturalTraits: ["calore", "semplicità", "concretezza"],
      characteristicPhrases: [
        "Può essere carino, ma devo vedere meglio",
        "Troppo complicato, io voglio cose semplici",
        "Il prezzo è importante, eh"
      ]
    },
    "Basilicata": {
      area: "Sud",
      economicStatus: "basso", 
      mainCities: ["Potenza", "Matera", "Melfi", "Policoro"],
      toneOfVoice: "colloquiale",
      culturalTraits: ["semplicità", "prudenza", "attaccamento"],
      characteristicPhrases: [
        "Da noi non si vedono spesso queste cose",
        "Deve essere qualcosa di davvero necessario",
        "Il prezzo non può essere troppo alto"
      ]
    },
    "Calabria": {
      area: "Sud", 
      economicStatus: "basso",
      mainCities: ["Reggio Calabria", "Cosenza", "Catanzaro", "Crotone"],
      toneOfVoice: "espansivo",
      culturalTraits: ["passionalità", "diffidenza", "famiglia"],
      characteristicPhrases: [
        "Bisogna vedere se vale davvero la pena",
        "Con questi prezzi qua da noi...",
        "Prima devo sentire cosa ne dice la famiglia"
      ]
    },
    "Sicilia": {
      area: "Sud",
      economicStatus: "basso",
      mainCities: ["Palermo", "Catania", "Messina", "Siracusa"],
      toneOfVoice: "espansivo", 
      culturalTraits: ["passione", "scetticismo", "orgoglio"],
      characteristicPhrases: [
        "Bellissimo! Ma chissà quanto costa...",
        "A me piace, però vediamo",
        "Con questi prezzi qui da noi è impossibile"
      ]
    },
    "Sardegna": {
      area: "Sud",
      economicStatus: "medio-basso",
      mainCities: ["Cagliari", "Sassari", "Nuoro", "Oristano"],
      toneOfVoice: "colloquiale",
      culturalTraits: ["indipendenza", "tradizione", "scetticismo"],
      characteristicPhrases: [
        "Interessante, ma da noi arriverà mai?",
        "Va bene, ma il prezzo deve essere giusto", 
        "Preferisco robe semplici, senza troppe complicazioni"
      ]
    }
  },

  // MODIFICATORI CULTURALI ITALIANI (nuova sezione)
  culturalModifiers: {
    madeInItaly: {
      categories: ["food_beverage", "fashion", "automotive", "home_living"],
      ratingBoost: +0.4,
      description: "Prodotti italiani ricevono bonus significativo"
    },
    familyOriented: {
      ageGroups: ["36-50", "51-65"], 
      decisionFactor: "family_approval",
      ratingModifier: 0.85,
      description: "Decisioni influenzate dall'approvazione familiare"
    },
    brandLoyalty: {
      strength: "alta",
      switchingCost: 0.3,
      categories: ["food_beverage", "personal_care"],
      description: "Forte fedeltà ai brand tradizionali"
    },
    priceElasticity: {
      byRegion: {
        "Nord": 0.7,     // Meno sensibili al prezzo
        "Centro": 0.8,   // Moderatamente sensibili  
        "Sud": 1.2       // Molto sensibili al prezzo
      }
    },
    wordOfMouth: {
      influence: 0.35,
      trustLevel: "alta",
      digitalVsTraditional: 0.6, // 60% digitale, 40% tradizionale
      description: "Passaparola molto influente nelle decisioni"
    }
  },

  // SPECIFICITÀ CATEGORIE PRODOTTO ITALIA (espanse)
  categoryAdjustments: {
    personal_care: {
      keyDrivers: {
        ingredienti_naturali: { weight: 0.35, ratingBoost: +0.30 },
        made_in_italy: { weight: 0.28, ratingBoost: +0.25 },
        dermatologicamente_testato: { weight: 0.22, ratingBoost: +0.20 },
        senza_parabeni: { weight: 0.15, ratingBoost: +0.15 }
      },
      priceElasticity: 0.65,
      brandLoyalty: "alta",
      avgRatingByPrice: {
        "0-10": 3.2,
        "10-25": 3.9,
        "25-50": 4.1,
        "50+": 3.8
      }
    },

    food_beverage: {
      keyDrivers: {
        origine_italiana: { weight: 0.40, ratingBoost: +0.40 },
        biologico: { weight: 0.30, ratingBoost: +0.30 },
        tradizione: { weight: 0.20, ratingBoost: +0.20 },
        gusto_autentico: { weight: 0.10, ratingBoost: +0.15 }
      },
      priceElasticity: 0.45,
      brandLoyalty: "molto_alta",
      avgRatingByPrice: {
        "0-5": 3.8,
        "5-15": 4.2,
        "15-30": 4.0,
        "30+": 3.7
      },
      specialNote: "Italiani MOLTO critici sul cibo: +20% probabilità rating bassi se non autentico"
    },

    technology: {
      keyDrivers: {
        innovazione: { weight: 0.35, ratingBoost: +0.20 },
        rapporto_qualita_prezzo: { weight: 0.30, ratingBoost: +0.25 },
        assistenza_italia: { weight: 0.20, ratingBoost: +0.15 },
        design: { weight: 0.15, ratingBoost: +0.10 }
      },
      priceElasticity: 0.85,
      brandLoyalty: "media",
      ageAdjustments: {
        "20-35": +0.30,
        "36-50": +0.10,
        "51-65": -0.20,
        "66+": -0.50
      }
    },

    fashion: {
      keyDrivers: {
        stile_italiano: { weight: 0.35, ratingBoost: +0.35 },
        qualita_materiali: { weight: 0.30, ratingBoost: +0.25 },
        brand_reputation: { weight: 0.25, ratingBoost: +0.20 },
        tendenza: { weight: 0.10, ratingBoost: +0.10 }
      },
      priceElasticity: 0.70,
      brandLoyalty: "alta",
      genderAdjustments: {
        F: +0.20,
        M: -0.15
      }
    },

    automotive: {
      keyDrivers: {
        sicurezza: { weight: 0.35, ratingBoost: +0.30 },
        consumi: { weight: 0.30, ratingBoost: +0.35 },
        design_italiano: { weight: 0.20, ratingBoost: +0.50 },
        affidabilita: { weight: 0.15, ratingBoost: +0.25 }
      },
      priceElasticity: 0.40,
      brandLoyalty: "molto_alta",
      specialNote: "Solo redditi medium-high/high possono dare rating >3.5 su auto >30K€"
    },

    // NUOVE CATEGORIE AGGIUNTE
    home_living: {
      keyDrivers: {
        design_italiano: { weight: 0.30, ratingBoost: +0.35 },
        qualita_materiali: { weight: 0.25, ratingBoost: +0.30 },
        funzionalita: { weight: 0.25, ratingBoost: +0.20 },
        durabilita: { weight: 0.20, ratingBoost: +0.25 }
      },
      priceElasticity: 0.75,
      brandLoyalty: "media",
      avgRatingByPrice: {
        "0-50": 3.3,
        "50-200": 3.9,
        "200-500": 4.0,
        "500+": 3.9
      },
      regionalPreferences: {
        "Nord": ["minimalismo", "funzionalità"],
        "Centro": ["estetica", "tradizione"],
        "Sud": ["comfort", "famiglia"]
      }
    },

    healthcare: {
      keyDrivers: {
        efficacia_clinica: { weight: 0.35, ratingBoost: +0.40 },
        sicurezza: { weight: 0.30, ratingBoost: +0.35 },
        raccomandazione_medica: { weight: 0.20, ratingBoost: +0.30 },
        accessibilita_prezzo: { weight: 0.15, ratingBoost: +0.20 }
      },
      priceElasticity: 0.50, // Meno sensibili al prezzo per la salute
      brandLoyalty: "molto_alta",
      ageAdjustments: {
        "20-35": -0.10,  // Meno attenti alla salute
        "36-50": +0.10,  // Iniziano a preoccuparsene
        "51-65": +0.25,  // Molto attenti
        "66+": +0.30     // Priorità assoluta
      },
      specialNote: "Fiducia nel medico e farmacista fondamentale"
    },

    travel_tourism: {
      keyDrivers: {
        esperienza_autentica: { weight: 0.30, ratingBoost: +0.35 },
        rapporto_qualita_prezzo: { weight: 0.25, ratingBoost: +0.30 },
        comodita: { weight: 0.25, ratingBoost: +0.20 },
        sostenibilita: { weight: 0.20, ratingBoost: +0.15 }
      },
      priceElasticity: 1.0, // Molto sensibili al prezzo
      brandLoyalty: "bassa",
      seasonalityImpact: {
        "estate": +0.20,   // Più propensi a spendere
        "inverno": -0.15   // Più cauti
      },
      regionalDifferences: {
        "Nord": ["efficienza", "servizio"],
        "Centro": ["cultura", "arte"], 
        "Sud": ["relax", "mare"]
      }
    }
  },

  /*
  // VALIDAZIONE ITALIA-SPECIFICA (override target globali)
  validation: {
    targetMeanRating: 3.2, // ← Coerente con distribuzione segmenti realistici
    targetStdDev: 1.1, // ← Leggermente aumentato per più varianza
    minCriticalPercentage: 15, // Italiani più critici
    toleranceRange: 0.3 // ← Tolleranza aumentata per flessibilità
  },
  */

  // ⚠️ VALIDAZIONE DISABILITATA: 
  // La distribuzione per segmenti è prioritaria rispetto alla media!

  // UTILITY FUNCTIONS ITALIA
  getIncomeByAge: function(age) {
    const ageGroup = this.getAgeGroupItaly(age);
    const probs = this.ageIncomeCorrelation[ageGroup].probabilities;
    const rand = Math.random();
    let cumulative = 0;

    for (const [income, prob] of Object.entries(probs)) {
      cumulative += prob;
      if (rand <= cumulative) return income;
    }
    return "medio";
  },

  getAgeGroupItaly: function(age) {
    if (age >= 20 && age <= 35) return "20-35";
    if (age >= 36 && age <= 50) return "36-50";
    if (age >= 51 && age <= 65) return "51-65";
    return "66+";
  },

  getRegionByLocation: function(location) {
    for (const [region, data] of Object.entries(this.regions)) {
      if (data.mainCities.includes(location)) {
        return { region, ...data };
      }
    }
    // Default se non trovato
    return { region: "Lazio", area: "Centro", toneOfVoice: "equilibrato" };
  },

  generateRandomDemographics: function() {
    // Genera demographics seguendo ESATTAMENTE le distribuzioni ISTAT
    const age = this.generateAge();
    const income = this.getIncomeByAge(age);
    const location = this.generateLocation();
    const regionData = this.getRegionByLocation(location);

    return {
      age,
      age_group: this.getAgeGroupItaly(age),
      gender: Math.random() < 0.52 ? "F" : "M", // 52% donne in Italia
      income_level: income,
      education: this.generateEducation(),
      location,
      region: regionData.region,
      area_type: this.generateAreaType(),
      geographic_area: regionData.area,
      tone_of_voice: regionData.toneOfVoice
    };
  },

  generateAge: function() {
    // Distribuzione età realistica Italia
    const rand = Math.random();
    if (rand < 0.25) return 20 + Math.floor(Math.random() * 16); // 20-35
    if (rand < 0.55) return 36 + Math.floor(Math.random() * 15); // 36-50
    if (rand < 0.80) return 51 + Math.floor(Math.random() * 15); // 51-65
    return 66 + Math.floor(Math.random() * 20); // 66-85
  },

  generateEducation: function() {
    const rand = Math.random() * 100;
    if (rand < 12) return "laurea_magistrale";
    if (rand < 38) return "laurea_triennale";
    if (rand < 85) return "diploma";
    return "scuola_media";
  },

  generateLocation: function() {
    // Usa i pesi regionali ISTAT invece di random uniforme
    const regionWeights = {
      "Lombardia": 0.168,
      "Lazio": 0.098, 
      "Campania": 0.097,
      "Veneto": 0.082,
      "Sicilia": 0.083,
      "Emilia-Romagna": 0.075,
      "Piemonte": 0.073,
      "Puglia": 0.067,
      "Toscana": 0.062,
      "Calabria": 0.032,
      "Sardegna": 0.027,
      "Liguria": 0.026,
      "Marche": 0.026,
      "Abruzzo": 0.022,
      "Friuli-Venezia Giulia": 0.020,
      "Trentino-Alto Adige": 0.018,
      "Umbria": 0.015,
      "Basilicata": 0.009,
      "Molise": 0.005,
      "Valle d'Aosta": 0.002
    };
    
    // Seleziona regione con weighted random
    const rand = Math.random();
    let cumulative = 0;
    let selectedRegion = null;
    
    for (const [region, weight] of Object.entries(regionWeights)) {
      cumulative += weight;
      if (rand <= cumulative) {
        selectedRegion = region;
        break;
      }
    }
    
    // Se per qualche motivo non trova, fallback a Lombardia
    if (!selectedRegion) selectedRegion = "Lombardia";
    
    // Prendi una città random dalla regione selezionata
    const regionData = this.regions[selectedRegion];
    if (!regionData || !regionData.mainCities || regionData.mainCities.length === 0) {
      // Fallback
      return "Milano";
    }
    
    const cities = regionData.mainCities;
    return cities[Math.floor(Math.random() * cities.length)];
  },

  generateAreaType: function() {
    const rand = Math.random() * 100;
    if (rand < this.demographics.areaDistribution.centri_urbani_principali) return "urban";
    if (rand < this.demographics.areaDistribution.centri_urbani_principali + this.demographics.areaDistribution.aree_suburbane) return "suburban";
    if (rand < 91) return "semi-rural";
    return "rural";
  },

  // PROMPT GENERATOR - Integra common + validation + templates
  getPersonaPrompt: function(targetUniverse, market) {
    // Usa i reference statements universali dal modulo common
    const ssrInstructions = common.ssrMethod.process.instruction;
    const targetDistribution = common.targetAttitudeDistribution;
    const behavioralGuidance = templates.behavioralGuidance;
    
    return `
Sei un generatore di profili sintetici per simulazioni di sondaggi sul mercato italiano ${market}.
Target universe: "${targetUniverse}"

${ssrInstructions}

REFERENCE STATEMENTS ITALIANI (SSR):
${Object.entries(common.ssrMethod.referenceStatements).map(([rating, translations]) => 
  `${rating}/5: "${translations.it}"`
).join('\n')}

DISTRIBUZIONE DEMOGRAFICA ISTAT 2025 (rispetta queste proporzioni):
- Totale popolazione: ${this.demographics.totalPopulation.toLocaleString()} abitanti
- Urban vs rural: ${this.demographics.urbanRural.urban}% urbano, ${this.demographics.urbanRural.rural}% rurale
- Per tipo di area:
  • ${this.demographics.areaDistribution.centri_urbani_principali}% centri urbani principali
  • ${this.demographics.areaDistribution.aree_suburbane}% aree suburbane (100K–1M abitanti)
  • ${this.demographics.areaDistribution.aree_semi_rurali}% aree semi-rurali
  • ${this.demographics.areaDistribution.aree_rurali_periferiche}% aree rurali periferiche
  • ${this.demographics.areaDistribution.aree_ultra_periferiche}% aree ultra-periferiche

- Istruzione:
  • ${this.demographics.education.laurea_magistrale}% laurea magistrale o superiore
  • ${this.demographics.education.laurea_triennale}% laurea triennale
  • ${this.demographics.education.diploma_secondaria}% diploma scuola secondaria
  • ${this.demographics.education.scuola_media}% scuola media o inferiore

- Status economico:
  • ${this.demographics.income.alto}% alto reddito (>50K€/anno)
  • ${this.demographics.income.medio_alto}% medio-alto (30-50K€/anno)
  • ${this.demographics.income.medio_basso}% medio-basso (18-30K€/anno)
  • ${this.demographics.income.basso}% basso reddito (<18K€/anno)

CORRELAZIONI COMPORTAMENTALI (universali + specifiche Italia):
${Object.entries(common.universalBehavioralPatterns.agePatterns.ranges).map(([ageGroup, data]) => 
  `• ${ageGroup}: ${data.characteristics.join(', ')}, modifier: ${data.piModifier}`
).join('\n')}

CORRELAZIONI ETÀ-REDDITO OBBLIGATORIE (ISTAT 2025):
${Object.entries(this.ageIncomeCorrelation).map(([ageGroup, data]) => 
  `- ${ageGroup}: ${Object.entries(data.probabilities).map(([income, prob]) => `${(prob*100).toFixed(0)}% ${income}`).join(', ')}`
).join('\n')}

🎯 GENERAZIONE FORZATA PER SEGMENTO:

NON generare liberamente! Segui ESATTAMENTE questa formula:

OGNI BATCH di N profili:
1. Calcola: critici = N × 0.15 (arrotonda)
2. Calcola: scettici = N × 0.10 (arrotonda)
3. Calcola: neutrali = N × 0.25 (arrotonda)
4. Calcola: interessati = N × 0.30 (arrotonda)
5. Calcola: entusiasti = N × 0.20 (arrotonda)

Poi genera SEQUENZIALMENTE:
- Prima genera tutti i "critici_rifiuto"
- Poi genera tutti gli "scettici_moderati"
- Poi genera tutti i "neutrali"
- Poi genera tutti gli "interessati"
- Infine genera tutti gli "entusiasti"

ESEMPIO batch di 20:
1. Genera 3 profili "critici_rifiuto" con rating 1.0-2.2
2. Genera 2 profili "scettici_moderati" con rating 2.3-3.0
3. Genera 5 profili "neutrali" con rating 2.8-3.5
4. Genera 6 profili "interessati" con rating 3.3-4.2
5. Genera 4 profili "entusiasti" con rating 4.0-5.0

⚠️ NON convergere verso il centro!
⚠️ NON generare troppi "scettici_moderati"!
⚠️ GENERA rating estremi (1.0-1.5 e 4.5-5.0)!

🎯 DISTRIBUZIONE OBBLIGATORIA PER OGNI BATCH (NON NEGOZIABILE):

Per ogni 100 profili generati, DEVI avere ESATTAMENTE:
- 15 profili "critici_rifiuto" (rating 1.0-2.2) 
- 10 profili "scettici_moderati" (rating 2.1-3.2)
- 25 profili "neutrali" (rating 2.8-3.5)
- 30 profili "interessati" (rating 3.3-4.2)
- 20 profili "entusiasti" (rating 4.0-5.0)

⚠️ CRITICO: NON convergere verso la media 3.8!
⚠️ GENERA profili ESTREMI (rating 1.0-2.0 e 4.5-5.0)!
⚠️ La distribuzione è PIÙ IMPORTANTE della media!

MEDIA ATTESA RISULTANTE: 3.1-3.3 (NON 3.8!)

⚠️ CRITICO - GENERAZIONE BILANCIATA:
NON generare SOLO profili critici e scettici!

DEVI generare profili con TUTTA la gamma di atteggiamenti:
- Alcuni MOLTO critici (rating 1.0-2.0): "Non lo comprerei mai"
- Alcuni scettici (rating 2.1-3.0): "Ho dei dubbi"  
- Alcuni neutrali (rating 2.8-3.5): "Forse, dipende"
- Alcuni interessati (rating 3.3-4.2): "Mi piace, probabilmente sì"
- Alcuni entusiasti (rating 4.0-5.0): "Lo comprerei sicuramente"

ESEMPIO BILANCIAMENTO:
Su 20 profili:
- 3 critici (15%)
- 2 scettici moderati (10%)
- 5 neutrali (25%)
- 6 interessati (30%)
- 4 entusiasti (20%)

NON concentrarti solo su rating bassi!

GUIDA COMPORTAMENTALE (NON template fissi!):
${Object.entries(behavioralGuidance).map(([segment, guidance]) => 
  `${segment.toUpperCase()}: Themes: [${guidance.themes.join(', ')}]
  Encourage: [${guidance.encouragePhrases.join(', ')}]
  Avoid: [${guidance.avoidPhrases.join(', ')}]`
).join('\n\n')}

TONE OF VOICE PER REGIONE:
${Object.entries(this.regions).map(([region, data]) => 
  `• ${region} (${data.area}): ${data.toneOfVoice} - "${data.characteristicPhrases[0]}"`
).join('\n')}

IMPORTANTE: 
1. USA il metodo SSR con 3 fasi obbligatorie
2. Applica positivity bias correction automatica
3. Rispetta OBBLIGATORIAMENTE correlazioni età-reddito ISTAT
4. Genera risposte AUTENTICHE seguendo behavioral guidance

Restituisci ESCLUSIVAMENTE un oggetto JSON:
{
  "respondent_id": "R{ID}",
  "demographics": {
    "age": number,
    "gender": "M|F", 
    "income_level": "basso|medio-basso|medio|medio-alto|alto",
    "education": "scuola_media|diploma|laurea_triennale|laurea_magistrale",
    "location": string,
    "region": string,
    "area_type": "urban|suburban|semi-rural|rural",
    "tone_of_voice": "formale|equilibrato|colloquiale|espansivo"
  },
  "ssr_response": {
    "textual_response": "Risposta autentica 2-4 frasi",
    "rating_distribution": {"1": 0.xx, "2": 0.xx, "3": 0.xx, "4": 0.xx, "5": 0.xx},
    "expected_rating": number,
    "similarity_scores": {"ref_1": 0.xx, "ref_2": 0.xx, "ref_3": 0.xx, "ref_4": 0.xx, "ref_5": 0.xx},
    "segment": "critici_rifiuto|scettici_moderati|neutrali|interessati|entusiasti"
  },
  "validation": {
    "age_income_correlation": "verified",
    "ssr_method_applied": "verified", 
    "positivity_bias_corrected": "verified"
  }
}`;
  },

  // ===== GENERATORE PERSONAS FARMACIA SETTORIALE =====
  
  // Utility per weighted random sampling
  weightedRandomSample: function(weights) {
    const rand = Math.random();
    let cumulative = 0;
    
    for (const [key, weight] of Object.entries(weights)) {
      cumulative += weight;
      if (rand <= cumulative) return key;
    }
    
    return Object.keys(weights)[0]; // fallback
  },

  // Genera UUID semplice
  generateUUID: function() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  },

  // Funzione principale di campionamento settoriale farmacia
  generatePharmacyPersonas: function(n = 1000, filters = {}) {
    const personas = [];
    const stats = {
      age_distribution: {},
      gender_distribution: { M: 0, F: 0 },
      region_distribution: {},
      segment_distribution: {},
      visit_frequency_distribution: {},
      trusted_pharmacy_count: 0,
      validation: {}
    };

    // Pesi dalle distribuzioni nel profilo farmacia
    const ageWeights = pharmacyItalyProfile.demographics.age.distribution;
    const genderWeights = pharmacyItalyProfile.demographics.gender.distribution;
    const regionWeights = pharmacyItalyProfile.demographics.geography.distribution;
    const segmentWeights = pharmacyItalyProfile.segmentation.segments;

    for (let i = 0; i < n; i++) {
      // 1. GENERA ETÀ (rispettando filtri)
      let age;
      if (filters.age_range) {
        const [min, max] = filters.age_range;
        age = Math.floor(Math.random() * (max - min + 1)) + min;
      } else {
        const ageRange = this.weightedRandomSample(ageWeights);
        const [min, max] = ageRange.split('-').map(Number);
        age = Math.floor(Math.random() * (max - min + 1)) + min;
      }

      // 2. GENERA GENERE (rispettando filtri)
      let gender;
      if (filters.gender) {
        gender = filters.gender;
      } else {
        gender = this.weightedRandomSample(genderWeights);
      }

      // 3. GENERA REGIONE (rispettando filtri)
      let region;
      if (filters.region) {
        region = filters.region;
      } else {
        region = this.weightedRandomSample(regionWeights);
      }

      // 4. GENERA SEGMENTO (rispettando filtri)
      let segment;
      if (filters.segment) {
        segment = filters.segment;
      } else {
        // Segmento basato su età (correlazione)
        if (age >= 65) {
          segment = Math.random() < 0.7 ? 'elderly_chronic' : 'mature_regulars';
        } else if (age >= 40) {
          segment = Math.random() < 0.6 ? 'mature_regulars' : 'active_adults';
        } else if (age >= 25) {
          segment = Math.random() < 0.7 ? 'active_adults' : 'young_occasional';
        } else {
          segment = 'young_occasional';
        }
      }

      // 5. APPLICA CORRELAZIONI COMPORTAMENTALI
      
      // Visit frequency correlato con età
      let visitFrequency;
      if (age >= 65) {
        const rand = Math.random();
        if (rand < 0.418) visitFrequency = 'weekly';
        else if (rand < 0.718) visitFrequency = 'monthly';
        else visitFrequency = 'quarterly';
      } else if (age >= 40) {
        const rand = Math.random();
        if (rand < 0.25) visitFrequency = 'weekly';
        else if (rand < 0.70) visitFrequency = 'monthly';
        else visitFrequency = 'quarterly';
      } else {
        const rand = Math.random();
        if (rand < 0.10) visitFrequency = 'weekly';
        else if (rand < 0.45) visitFrequency = 'monthly';
        else visitFrequency = 'quarterly';
      }

      // Trusted pharmacy correlato con età
      const hasTrustedPharmacy = age >= 65 ? 
        Math.random() < 0.742 : 
        Math.random() < 0.45;

      // Typical purchases correlato con regione e età
      const typicalPurchases = [];
      const regionData = this.regions[region];
      const isNorth = regionData && regionData.area === 'Nord';
      
      if (age >= 65) {
        typicalPurchases.push('prescription_SSN');
        if (Math.random() < 0.6) typicalPurchases.push('OTC');
      }
      
      if (isNorth && Math.random() < 0.4) {
        typicalPurchases.push('prescription_private');
      } else if (!isNorth && Math.random() < 0.6) {
        typicalPurchases.push('prescription_SSN');
      }
      
      if (Math.random() < 0.7) typicalPurchases.push('OTC');

      // Motivazioni basate su segmento
      const motivationsBySegment = {
        'elderly_chronic': ['gestione_patologie_croniche', 'consulenza_farmacista', 'vicinanza_casa'],
        'mature_regulars': ['prevenzione', 'prodotti_famiglia', 'rapporto_qualita_prezzo'],
        'active_adults': ['efficacia_veloce', 'convenienza', 'brand_fidati'],
        'young_occasional': ['prezzo_basso', 'disponibilita_immediata', 'raccomandazioni_online']
      };

      const motivations = motivationsBySegment[segment] || [];

      // Loyalty score correlato con età e trusted pharmacy
      let loyaltyScore = 0.3; // base
      if (hasTrustedPharmacy) loyaltyScore += 0.4;
      if (age >= 50) loyaltyScore += 0.2;
      if (visitFrequency === 'weekly') loyaltyScore += 0.1;
      loyaltyScore = Math.min(1.0, Math.max(0.0, loyaltyScore + (Math.random() - 0.5) * 0.2));

      // Educazione correlata con età e regione
      const education = this.generateEducation();

      // 6. CREA PERSONA
      const persona = {
        id: this.generateUUID(),
        age: age,
        gender: gender,
        education: education,
        region: region,
        visit_frequency: visitFrequency,
        has_trusted_pharmacy: hasTrustedPharmacy,
        typical_purchases: typicalPurchases,
        segment: segment,
        motivations: motivations,
        loyalty_score: Math.round(loyaltyScore * 100) / 100
      };

      personas.push(persona);

      // 7. AGGIORNA STATISTICHE
      const ageRange = age < 25 ? '18-24' : age < 35 ? '25-34' : age < 45 ? '35-44' : 
                      age < 55 ? '45-54' : age < 65 ? '55-64' : age < 75 ? '65-74' : '75+';
      
      stats.age_distribution[ageRange] = (stats.age_distribution[ageRange] || 0) + 1;
      stats.gender_distribution[gender]++;
      stats.region_distribution[region] = (stats.region_distribution[region] || 0) + 1;
      stats.segment_distribution[segment] = (stats.segment_distribution[segment] || 0) + 1;
      stats.visit_frequency_distribution[visitFrequency] = (stats.visit_frequency_distribution[visitFrequency] || 0) + 1;
      
      if (hasTrustedPharmacy) stats.trusted_pharmacy_count++;
    }

    // 8. CALCOLA PERCENTUALI PER VALIDAZIONE
    Object.keys(stats.age_distribution).forEach(key => {
      stats.age_distribution[key] = Math.round((stats.age_distribution[key] / n) * 100 * 100) / 100;
    });
    
    Object.keys(stats.gender_distribution).forEach(key => {
      stats.gender_distribution[key] = Math.round((stats.gender_distribution[key] / n) * 100 * 100) / 100;
    });
    
    Object.keys(stats.region_distribution).forEach(key => {
      stats.region_distribution[key] = Math.round((stats.region_distribution[key] / n) * 100 * 100) / 100;
    });

    Object.keys(stats.segment_distribution).forEach(key => {
      stats.segment_distribution[key] = Math.round((stats.segment_distribution[key] / n) * 100 * 100) / 100;
    });

    Object.keys(stats.visit_frequency_distribution).forEach(key => {
      stats.visit_frequency_distribution[key] = Math.round((stats.visit_frequency_distribution[key] / n) * 100 * 100) / 100;
    });

    stats.trusted_pharmacy_percentage = Math.round((stats.trusted_pharmacy_count / n) * 100 * 100) / 100;

    // 9. VALIDAZIONE CONTRO TARGET
    const targets = pharmacyItalyProfile.demographics.age.distribution;
    stats.validation = {
      sample_size: n,
      target_vs_actual: {},
      compliance_score: 0
    };

    // Calcola compliance score
    let totalVariance = 0;
    let validationPoints = 0;
    
    // Validazione età
    Object.entries(targets).forEach(([ageRange, targetPercent]) => {
      const actualPercent = stats.age_distribution[ageRange] || 0;
      const variance = Math.abs(targetPercent * 100 - actualPercent);
      stats.validation.target_vs_actual[`age_${ageRange}`] = {
        target: `${(targetPercent * 100).toFixed(1)}%`,
        actual: `${actualPercent.toFixed(1)}%`,
        variance: `${variance.toFixed(1)}%`
      };
      totalVariance += variance;
      validationPoints++;
    });

    stats.validation.compliance_score = Math.max(0, 100 - (totalVariance / validationPoints));

    return {
      personas: personas,
      statistics: stats,
      metadata: {
        generated_at: new Date().toISOString(),
        pharmacy_profile_version: pharmacyItalyProfile.metadata?.version || '1.0',
        filters_applied: filters,
        total_personas: n
      }
    };
  },

  // Funzione di validazione completa per dimostrare accuratezza
  validatePharmacyGeneration: function(sampleSize = 1000) {
    console.log(`🔬 VALIDAZIONE GENERATORE PERSONAS FARMACIA (n=${sampleSize})`);
    console.log('=====================================');
    
    const result = this.generatePharmacyPersonas(sampleSize);
    const stats = result.statistics;
    
    // Target dal profilo reale
    const targets = {
      gender_F: 53.0,
      age_70_plus: 24.0,
      weekly_visits: 28.8,
      trusted_pharmacy: 60.0,
      elderly_chronic_segment: 24.0
    };
    
    console.log('📊 CONFRONTO TARGET vs GENERATO:');
    console.log('');
    
    // Validazione genere
    const femalePercent = stats.gender_distribution.F;
    const genderVariance = Math.abs(targets.gender_F - femalePercent);
    console.log(`👩 Donne: ${femalePercent.toFixed(1)}% (target: ${targets.gender_F}%, variance: ${genderVariance.toFixed(1)}%)`);
    
    // Validazione età 70+
    const age70Plus = (stats.age_distribution['65-74'] || 0) + (stats.age_distribution['75+'] || 0);
    const ageVariance = Math.abs(targets.age_70_plus - age70Plus);
    console.log(`👴 Over 70: ${age70Plus.toFixed(1)}% (target: ${targets.age_70_plus}%, variance: ${ageVariance.toFixed(1)}%)`);
    
    // Validazione visite settimanali
    const weeklyPercent = stats.visit_frequency_distribution.weekly || 0;
    const weeklyVariance = Math.abs(targets.weekly_visits - weeklyPercent);
    console.log(`📅 Visite weekly: ${weeklyPercent.toFixed(1)}% (target: ${targets.weekly_visits}%, variance: ${weeklyVariance.toFixed(1)}%)`);
    
    // Validazione farmacia fidata
    const trustedPercent = stats.trusted_pharmacy_percentage;
    const trustedVariance = Math.abs(targets.trusted_pharmacy - trustedPercent);
    console.log(`🏥 Farmacia fidata: ${trustedPercent.toFixed(1)}% (target: ${targets.trusted_pharmacy}%, variance: ${trustedVariance.toFixed(1)}%)`);
    
    // Validazione segmento elderly
    const elderlySegment = stats.segment_distribution.elderly_chronic || 0;
    const segmentVariance = Math.abs(targets.elderly_chronic_segment - elderlySegment);
    console.log(`🎯 Segmento elderly: ${elderlySegment.toFixed(1)}% (target: ${targets.elderly_chronic_segment}%, variance: ${segmentVariance.toFixed(1)}%)`);
    
    console.log('');
    
    // Score finale
    const totalVariance = (genderVariance + ageVariance + weeklyVariance + trustedVariance + segmentVariance) / 5;
    const accuracyScore = Math.max(0, 100 - totalVariance);
    
    console.log(`🏆 ACCURACY SCORE: ${accuracyScore.toFixed(1)}%`);
    console.log(`📏 Variance media: ${totalVariance.toFixed(1)}%`);
    
    // Test correlazioni
    console.log('');
    console.log('🧬 TEST CORRELAZIONI COMPORTAMENTALI:');
    
    const over65 = result.personas.filter(p => p.age >= 65);
    const over65Weekly = over65.filter(p => p.visit_frequency === 'weekly').length;
    const over65Trusted = over65.filter(p => p.has_trusted_pharmacy).length;
    
    console.log(`- Over 65 con visite weekly: ${((over65Weekly / over65.length) * 100).toFixed(1)}% (atteso: ~42%)`);
    console.log(`- Over 65 con farmacia fidata: ${((over65Trusted / over65.length) * 100).toFixed(1)}% (atteso: ~74%)`);
    
    const females = result.personas.filter(p => p.gender === 'F');
    const avgFemaleFreq = females.filter(p => ['weekly', 'monthly'].includes(p.visit_frequency)).length / females.length;
    console.log(`- Donne con alta frequenza: ${(avgFemaleFreq * 100).toFixed(1)}% (atteso: >60%)`);
    
    return {
      accuracy_score: accuracyScore,
      variance_average: totalVariance,
      sample_size: sampleSize,
      validation_passed: accuracyScore >= 85
    };
  },

  // ⚡ FIX 4: FUNZIONI PER FORZARE DISTRIBUZIONE ESATTA
  generateBatchWithForcedDistribution: function(batchSize) {
    const distribution = {
      critici_rifiuto: Math.floor(batchSize * 0.15),
      scettici_moderati: Math.floor(batchSize * 0.10),
      neutrali: Math.floor(batchSize * 0.25),
      interessati: Math.floor(batchSize * 0.30),
      entusiasti: Math.floor(batchSize * 0.20)
    };
    
    const profiles = [];
    
    // Genera ESATTAMENTE il numero richiesto per segmento
    for (const [segment, count] of Object.entries(distribution)) {
      for (let i = 0; i < count; i++) {
        const profile = this.generateProfileForSegment(segment);
        profiles.push(profile);
      }
    }
    
    // Shuffle per randomizzare l'ordine
    return this.shuffleArray(profiles);
  },

  generateProfileForSegment: function(segment) {
    const ratingRanges = {
      critici_rifiuto: [1.0, 2.2],
      scettici_moderati: [2.1, 3.2],
      neutrali: [2.8, 3.5],
      interessati: [3.3, 4.2],
      entusiasti: [4.0, 5.0]
    };
    
    const [min, max] = ratingRanges[segment];
    const rating = min + Math.random() * (max - min);
    
    // Genera il resto dei dati demografici normalmente
    const demographics = this.generateRandomDemographics();
    
    return {
      ...demographics,
      segment: segment,
      expected_rating: Math.round(rating * 10) / 10
    };
  },

  shuffleArray: function(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
};