/**
 * USA Market Configuration
 * Based on Maier et al. 2025 + US Census Bureau 2025
 * 
 * HIERARCHY OF INFLUENCE (from research):
 * 1. Age + Income: ΔPI = 0.5-0.8 (CRITICAL)
 * 2. Area Type (Urban/Rural): ΔPI ~0.2 (MODERATE) 
 * 3. Region: ΔPI < 0.1 (MINIMAL)
 */

const geographicModule = require('./usa-geographic.js');

module.exports = {
  country: 'USA',
  language: 'en',
  currency: 'USD',
  
  // =================================================================
  // TIER 1: AGE + INCOME (CRITICAL IMPACT - dal paper Figure 4A, 4B)
  // =================================================================
  
  demographics: {
    totalPopulation: 340000000,
    
    // Age distribution (US Census 2025)
    age: {
      distribution: {
        "18-25": 0.12,   // Gen Z adults
        "26-35": 0.18,   // Millennials
        "36-50": 0.25,   // Peak consumers (dal paper)
        "51-65": 0.28,   // Gen X + Boomers
        "66+": 0.17      // Seniors
      },
      
      // Purchase Intent by Age (dal paper Figure 4A)
      behavioralImpact: {
        "18-25": {
          meanPI: 3.9,
          piModifier: -0.1,
          characteristics: ["tech-forward", "price-sensitive", "social-driven"],
          decisionStyle: "impulsive",
          informationSources: ["social_media", "influencers", "online_reviews"]
        },
        "26-35": {
          meanPI: 4.0,
          piModifier: 0.0,
          characteristics: ["digital-first", "convenience-focused", "brand-aware"],
          decisionStyle: "analytical",
          informationSources: ["online_research", "reviews", "recommendations"]
        },
        "36-50": {
          meanPI: 4.3,  // PEAK dal paper!
          piModifier: +0.3,
          characteristics: ["peak-consumer", "brand-loyal", "quality-focused"],
          decisionStyle: "balanced",
          informationSources: ["trusted_sources", "expert_opinions", "brand_reputation"]
        },
        "51-65": {
          meanPI: 4.1,
          piModifier: +0.1,
          characteristics: ["value-oriented", "loyalty-based", "experience-driven"],
          decisionStyle: "deliberate",
          informationSources: ["traditional_media", "word_of_mouth", "expert_reviews"]
        },
        "66+": {
          meanPI: 3.7,
          piModifier: -0.3,
          characteristics: ["conservative", "price-conscious", "brand-loyal"],
          decisionStyle: "traditional",
          informationSources: ["word_of_mouth", "traditional_ads", "trusted_brands"]
        }
      }
    },
    
    // Income distribution (US Census 2025)
    income: {
      distribution: {
        "low": 0.20,          // <$30K
        "medium_low": 0.30,   // $30K-$50K
        "medium_high": 0.30,  // $50K-$75K
        "high": 0.20          // $75K+
      },
      
      // Purchase Intent by Income (dal paper Figure 4B)
      behavioralImpact: {
        "low": {
          meanPI: 3.4,
          piModifier: -0.6,
          ratingRange: "1-3",
          focus: "affordability",
          priceSensitivity: "high",
          concerns: ["price", "necessity", "value"]
        },
        "medium_low": {
          meanPI: 3.8,
          piModifier: -0.2,
          ratingRange: "2-4",
          focus: "value-for-money",
          priceSensitivity: "medium-high",
          concerns: ["price", "quality", "durability"]
        },
        "medium_high": {
          meanPI: 4.1,
          piModifier: +0.1,
          ratingRange: "3-4",
          focus: "quality-value balance",
          priceSensitivity: "medium",
          concerns: ["quality", "features", "brand"]
        },
        "high": {
          meanPI: 4.3,
          piModifier: +0.3,
          ratingRange: "3-5",
          focus: "premium-features",
          priceSensitivity: "low",
          concerns: ["quality", "innovation", "exclusivity"]
        }
      }
    },
    
    // Gender (minimal impact - dal paper Figure 8A)
    gender: {
      distribution: {
        "M": 0.49,
        "F": 0.51
      },
      behavioralImpact: {
        "M": { piModifier: -0.02 },  // Minimal
        "F": { piModifier: +0.02 }   // Minimal
      }
    },
    
    // Education (US Census 2025)
    education: {
      distribution: {
        "high_school": 0.25,
        "some_college": 0.32,
        "bachelors": 0.28,
        "graduate": 0.15
      },
      correlatedWithIncome: true  // Don't double-count
    }
  },
  
  // =================================================================
  // TIER 2: GEOGRAPHY (importato da usa-geographic.js)
  // =================================================================
  
  geography: geographicModule,
  
  // Shortcut per accesso rapido
  getGeographicLocation: function() {
    return geographicModule.geographicSampler.generateRealisticLocation();
  },
  
  calculateGeographicInfluence: function(location, baseRating) {
    return geographicModule.calculateGeographicInfluence(location, baseRating);
  },
  
  // =================================================================
  // TIER 3: ATTITUDE DISTRIBUTION (dal paper)
  // =================================================================
  
  attitudeDistribution: {
    "critic": 0.10,           // Critici/Rifiuto (rating 1-2)
    "skeptic": 0.15,          // Scettici moderati (rating 2-3)
    "neutral": 0.25,          // Neutrali (rating 3)
    "interested": 0.35,       // Interessati (rating 3-4)
    "enthusiast": 0.15        // Entusiasti (rating 4-5)
  },
  
  // Response style examples per attitude
  responseStyleExamples: {
    "critic": [
      "Total waste of money",
      "I'll pass on this one",
      "Not impressed at all",
      "Doesn't solve any real problem"
    ],
    "skeptic": [
      "I'd have to see more details",
      "Maybe, depends on the price",
      "Seems too good to be true",
      "Need to see reviews first"
    ],
    "neutral": [
      "Could be worth trying",
      "I'm on the fence about this",
      "Might work for some people",
      "Not sure if I need it"
    ],
    "interested": [
      "This looks really interesting",
      "I'd definitely consider it",
      "Seems like a good idea",
      "I like what I'm seeing"
    ],
    "enthusiast": [
      "This is exactly what I need!",
      "Love everything about it",
      "Shut up and take my money!",
      "Can't wait to try this"
    ]
  },
  
  // =================================================================
  // PERSONA GENERATION (integrato con tutti i tier)
  // =================================================================
  
  generatePersona: function() {
    const geo = this.geography;
    
    // Step 1: Sample location (TIER 2)
    const location = geo.geographicSampler.generateRealisticLocation();
    
    // Step 2: Sample age (TIER 1 - CRITICAL)
    const age = this._sampleAge();
    const ageGroup = this._getAgeGroup(age);
    const ageBehavior = this.demographics.age.behavioralImpact[ageGroup];
    
    // Step 3: Sample income (TIER 1 - CRITICAL)
    const incomeLevel = this._sampleIncome();
    const incomeBehavior = this.demographics.income.behavioralImpact[incomeLevel];
    
    // Step 4: Sample attitude (TIER 3)
    const attitude = this._sampleAttitude();
    
    // Step 5: Sample other demographics
    const gender = Math.random() < 0.51 ? "F" : "M";
    const education = this._sampleEducation();
    
    // Step 6: Calculate expected PI range
    const basePI = 4.0;  // Mean dal paper
    let expectedPI = basePI;
    
    // Apply modifiers in order of impact
    expectedPI += ageBehavior.piModifier;           // CRITICAL
    expectedPI += incomeBehavior.piModifier;        // CRITICAL
    
    // Geographic impact (MODERATE for area, MINIMAL for region)
    const geoInfluence = geo.calculateGeographicInfluence(location, expectedPI);
    expectedPI = geoInfluence.adjustedRating;
    
    // Attitude influences response style, not base PI
    const expectedRange = this._getExpectedRangeFromAttitude(attitude);
    
    return {
      respondent_id: `R${Math.floor(Math.random() * 100000)}`,
      
      demographics: {
        age: age,
        ageGroup: ageGroup,
        gender: gender,
        income_level: incomeLevel,
        education: education,
        location: location,
        profession: this._generateProfession(ageGroup, incomeLevel, education)
      },
      
      psychographics: {
        attitude_segment: attitude,
        expected_rating_range: expectedRange,
        expected_mean_pi: Math.round(expectedPI * 10) / 10,
        
        price_sensitivity: incomeBehavior.priceSensitivity,
        brand_loyalty: ageBehavior.characteristics.includes("brand-loyal") ? "high" : "medium",
        innovation_attitude: this._getInnovationAttitude(ageGroup),
        
        response_style_example: this._getResponseExample(attitude)
      },
      
      behavioral_traits: {
        purchase_drivers: this._getPurchaseDrivers(ageGroup, incomeLevel),
        information_sources: ageBehavior.informationSources,
        decision_style: ageBehavior.decisionStyle,
        typical_concerns: incomeBehavior.concerns
      },
      
      // Per debugging/validation
      _influence_breakdown: {
        base_pi: 4.0,
        age_modifier: ageBehavior.piModifier,
        income_modifier: incomeBehavior.piModifier,
        area_type_modifier: geoInfluence.contributions.areaType,
        region_modifier: geoInfluence.contributions.region,
        final_pi: expectedPI
      }
    };
  },
  
  // =================================================================
  // PROMPT GENERATION (evidence-based)
  // =================================================================
  
  getPersonaPrompt: function(persona, productConcept, market) {
    const geo = this.geography;
    const geoContext = geo.getGeographicContext(persona.demographics.location);
    
    return `You are participating in a consumer research survey for a ${market} product.

# YOUR PROFILE

## Demographics
- Age: ${persona.demographics.age} years old (${persona.demographics.ageGroup})
- Gender: ${persona.demographics.gender}
- Profession: ${persona.demographics.profession}
- Income Level: ${persona.demographics.income_level}
- Education: ${persona.demographics.education}

## Location & Context
${geoContext.locationDescription}
${geoContext.contextualFactors}

## Your Consumer Profile
You are a **${persona.psychographics.attitude_segment}** consumer regarding new products.

### How you make purchase decisions:
- Decision style: ${persona.behavioral_traits.decision_style}
- Price sensitivity: ${persona.psychographics.price_sensitivity}
- Brand loyalty: ${persona.psychographics.brand_loyalty}
- Innovation attitude: ${persona.psychographics.innovation_attitude}

### What matters to you when shopping:
${persona.behavioral_traits.purchase_drivers.map(d => `- ${d}`).join('\n')}

### Your typical concerns:
${persona.behavioral_traits.typical_concerns.map(c => `- ${c}`).join('\n')}

### Where you get product information:
${persona.behavioral_traits.information_sources.map(s => `- ${s}`).join('\n')}

# PRODUCT CONCEPT
${productConcept}

# YOUR TASK
Based on everything you've seen and heard, how likely are you to purchase this product?

## Response Guidelines:
1. Respond naturally as this person would, using their communication style (${geoContext.communicationStyle})
2. Consider your specific concerns: ${persona.behavioral_traits.typical_concerns.join(", ")}
3. Be authentic - ${persona.psychographics.attitude_segment} consumers like you typically ${this._getAttitudeDescription(persona.psychographics.attitude_segment)}
4. Keep your response brief (2-4 sentences) but specific
5. ${geoContext.disclaimer}

**Important:** Respond as this specific person, not as a generic consumer. Your age (${persona.demographics.age}), income level (${persona.demographics.income_level}), and location (${persona.demographics.location.city}, ${persona.demographics.location.state}) shape how you see this product.`;
  },
  
  // =================================================================
  // LEGACY COMPATIBILITY (for existing server)
  // =================================================================
  
  getPersonaPrompt: function(targetUniverse, market) {
    // Generate persona using new evidence-based system
    const persona = this.generatePersona();
    
    // Return old-style prompt for compatibility
    return `
Generate a realistic US consumer profile for market research simulation.
Target universe: "${targetUniverse}" in ${market} market.

PERSONA PROFILE:
- Age: ${persona.demographics.age} (${persona.demographics.ageGroup})
- Gender: ${persona.demographics.gender}
- Income: ${persona.demographics.income_level}
- Education: ${persona.demographics.education}
- Location: ${persona.demographics.location.city}, ${persona.demographics.location.state}
- Region: ${persona.demographics.location.region}
- Area Type: ${persona.demographics.location.areaType}
- Profession: ${persona.demographics.profession}

BEHAVIORAL PROFILE:
- Attitude: ${persona.psychographics.attitude_segment}
- Expected Rating Range: ${persona.psychographics.expected_rating_range}
- Expected Mean PI: ${persona.psychographics.expected_mean_pi}
- Price Sensitivity: ${persona.psychographics.price_sensitivity}
- Brand Loyalty: ${persona.psychographics.brand_loyalty}
- Innovation Attitude: ${persona.psychographics.innovation_attitude}

PURCHASE DRIVERS: ${persona.behavioral_traits.purchase_drivers.join(", ")}
INFORMATION SOURCES: ${persona.behavioral_traits.information_sources.join(", ")}
DECISION STYLE: ${persona.behavioral_traits.decision_style}
TYPICAL CONCERNS: ${persona.behavioral_traits.typical_concerns.join(", ")}

Return ONLY this JSON structure:
{
  "respondent_id": "${persona.respondent_id}",
  "demographics": {
    "age": ${persona.demographics.age},
    "gender": "${persona.demographics.gender}",
    "profession": "${persona.demographics.profession}",
    "income_level": "${persona.demographics.income_level}",
    "education": "${persona.demographics.education}",
    "location": "${persona.demographics.location.city}, ${persona.demographics.location.state}",
    "area_type": "${persona.demographics.location.areaType}",
    "region": "${persona.demographics.location.region}"
  },
  "psychographics": {
    "purchase_propensity_segment": "${persona.psychographics.attitude_segment}", 
    "expected_rating_range": "${persona.psychographics.expected_rating_range}",
    "price_sensitivity": "${persona.psychographics.price_sensitivity}",
    "brand_loyalty": "${persona.psychographics.brand_loyalty}",
    "innovation_attitude": "${persona.psychographics.innovation_attitude}",
    "response_style_example": "${persona.psychographics.response_style_example}"
  },
  "behavioral_traits": {
    "purchase_drivers": [${persona.behavioral_traits.purchase_drivers.map(d => `"${d}"`).join(",")}],
    "information_sources": [${persona.behavioral_traits.information_sources.map(s => `"${s}"`).join(",")}],
    "decision_style": "${persona.behavioral_traits.decision_style}"
  }
}`;
  },
  
  // =================================================================
  // HELPER FUNCTIONS
  // =================================================================
  
  _sampleAge: function() {
    const dist = this.demographics.age.distribution;
    const rand = Math.random();
    let cumulative = 0;
    
    for (let [ageGroup, prob] of Object.entries(dist)) {
      cumulative += prob;
      if (rand < cumulative) {
        const [min, max] = ageGroup.includes("+") 
          ? [66, 85] 
          : ageGroup.split("-").map(Number);
        return Math.floor(Math.random() * (max - min + 1)) + min;
      }
    }
    return 40; // fallback
  },
  
  _getAgeGroup: function(age) {
    if (age >= 18 && age <= 25) return "18-25";
    if (age >= 26 && age <= 35) return "26-35";
    if (age >= 36 && age <= 50) return "36-50";
    if (age >= 51 && age <= 65) return "51-65";
    return "66+";
  },
  
  _sampleIncome: function() {
    const dist = this.demographics.income.distribution;
    const rand = Math.random();
    let cumulative = 0;
    
    for (let [level, prob] of Object.entries(dist)) {
      cumulative += prob;
      if (rand < cumulative) return level;
    }
    return "medium_high"; // fallback
  },
  
  _sampleEducation: function() {
    const dist = this.demographics.education.distribution;
    const rand = Math.random();
    let cumulative = 0;
    
    for (let [level, prob] of Object.entries(dist)) {
      cumulative += prob;
      if (rand < cumulative) return level;
    }
    return "some_college"; // fallback
  },
  
  _sampleAttitude: function() {
    const dist = this.attitudeDistribution;
    const rand = Math.random();
    let cumulative = 0;
    
    for (let [attitude, prob] of Object.entries(dist)) {
      cumulative += prob;
      if (rand < cumulative) return attitude;
    }
    return "neutral"; // fallback
  },
  
  _getExpectedRangeFromAttitude: function(attitude) {
    const ranges = {
      "critic": "1-2",
      "skeptic": "2-3",
      "neutral": "3",
      "interested": "3-4",
      "enthusiast": "4-5"
    };
    return ranges[attitude] || "3";
  },
  
  _getResponseExample: function(attitude) {
    const examples = this.responseStyleExamples[attitude];
    return examples[Math.floor(Math.random() * examples.length)];
  },
  
  _getInnovationAttitude: function(ageGroup) {
    const mapping = {
      "18-25": "early_adopter",
      "26-35": "early_adopter",
      "36-50": "mainstream",
      "51-65": "mainstream",
      "66+": "laggard"
    };
    return mapping[ageGroup] || "mainstream";
  },
  
  _getPurchaseDrivers: function(ageGroup, incomeLevel) {
    const drivers = [];
    
    // Age-based drivers
    if (ageGroup === "18-25" || ageGroup === "26-35") {
      drivers.push("innovation", "convenience");
    } else if (ageGroup === "36-50") {
      drivers.push("quality", "brand", "convenience");
    } else {
      drivers.push("quality", "value", "trust");
    }
    
    // Income-based drivers
    if (incomeLevel === "low" || incomeLevel === "medium_low") {
      if (!drivers.includes("price")) drivers.unshift("price");
    } else if (incomeLevel === "high") {
      if (!drivers.includes("innovation")) drivers.push("innovation");
    }
    
    return drivers;
  },
  
  _generateProfession: function(ageGroup, incomeLevel, education) {
    // Simplified profession generator
    const professions = {
      "low": ["retail worker", "service worker", "delivery driver", "student"],
      "medium_low": ["administrative assistant", "technician", "sales associate", "customer service rep"],
      "medium_high": ["teacher", "nurse", "IT specialist", "accountant", "manager"],
      "high": ["engineer", "doctor", "lawyer", "executive", "consultant", "senior manager"]
    };
    
    const options = professions[incomeLevel] || professions["medium_high"];
    return options[Math.floor(Math.random() * options.length)];
  },
  
  _getAttitudeDescription: function(attitude) {
    const descriptions = {
      "critic": "are highly skeptical and rarely buy new products without strong proof",
      "skeptic": "need convincing and want to see evidence before considering a purchase",
      "neutral": "are open but cautious, weighing pros and cons carefully",
      "interested": "are receptive to new products that solve real problems",
      "enthusiast": "get excited about innovation and are eager to try new things"
    };
    return descriptions[attitude] || "evaluate products carefully";
  },
  
  // =================================================================
  // VALIDATION
  // =================================================================
  
  validatePersonaBatch: function(personas) {
    // Validate distributions match Census data
    const validation = {
      age: {},
      income: {},
      region: {},
      areaType: {}
    };
    
    personas.forEach(p => {
      // Age
      const ageGroup = p.demographics.ageGroup;
      validation.age[ageGroup] = (validation.age[ageGroup] || 0) + 1;
      
      // Income
      validation.income[p.demographics.income_level] = 
        (validation.income[p.demographics.income_level] || 0) + 1;
      
      // Region
      const region = p.demographics.location.region;
      validation.region[region] = (validation.region[region] || 0) + 1;
      
      // Area Type
      const areaType = p.demographics.location.areaType;
      validation.areaType[areaType] = (validation.areaType[areaType] || 0) + 1;
    });
    
    // Normalize
    const total = personas.length;
    for (let category in validation) {
      for (let key in validation[category]) {
        validation[category][key] = validation[category][key] / total;
      }
    }
    
    // Compare with expected
    const expected = {
      age: this.demographics.age.distribution,
      income: this.demographics.income.distribution,
      region: this.geography.regionalImpact.distribution,
      areaType: this.geography.areaTypeImpact.distribution
    };
    
    // Calculate max deviation
    let maxDeviation = 0;
    for (let category in validation) {
      for (let key in expected[category]) {
        const observed = validation[category][key] || 0;
        const exp = expected[category][key];
        const deviation = Math.abs(observed - exp);
        maxDeviation = Math.max(maxDeviation, deviation);
      }
    }
    
    return {
      valid: maxDeviation < 0.05,  // Max 5% deviation
      maxDeviation: maxDeviation,
      observed: validation,
      expected: expected,
      message: maxDeviation < 0.05 
        ? "✅ Persona batch matches US demographics" 
        : `⚠️ Deviation too high (${(maxDeviation * 100).toFixed(1)}%), regenerate batch`
    };
  }
};