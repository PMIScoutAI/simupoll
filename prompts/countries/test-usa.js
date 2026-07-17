/**
 * Test del nuovo sistema USA evidence-based
 */

const usaConfig = require('./usa.js');

console.log('🧪 TEST USA EVIDENCE-BASED SYSTEM');
console.log('='.repeat(50));

// Test 1: Generazione singola persona
console.log('\n📊 Test 1: Generazione Persona USA');
try {
  const persona = usaConfig.generatePersona();
  console.log('✅ Persona generata:', {
    id: persona.respondent_id,
    age: `${persona.demographics.age} (${persona.demographics.ageGroup})`,
    income: persona.demographics.income_level,
    location: `${persona.demographics.location.city}, ${persona.demographics.location.state}`,
    region: persona.demographics.location.region,
    area: persona.demographics.location.areaType,
    attitude: persona.psychographics.attitude_segment,
    expectedPI: persona.psychographics.expected_mean_pi,
    influences: persona._influence_breakdown
  });
} catch (error) {
  console.error('❌ Errore generazione persona:', error.message);
}

// Test 2: Batch validation
console.log('\n📈 Test 2: Validazione Batch (100 personas)');
try {
  const personas = [];
  for (let i = 0; i < 100; i++) {
    personas.push(usaConfig.generatePersona());
  }
  
  const validation = usaConfig.validatePersonaBatch(personas);
  console.log('✅ Validation result:', validation.message);
  console.log('📊 Max deviation:', (validation.maxDeviation * 100).toFixed(2) + '%');
  
  // Age distribution check
  console.log('\n👥 Age Distribution:');
  Object.entries(validation.observed.age).forEach(([age, pct]) => {
    const expected = validation.expected.age[age];
    console.log(`  ${age}: ${(pct * 100).toFixed(1)}% (expected: ${(expected * 100).toFixed(1)}%)`);
  });
  
} catch (error) {
  console.error('❌ Errore validazione batch:', error.message);
}

// Test 3: Geographic module
console.log('\n🗺️  Test 3: Modulo Geografico');
try {
  const location = usaConfig.getGeographicLocation();
  const influence = usaConfig.calculateGeographicInfluence(location, 4.0);
  
  console.log('✅ Location:', location);
  console.log('✅ Geographic influence:', influence);
} catch (error) {
  console.error('❌ Errore modulo geografico:', error.message);
}

console.log('\n🎯 Test completato!');