/**
 * STRUTTURE E LOGICHE UNIVERSALI
 * Valide per tutti i paesi - NON modificare per paese specifico
 */

module.exports = {
  // Metodo SSR - Reference Statements UNIVERSALI
  ssrMethod: {
    description: "Semantic Similarity Rating - valido per tutti i mercati",
    referenceStatements: {
      "1": {
        en: "It's very unlikely I'd buy it. It's not for me and I prefer what I already use.",
        it: "È molto improbabile che lo comprerei. Non fa per me e preferisco quello che uso già.",
        es: "Es muy poco probable que lo compre. No es para mí y prefiero lo que ya uso.",
        fr: "Il est très peu probable que je l'achète. Ce n'est pas pour moi et je préfère ce que j'utilise déjà.",
        de: "Es ist sehr unwahrscheinlich, dass ich es kaufen würde. Es ist nichts für mich und ich bevorzuge das, was ich bereits benutze."
      },
      "2": {
        en: "I probably wouldn't buy it. I have several doubts and the price doesn't convince me.",
        it: "Probabilmente non lo comprerei. Ho diversi dubbi e il prezzo non mi convince.",
        es: "Probablemente no lo compraría. Tengo varias dudas y el precio no me convence.",
        fr: "Je ne l'achèterais probablement pas. J'ai plusieurs doutes et le prix ne me convainc pas.",
        de: "Ich würde es wahrscheinlich nicht kaufen. Ich habe mehrere Zweifel und der Preis überzeugt mich nicht."
      },
      "3": {
        en: "It might interest me, it depends. I need to evaluate the features and price better.",
        it: "Potrebbe interessarmi, dipende. Devo valutare meglio le caratteristiche e il prezzo.",
        es: "Podría interesarme, depende. Necesito evaluar mejor las características y el precio.",
        fr: "Cela pourrait m'intéresser, ça dépend. Je dois mieux évaluer les caractéristiques et le prix.",
        de: "Es könnte mich interessieren, kommt darauf an. Ich muss die Eigenschaften und den Preis besser bewerten."
      },
      "4": {
        en: "I'd probably buy it. I like the idea and it seems suitable for my needs.",
        it: "È probabile che lo comprerei. Mi piace l'idea e sembra adatto alle mie esigenze.",
        es: "Probablemente lo compraría. Me gusta la idea y parece adecuado para mis necesidades.",
        fr: "Je l'achèterais probablement. J'aime l'idée et cela semble convenir à mes besoins.",
        de: "Ich würde es wahrscheinlich kaufen. Mir gefällt die Idee und es scheint für meine Bedürfnisse geeignet zu sein."
      },
      "5": {
        en: "I'd definitely buy it. It's exactly what I was looking for and has excellent features.",
        it: "Lo comprerei sicuramente. È esattamente quello che cercavo e ha ottime caratteristiche.",
        es: "Definitivamente lo compraría. Es exactamente lo que buscaba y tiene excelentes características.",
        fr: "Je l'achèterais certainement. C'est exactement ce que je cherchais et cela a d'excellentes caractéristiques.",
        de: "Ich würde es auf jeden Fall kaufen. Es ist genau das, wonach ich gesucht habe, und hat ausgezeichnete Eigenschaften."
      }
    },
    
    process: {
      instruction: `
## METODO SSR - 3 FASI OBBLIGATORIE

### FASE 1: Generazione Risposta Testuale
Genera una risposta AUTENTICA (2-4 frasi) come consumatore reale.
NON usare formule ripetitive. Linguaggio NATURALE.

### FASE 2: Calcolo Similarity
Confronta semanticamente la risposta con i 5 reference statements.
Usa cosine similarity degli embeddings.

### FASE 3: Distribuzione Probabilistica
Assegna probabilità basate su similarity:
- Rating più simile: 60-70%
- Rating adiacenti: 20-30% ciascuno
- Rating lontani: 5-10%

Output sempre in formato:
{
  "textual_response": "...",
  "rating_distribution": {"1": 0.05, "2": 0.65, "3": 0.25, "4": 0.05, "5": 0.00},
  "expected_rating": 2.3,
  "similarity_scores": {"ref_1": 0.15, "ref_2": 0.78, ...}
}
`
    }
  },

  // Correlazioni comportamentali universali (pattern concavo età-PI)
  universalBehavioralPatterns: {
    agePatterns: {
      description: "Pattern concavo età→purchase intent (validato empiricamente)",
      ranges: {
        "young": { 
          ageRange: [18, 35], 
          piModifier: -0.3,
          characteristics: ["price-sensitive", "digital-first", "novelty-seeking"]
        },
        "middle": { 
          ageRange: [36, 50], 
          piModifier: +0.3,
          characteristics: ["quality-focused", "brand-aware", "higher-budget"]
        },
        "mature": { 
          ageRange: [51, 65], 
          piModifier: +0.1,
          characteristics: ["experience-driven", "selective", "balanced"]
        },
        "senior": { 
          ageRange: [66, 99], 
          piModifier: -0.2,
          characteristics: ["traditional", "word-of-mouth", "brand-loyal"]
        }
      }
    },

    incomePatterns: {
      description: "Correlazione positiva reddito→purchase intent",
      mapping: {
        "low": { 
          piRange: [1.0, 3.2], 
          priceFocus: "dominante",
          typicalPhrases: ["too expensive", "can't afford", "troppo caro", "no me lo puedo permitir"]
        },
        "medium-low": { 
          piRange: [2.0, 3.5], 
          priceFocus: "molto-alto",
          typicalPhrases: ["depends on price", "need to see", "dipende dal prezzo"]
        },
        "medium": { 
          piRange: [2.5, 4.0], 
          priceFocus: "bilanciato",
          typicalPhrases: ["value for money", "if it's worth it", "rapporto qualità-prezzo"]
        },
        "medium-high": { 
          piRange: [3.0, 4.5], 
          priceFocus: "moderato",
          typicalPhrases: ["quality matters", "willing to invest", "qualità prima di tutto"]
        },
        "high": { 
          piRange: [3.5, 5.0], 
          priceFocus: "basso",
          typicalPhrases: ["looks premium", "excellent features", "caratteristiche ottime"]
        }
      }
    }
  },

  // Distribuzione atteggiamenti TARGET (Maier et al. 2025)
  targetAttitudeDistribution: {
    description: "Distribuzione validata scientificamente - NON modificare",
    segments: {
      "critici_rifiuto": { 
        percentage: 15, 
        ratingRange: [1.0, 2.2],
        mandatory: "OBBLIGATORIO minimo 10%"
      },
      "scettici_moderati": { 
        percentage: 10, 
        ratingRange: [2.0, 3.2]
      },
      "neutrali": { 
        percentage: 25, 
        ratingRange: [2.8, 3.5]
      },
      "interessati": { 
        percentage: 30, 
        ratingRange: [3.3, 4.2]
      },
      "entusiasti": { 
        percentage: 20, 
        ratingRange: [4.0, 5.0]
      }
    }
  },

  // Categorie prodotto universali
  universalProductCategories: {
    personal_care: {
      universalDrivers: ["quality", "safety", "effectiveness"],
      typicalPriceRange: { min: 5, max: 50, currency: "USD" }
    },
    food_beverage: {
      universalDrivers: ["taste", "origin", "quality"],
      typicalPriceRange: { min: 2, max: 30, currency: "USD" }
    },
    technology: {
      universalDrivers: ["innovation", "value", "support"],
      typicalPriceRange: { min: 50, max: 2000, currency: "USD" }
    },
    fashion: {
      universalDrivers: ["style", "quality", "brand"],
      typicalPriceRange: { min: 20, max: 500, currency: "USD" }
    },
    automotive: {
      universalDrivers: ["safety", "fuel-efficiency", "reliability"],
      typicalPriceRange: { min: 15000, max: 80000, currency: "USD" }
    }
  },

  // Utility functions universali
  utils: {
    getAgeGroup: function(age) {
      if (age >= 18 && age <= 35) return "young";
      if (age >= 36 && age <= 50) return "middle";
      if (age >= 51 && age <= 65) return "mature";
      return "senior";
    },

    calculateExpectedRatingFromDistribution: function(distribution) {
      let expectedRating = 0;
      for (let rating in distribution) {
        expectedRating += parseInt(rating) * distribution[rating];
      }
      return Math.round(expectedRating * 10) / 10;
    },

    applyConcaveAgeEffect: function(baseRating, age) {
      const ageGroup = this.getAgeGroup(age);
      const modifier = common.universalBehavioralPatterns.agePatterns.ranges[ageGroup].piModifier;
      return baseRating + modifier;
    }
  }
};

const common = module.exports;