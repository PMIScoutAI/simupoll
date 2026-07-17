/**
 * COMPOSER - Unisce base + paese specifico
 * Entry point principale per generazione prompt
 */

const common = require('./base/common');
const validation = require('./base/validation');
const templates = require('./base/templates');

class PromptComposer {
  constructor(country) {
    this.country = country;
    this.countryConfig = require(`./countries/${country.toLowerCase()}`);
    this.common = common;
    this.validation = validation;
    this.templates = templates;
  }

  /**
   * GENERA PROMPT COMPLETO per AI Agent - Usa nuovo metodo getPersonaPrompt del paese
   */
  generateFullPrompt(productConcept, targetSampleSize = 100) {
    return this.countryConfig.getPersonaPrompt(JSON.stringify(productConcept), this.countryConfig.country);
  }

  /**
   * BACKWARD COMPATIBILITY - Usa il metodo esistente del paese
   */
  getPersonaPrompt(targetUniverse, market) {
    return this.countryConfig.getPersonaPrompt(targetUniverse, market);
  }
}

// ============ LEGACY COMPATIBILITY ============
// Mantiene compatibility con l'API esistente

const italy = require('./countries/italy');
const uk = require('./countries/uk'); 
const usa = require('./countries/usa');

const countryPrompts = {
  'Italia': italy,
  'UK': uk,
  'USA': usa
};

/**
 * Get country-specific persona prompt (LEGACY)
 * @param {string} market - Market/country identifier
 * @param {string} targetUniverse - Target universe description
 * @returns {string} - Generated persona prompt for the specific country
 */
function getPersonaPrompt(market, targetUniverse) {
  const countryConfig = countryPrompts[market];
  
  if (!countryConfig) {
    throw new Error(`Prompt configuration not found for market: ${market}`);
  }
  
  return countryConfig.getPersonaPrompt(targetUniverse, market);
}

/**
 * Get available markets/countries (LEGACY)
 * @returns {Array<string>} - List of supported markets
 */
function getAvailableMarkets() {
  return Object.keys(countryPrompts);
}

/**
 * Get country configuration (LEGACY)
 * @param {string} market - Market/country identifier  
 * @returns {Object} - Country configuration object
 */
function getCountryConfig(market) {
  return countryPrompts[market];
}

/**
 * Add new country prompt configuration (LEGACY)
 * @param {string} market - Market/country identifier
 * @param {Object} config - Country configuration object  
 */
function addCountryConfig(market, config) {
  countryPrompts[market] = config;
}

// Export composer
module.exports = PromptComposer;

// Export anche moduli base per uso standalone
module.exports.common = common;
module.exports.validation = validation;
module.exports.templates = templates;

// Export legacy functions per backward compatibility
module.exports.getPersonaPrompt = getPersonaPrompt;
module.exports.getAvailableMarkets = getAvailableMarkets;
module.exports.getCountryConfig = getCountryConfig;
module.exports.addCountryConfig = addCountryConfig;