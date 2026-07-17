/**
 * USA Geographic Module
 * Based on Maier et al. 2025 - Geographic Impact Analysis
 * 
 * EVIDENCE-BASED GEOGRAPHIC INFLUENCE:
 * - Area Type (Urban/Suburban/Rural): ΔPI ~0.2 (MODERATE)
 * - Region (Northeast/South/West/Midwest): ΔPI < 0.1 (MINIMAL)
 * - City Size: Correlates with area type, don't double-count
 */

module.exports = {
  
  // =================================================================
  // TIER 2A: AREA TYPE IMPACT (MODERATE - ΔPI ~0.2)
  // =================================================================
  
  areaTypeImpact: {
    distribution: {
      "urban": 0.40,      // Major metros (high density)
      "suburban": 0.42,   // Suburbs (medium density) 
      "rural": 0.18       // Rural towns (low density)
    },
    
    // Purchase Intent by Area Type (dal paper Figure 6B)
    behavioralImpact: {
      "urban": {
        piModifier: +0.15,  // Higher PI (convenience, innovation)
        characteristics: ["convenience-focused", "tech-forward", "time-pressed"],
        shoppingPreferences: ["online", "quick-service", "premium-convenience"],
        communicationStyle: "direct and fast-paced"
      },
      "suburban": {
        piModifier: 0.0,    // Baseline (balanced approach)
        characteristics: ["family-oriented", "value-conscious", "brand-aware"],
        shoppingPreferences: ["big-box-stores", "online", "family-brands"],
        communicationStyle: "friendly and practical"
      },
      "rural": {
        piModifier: -0.15,  // Lower PI (traditional, cautious)
        characteristics: ["traditional", "price-sensitive", "word-of-mouth"],
        shoppingPreferences: ["local-stores", "trusted-brands", "word-of-mouth"],
        communicationStyle: "conservative and community-focused"
      }
    }
  },
  
  // =================================================================
  // TIER 2B: REGIONAL IMPACT (MINIMAL - ΔPI < 0.1)
  // =================================================================
  
  regionalImpact: {
    distribution: {
      "Northeast": 0.17,  // NY, MA, PA, NJ, etc.
      "South": 0.38,      // TX, FL, GA, NC, etc.
      "Midwest": 0.21,    // IL, OH, MI, WI, etc.
      "West": 0.24        // CA, WA, OR, NV, etc.
    },
    
    // Minimal regional differences (dal paper Figure 7A)
    behavioralImpact: {
      "Northeast": {
        piModifier: +0.05,  // Slightly higher (affluent, educated)
        culturalTraits: ["direct", "sophisticated", "fast-paced", "educated"],
        economicProfile: "high-income",
        communicationStyle: "direct and no-nonsense"
      },
      "South": {
        piModifier: 0.0,    // Baseline
        culturalTraits: ["friendly", "traditional", "community-focused", "family-oriented"],
        economicProfile: "mixed",
        communicationStyle: "warm and relationship-focused"
      },
      "Midwest": {
        piModifier: -0.02,  // Slightly conservative
        culturalTraits: ["practical", "straightforward", "down-to-earth", "hardworking"],
        economicProfile: "working-class",
        communicationStyle: "straightforward and honest"
      },
      "West": {
        piModifier: +0.03,  // Innovation-friendly
        culturalTraits: ["innovative", "casual", "environmentally-conscious", "tech-savvy"],
        economicProfile: "tech-driven",
        communicationStyle: "casual and forward-thinking"
      }
    }
  },
  
  // =================================================================
  // GEOGRAPHIC SAMPLER (realistic city distribution)
  // =================================================================
  
  geographicSampler: {
    
    // Major metros by region (population-weighted sampling)
    cityDatabase: {
      "Northeast": {
        "urban": [
          { city: "New York City", state: "NY", population: 8300000, metros: true },
          { city: "Philadelphia", state: "PA", population: 1600000, metros: true },
          { city: "Boston", state: "MA", population: 695000, metros: true }
        ],
        "suburban": [
          { city: "Newark", state: "NJ", population: 311000, metros: false },
          { city: "Buffalo", state: "NY", population: 278000, metros: false },
          { city: "Worcester", state: "MA", population: 206000, metros: false }
        ],
        "rural": [
          { city: "Burlington", state: "VT", population: 44000, metros: false },
          { city: "Bangor", state: "ME", population: 31000, metros: false }
        ]
      },
      
      "South": {
        "urban": [
          { city: "Houston", state: "TX", population: 2300000, metros: true },
          { city: "Miami", state: "FL", population: 470000, metros: true },
          { city: "Atlanta", state: "GA", population: 498000, metros: true },
          { city: "Dallas", state: "TX", population: 1300000, metros: true }
        ],
        "suburban": [
          { city: "Orlando", state: "FL", population: 307000, metros: false },
          { city: "Tampa", state: "FL", population: 395000, metros: false },
          { city: "Charlotte", state: "NC", population: 874000, metros: false }
        ],
        "rural": [
          { city: "Augusta", state: "GA", population: 197000, metros: false },
          { city: "Tuscaloosa", state: "AL", population: 101000, metros: false }
        ]
      },
      
      "Midwest": {
        "urban": [
          { city: "Chicago", state: "IL", population: 2700000, metros: true },
          { city: "Detroit", state: "MI", population: 672000, metros: true },
          { city: "Columbus", state: "OH", population: 905000, metros: true }
        ],
        "suburban": [
          { city: "Milwaukee", state: "WI", population: 577000, metros: false },
          { city: "Kansas City", state: "MO", population: 495000, metros: false },
          { city: "Cleveland", state: "OH", population: 383000, metros: false }
        ],
        "rural": [
          { city: "Cedar Rapids", state: "IA", population: 137000, metros: false },
          { city: "Fargo", state: "ND", population: 125000, metros: false }
        ]
      },
      
      "West": {
        "urban": [
          { city: "Los Angeles", state: "CA", population: 4000000, metros: true },
          { city: "San Francisco", state: "CA", population: 873000, metros: true },
          { city: "Seattle", state: "WA", population: 749000, metros: true },
          { city: "Phoenix", state: "AZ", population: 1600000, metros: true }
        ],
        "suburban": [
          { city: "Portland", state: "OR", population: 650000, metros: false },
          { city: "Sacramento", state: "CA", population: 525000, metros: false },
          { city: "Denver", state: "CO", population: 715000, metros: false }
        ],
        "rural": [
          { city: "Boise", state: "ID", population: 235000, metros: false },
          { city: "Reno", state: "NV", population: 264000, metros: false }
        ]
      }
    },
    
    // Generate realistic location
    generateRealisticLocation: function() {
      // Step 1: Sample region
      const region = this._sampleRegion();
      
      // Step 2: Sample area type
      const areaType = this._sampleAreaType();
      
      // Step 3: Sample city within region/area type
      const cityData = this._sampleCity(region, areaType);
      
      return {
        city: cityData.city,
        state: cityData.state,
        region: region,
        areaType: areaType,
        population: cityData.population,
        isMajorMetro: cityData.metros || false
      };
    },
    
    _sampleRegion: function() {
      const dist = module.exports.regionalImpact.distribution;
      return this._sampleFromDistribution(dist);
    },
    
    _sampleAreaType: function() {
      const dist = module.exports.areaTypeImpact.distribution;
      return this._sampleFromDistribution(dist);
    },
    
    _sampleCity: function(region, areaType) {
      const cities = this.cityDatabase[region][areaType];
      if (!cities || cities.length === 0) {
        // Fallback to any city in region
        const allCities = Object.values(this.cityDatabase[region]).flat();
        return allCities[Math.floor(Math.random() * allCities.length)];
      }
      
      // Population-weighted sampling (larger cities more likely)
      const totalPop = cities.reduce((sum, city) => sum + city.population, 0);
      const rand = Math.random() * totalPop;
      let cumulative = 0;
      
      for (let city of cities) {
        cumulative += city.population;
        if (rand < cumulative) return city;
      }
      
      return cities[0]; // fallback
    },
    
    _sampleFromDistribution: function(distribution) {
      const rand = Math.random();
      let cumulative = 0;
      
      for (let [key, prob] of Object.entries(distribution)) {
        cumulative += prob;
        if (rand < cumulative) return key;
      }
      
      return Object.keys(distribution)[0]; // fallback
    }
  },
  
  // =================================================================
  // INFLUENCE CALCULATOR
  // =================================================================
  
  calculateGeographicInfluence: function(location, baseRating) {
    const areaImpact = this.areaTypeImpact.behavioralImpact[location.areaType];
    const regionalImpact = this.regionalImpact.behavioralImpact[location.region];
    
    // Apply modifiers
    let adjustedRating = baseRating;
    adjustedRating += areaImpact.piModifier;      // MODERATE impact
    adjustedRating += regionalImpact.piModifier;  // MINIMAL impact
    
    // Ensure within bounds
    adjustedRating = Math.max(1.0, Math.min(5.0, adjustedRating));
    
    return {
      originalRating: baseRating,
      adjustedRating: Math.round(adjustedRating * 10) / 10,
      
      contributions: {
        areaType: areaImpact.piModifier,
        region: regionalImpact.piModifier
      },
      
      locationContext: {
        areaType: location.areaType,
        region: location.region,
        city: `${location.city}, ${location.state}`,
        isMajorMetro: location.isMajorMetro
      }
    };
  },
  
  // =================================================================
  // CONTEXT GENERATION (for prompts)
  // =================================================================
  
  getGeographicContext: function(location) {
    const areaImpact = this.areaTypeImpact.behavioralImpact[location.areaType];
    const regionalImpact = this.regionalImpact.behavioralImpact[location.region];
    
    return {
      locationDescription: `You live in ${location.city}, ${location.state} (${location.region} region).`,
      
      contextualFactors: this._buildContextualFactors(location, areaImpact, regionalImpact),
      
      communicationStyle: areaImpact.communicationStyle,
      
      shoppingPreferences: areaImpact.shoppingPreferences,
      
      culturalContext: regionalImpact.culturalTraits.join(", "),
      
      disclaimer: location.isMajorMetro 
        ? "As someone from a major metropolitan area, you have access to many shopping options and tend to be more open to new products."
        : "Your local community and traditional shopping patterns influence how you evaluate new products."
    };
  },
  
  _buildContextualFactors: function(location, areaImpact, regionalImpact) {
    let factors = [];
    
    // Area type factors
    if (location.areaType === "urban") {
      factors.push("You value convenience and efficiency in your busy urban lifestyle.");
    } else if (location.areaType === "rural") {
      factors.push("You appreciate traditional values and prefer proven, reliable products.");
    } else {
      factors.push("You balance family needs with practical shopping decisions.");
    }
    
    // Regional factors
    if (location.region === "Northeast") {
      factors.push("You're accustomed to fast-paced decision making and quality products.");
    } else if (location.region === "South") {
      factors.push("Community recommendations and family-friendly brands matter to you.");
    } else if (location.region === "Midwest") {
      factors.push("You value straightforward products that deliver on their promises.");
    } else if (location.region === "West") {
      factors.push("You're open to innovative products and environmentally conscious choices.");
    }
    
    return factors.join(" ");
  }
};