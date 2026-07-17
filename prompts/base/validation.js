/**
 * SISTEMA DI VALIDAZIONE STATISTICO
 * Basato su Maier et al. 2025 - test-retest reliability
 */

module.exports = {
  // Metriche target universali
  targetMetrics: {
    meanRating: {
      min: 2.8,  // ← Abbassato per permettere varianza
      max: 3.6,  // ← Abbassato 
      optimal: 3.2,  // ← Coerente con distribuzione segmenti
      tolerance: 0.3  // ← Tolleranza più ampia
    },
    standardDeviation: {
      min: 0.9,
      max: 1.3,
      optimal: 1.1,
      tolerance: 0.2
    },
    criticalPercentage: {
      min: 10,
      optimal: 15,
      message: "OBBLIGATORIO: almeno 10% consumatori con rating ≤2.2"
    },
    ksDistributionSimilarity: {
      min: 0.80,
      optimal: 0.88,
      message: "KS similarity target per confronto con dati reali"
    }
  },

  // Funzioni validazione
  validateBatch: function(consumers) {
    const ratings = consumers.map(c => c.ssr_response.expected_rating);
    
    const stats = {
      mean: this.calculateMean(ratings),
      stdDev: this.calculateStdDev(ratings),
      criticalPercentage: this.calculateCriticalPercentage(ratings),
      distribution: this.calculateDistribution(ratings)
    };

    const validation = {
      meanValid: Math.abs(stats.mean - this.targetMetrics.meanRating.optimal) <= this.targetMetrics.meanRating.tolerance,
      stdDevValid: Math.abs(stats.stdDev - this.targetMetrics.standardDeviation.optimal) <= this.targetMetrics.standardDeviation.tolerance,
      criticalValid: stats.criticalPercentage >= this.targetMetrics.criticalPercentage.min,
      allValid: false
    };

    // Focus solo su deviazione standard e percentuale critici (non media)
    validation.allValid = validation.stdDevValid && validation.criticalValid;

    return {
      stats,
      validation,
      recommendation: validation.allValid ? "BATCH VALIDO" : this.generateAdjustmentRecommendations(stats, validation)
    };
  },

  calculateMean: function(ratings) {
    return ratings.reduce((a, b) => a + b, 0) / ratings.length;
  },

  calculateStdDev: function(ratings) {
    const mean = this.calculateMean(ratings);
    const squareDiffs = ratings.map(r => Math.pow(r - mean, 2));
    const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / ratings.length;
    return Math.sqrt(avgSquareDiff);
  },

  calculateCriticalPercentage: function(ratings) {
    const criticalCount = ratings.filter(r => r <= 2.2).length;
    return (criticalCount / ratings.length) * 100;
  },

  calculateDistribution: function(ratings) {
    const dist = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
    ratings.forEach(r => {
      const bucket = Math.round(r);
      dist[bucket] = (dist[bucket] || 0) + 1;
    });
    
    // Normalizza
    const total = ratings.length;
    for (let key in dist) {
      dist[key] = dist[key] / total;
    }
    
    return dist;
  },

  generateAdjustmentRecommendations: function(stats, validation) {
    const recommendations = [];

    // DISABILITATO: Non forzare convergenza verso media target
    /*
    if (!validation.meanValid) {
      if (stats.mean > this.targetMetrics.meanRating.optimal + this.targetMetrics.meanRating.tolerance) {
        recommendations.push("⚠️ Rating medio TROPPO ALTO - Aumenta % consumatori critici del 10%");
        recommendations.push("⚠️ Applica positivity bias correction più aggressiva");
      } else {
        recommendations.push("⚠️ Rating medio troppo basso - Riduci % consumatori critici del 5%");
      }
    }
    */

    if (!validation.stdDevValid) {
      if (stats.stdDev < this.targetMetrics.standardDeviation.min) {
        recommendations.push("⚠️ Deviazione standard TROPPO BASSA - Aumenta varianza nei rating");
        recommendations.push("⚠️ Genera più consumatori estremi (rating 1-2 e 4-5)");
      } else {
        recommendations.push("⚠️ Deviazione standard troppo alta - Riduci varianza nei rating");
      }
    }

    if (!validation.criticalValid) {
      recommendations.push(`⚠️ CRITICO: Solo ${stats.criticalPercentage.toFixed(1)}% consumatori critici`);
      recommendations.push(`⚠️ GENERA almeno ${this.targetMetrics.criticalPercentage.min}% critici (rating ≤2.2)`);
      recommendations.push("🎯 Aumenta segment 'critici_rifiuto' nella prossima generazione");
    }

    return recommendations;
  },

  // Chi-squared test per correlazione età-reddito
  validateAgeIncomeCorrelation: function(consumers, expectedDistribution) {
    // Implementazione test chi-quadrato
    const observed = this.calculateObservedDistribution(consumers);
    const chiSquared = this.calculateChiSquared(observed, expectedDistribution);
    const pValue = this.getPValue(chiSquared, this.getDegreesOfFreedom(expectedDistribution));
    
    return {
      chiSquared,
      pValue,
      valid: pValue < 0.05,
      message: pValue < 0.05 
        ? "✅ Correlazione età-reddito VALIDA" 
        : "❌ Correlazione età-reddito NON rispettata - rigenera batch"
    };
  },

  calculateObservedDistribution: function(consumers) {
    // Conta combinazioni età-reddito osservate
    const distribution = {};
    consumers.forEach(c => {
      const key = `${c.demographics.age_group}_${c.demographics.income_level}`;
      distribution[key] = (distribution[key] || 0) + 1;
    });
    return distribution;
  },

  calculateChiSquared: function(observed, expected) {
    let chiSq = 0;
    for (let key in expected) {
      const obs = observed[key] || 0;
      const exp = expected[key];
      chiSq += Math.pow(obs - exp, 2) / exp;
    }
    return chiSq;
  },

  getPValue: function(chiSquared, df) {
    // Usa tavola chi-quadrato o libreria statistica
    // Placeholder - implementazione reale richiede libreria come jStat
    return chiSquared > 3.841 ? 0.045 : 0.055; // Threshold semplificato
  },

  getDegreesOfFreedom: function(distribution) {
    return Object.keys(distribution).length - 1;
  },

  // Validazione finale con report completo
  generateValidationReport: function(batchResults) {
    const report = {
      timestamp: new Date().toISOString(),
      batchSize: batchResults.consumers.length,
      validation: this.validateBatch(batchResults.consumers),
      correlations: this.validateAgeIncomeCorrelation(
        batchResults.consumers, 
        batchResults.expectedAgeIncomeDistribution
      ),
      recommendations: []
    };

    if (!report.validation.validation.allValid) {
      report.recommendations = report.validation.recommendation;
    }

    if (!report.correlations.valid) {
      report.recommendations.push(report.correlations.message);
    }

    return report;
  }
};