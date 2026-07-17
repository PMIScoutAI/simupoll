/**
 * UK - Prompt Configuration  
 * Demographic data based on ONS (Office for National Statistics) 2025
 * Behavioral correlations specific to the UK market
 */

module.exports = {
  country: 'UK',
  language: 'en',
  currency: 'GBP',
  
  demographics: {
    totalPopulation: 67500000,
    urbanRural: {
      urban: 84,
      rural: 16
    },
    areaDistribution: {
      major_cities: 35, // London, Manchester, Birmingham, Glasgow
      suburban_towns: 49, // 50K-500K inhabitants
      rural_areas: 16
    },
    education: {
      degree_plus: 42, // University degree or higher
      a_levels: 28, // A-levels or equivalent
      gcse: 25, // GCSE or equivalent  
      no_qualifications: 5
    },
    income: {
      high: 15, // £50K+ professionals, managers
      medium_high: 35, // £30K-£50K skilled workers
      medium_low: 35, // £20K-£30K service workers
      low: 15 // <£20K part-time, unemployed
    }
  },

  behavioralCorrelations: {
    ageIntentPattern: {
      "18-35": { digitalNative: true, avgRating: 3.8, characteristics: ["tech-savvy", "value-conscious"] },
      "36-50": { peakEarning: true, avgRating: 4.1, characteristics: ["brand-loyal", "quality-focused"] },
      "51-65": { cautious: true, avgRating: 3.7, characteristics: ["traditional", "research-heavy"] },
      "66+": { conservative: true, avgRating: 3.3, characteristics: ["price-sensitive", "familiar-brands"] }
    },
    incomeIntentPattern: {
      "low": { ratingRange: "1-3", focus: "value-for-money" },
      "medium_low|medium_high": { ratingRange: "2-4", focus: "balanced-approach" },
      "high": { ratingRange: "3-5", focus: "premium-quality" }
    },
    geoToneMapping: {
      "London": ["professional", "cosmopolitan", "direct"],
      "North": ["straightforward", "practical", "honest"],
      "South": ["polite", "measured", "diplomatic"],
      "Scotland": ["forthright", "community-focused", "skeptical"]
    }
  },

  attitudeDistribution: {
    critici_rifiuto: 12,
    scettici_moderati: 18,
    neutrali: 30,
    interessati: 28,
    entusiasti: 12
  },

  responseStyleExamples: {
    critico: ["Not worth the money", "I'll stick with what I know", "Overpriced rubbish"],
    scettico: ["Depends on the price really", "Need to see reviews first", "Might be alright"],
    neutrale: ["Could be interesting", "I'd consider it", "Seems okay"],
    interessato: ["Looks promising", "I quite like it", "Worth trying"],
    entusiasta: ["Absolutely brilliant!", "Just what I was looking for", "Love it already!"]
  },

  regions: {
    "London": { area: "South", economicStatus: "high", mainCities: ["London", "Westminster", "Camden"] },
    "Manchester": { area: "North", economicStatus: "medium-high", mainCities: ["Manchester", "Salford", "Stockport"] },
    "Birmingham": { area: "Midlands", economicStatus: "medium", mainCities: ["Birmingham", "Coventry", "Wolverhampton"] },
    "Glasgow": { area: "Scotland", economicStatus: "medium", mainCities: ["Glasgow", "Edinburgh", "Stirling"] }
  },

  getPersonaPrompt: function(targetUniverse, market) {
    return `
Generate a realistic UK consumer profile for market research simulation.
Target universe: "${targetUniverse}" in ${market} market.

UK DEMOGRAPHIC DISTRIBUTION (ONS 2025):
- Total population: ${this.demographics.totalPopulation.toLocaleString()}
- Urban: ${this.demographics.urbanRural.urban}%, Rural: ${this.demographics.urbanRural.rural}%
- Education: ${this.demographics.education.degree_plus}% degree+, ${this.demographics.education.a_levels}% A-levels
- Income: ${this.demographics.income.high}% high earners (£50K+), ${this.demographics.income.low}% low income (<£20K)

BEHAVIORAL CORRELATIONS:
- Age vs Purchase Intent: Peak earning 36-50 (£4.1 avg), Digital natives 18-35
- Regional differences: London cosmopolitan, North practical, Scotland skeptical
- Attitude distribution: ${this.attitudeDistribution.critici_rifiuto}% critics, ${this.attitudeDistribution.entusiasti}% enthusiasts

Return ONLY this JSON structure:
{
  "respondent_id": "R{ID}",
  "demographics": {
    "age": number,
    "gender": "M|F", 
    "profession": string,
    "income_level": "low|medium_low|medium_high|high",
    "education": "gcse|a_levels|degree|postgrad",
    "location": string,
    "area_type": "urban|suburban|rural",
    "region": string
  },
  "psychographics": {
    "purchase_propensity_segment": "critic|skeptic|neutral|interested|enthusiast",
    "expected_rating_range": "1-2|2-3|3|3-4|4-5",
    "price_sensitivity": "high|medium|low",
    "brand_loyalty": "high|medium|low",
    "innovation_attitude": "early_adopter|mainstream|laggard",
    "response_style_example": "Typical phrase this person would use"
  },
  "behavioral_traits": {
    "purchase_drivers": ["price","quality","brand","innovation","convenience"],
    "information_sources": ["online","friends","shops","advertising"],
    "decision_style": "impulsive|analytical|social|traditional"
  }
}`;
  }
};