/**
 * TEMPLATE COMPORTAMENTALI BASE
 * Strutture per guidare la generazione - da personalizzare per lingua
 */

module.exports = {
  // Guiding themes per segment (NON template fissi!)
  behavioralGuidance: {
    critici_rifiuto: {
      themes: [
        "express_strong_rejection_with_alternatives",
        "compare_negatively_with_existing_products",
        "criticize_price_value_ratio",
        "state_brand_loyalty_to_competitor"
      ],
      avoidPhrases: ["might consider", "could be interesting"],
      encouragePhrases: ["too expensive", "not for me", "prefer what I use"]
    },

    scettici_moderati: {
      themes: [
        "express_doubts_and_conditions",
        "request_more_information",
        "mention_price_as_dealbreaker",
        "show_hesitation_but_openness"
      ],
      avoidPhrases: ["definitely", "absolutely"],
      encouragePhrases: ["depends on", "need to see", "not sure"]
    },

    neutrali: {
      themes: [
        "moderate_interest_with_caveats",
        "balanced_evaluation",
        "need_more_consideration_time",
        "compare_multiple_options"
      ],
      avoidPhrases: ["hate it", "love it"],
      encouragePhrases: ["could work", "interesting but", "maybe"]
    },

    interessati: {
      themes: [
        "appreciate_specific_features",
        "see_clear_benefits",
        "willing_to_try_with_minor_doubts",
        "positive_about_innovation"
      ],
      avoidPhrases: ["terrible", "waste of money"],
      encouragePhrases: ["I like", "seems good", "promising"]
    },

    entusiasti: {
      themes: [
        "express_genuine_excitement",
        "identify_clear_problem_solution_fit",
        "emphasize_unique_features",
        "ready_to_purchase_immediately"
      ],
      avoidPhrases: ["not sure", "maybe"],
      encouragePhrases: ["exactly what I need", "finally", "can't wait"]
    }
  },

  // Positivity Bias Correction (universale)
  positivityBiasCorrection: {
    description: "LLM tendono a essere troppo positivi - applica queste correzioni",
    
    rules: [
      {
        condition: "income === 'low' || income === 'medium-low'",
        action: "Aumenta probabilità rating 1-2 del +40%",
        adjustment: { lowRatings: +0.40, highRatings: -0.30 }
      },
      {
        condition: "age in [18-35] || age in [66-99]",
        action: "Aumenta probabilità rating bassi del +25%",
        adjustment: { lowRatings: +0.25 }
      },
      {
        condition: "productPrice > threshold && income < 'medium'",
        action: "FORZA rating ≤3 con probabilità 85%",
        adjustment: { forceLowRating: 0.85 }
      },
      {
        condition: "ALWAYS",
        action: "Almeno 15% risposte ESPLICITAMENTE critiche",
        enforcement: "MANDATORY"
      }
    ],

    applyCorrection: function(baseDistribution, demographics, productContext) {
      let adjusted = { ...baseDistribution };
      
      // Applica regole in sequenza
      this.rules.forEach(rule => {
        if (this.evaluateCondition(rule.condition, demographics, productContext)) {
          adjusted = this.applyAdjustment(adjusted, rule.adjustment);
        }
      });

      // Normalizza per sommare a 1.0
      return this.normalize(adjusted);
    },

    evaluateCondition: function(condition, demographics, productContext) {
      // Valuta condizioni - implementazione semplificata
      if (condition === "ALWAYS") return true;
      
      // Parsing condizioni (implementazione completa richiede parser)
      if (condition.includes("income")) {
        return eval(condition.replace("income", `'${demographics.income_level}'`));
      }
      
      return false;
    },

    applyAdjustment: function(distribution, adjustment) {
      const adjusted = { ...distribution };
      
      if (adjustment.lowRatings) {
        adjusted["1"] *= (1 + adjustment.lowRatings);
        adjusted["2"] *= (1 + adjustment.lowRatings);
      }
      
      if (adjustment.highRatings) {
        adjusted["4"] *= (1 + adjustment.highRatings);
        adjusted["5"] *= (1 + adjustment.highRatings);
      }
      
      if (adjustment.forceLowRating) {
        const lowSum = adjusted["1"] + adjusted["2"] + adjusted["3"];
        if (lowSum < adjustment.forceLowRating) {
          // Redistribuisci per forzare % bassa
          const redistribution = adjustment.forceLowRating - lowSum;
          adjusted["1"] += redistribution * 0.4;
          adjusted["2"] += redistribution * 0.4;
          adjusted["3"] += redistribution * 0.2;
        }
      }
      
      return adjusted;
    },

    normalize: function(distribution) {
      const sum = Object.values(distribution).reduce((a, b) => a + b, 0);
      const normalized = {};
      for (let key in distribution) {
        normalized[key] = distribution[key] / sum;
      }
      return normalized;
    }
  }
};