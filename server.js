const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { OpenAI } = require('openai');
const promptLoader = require('./prompts/index');
const { getDatabaseManager } = require('./database/manager');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
const maxSimulations = Number.parseInt(process.env.MAX_SIMULATIONS, 10) || 500;
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const publicFiles = new Set([
  'dashboard.html',
  'i18n-utils.js',
  'index.html',
  'overview.html',
  'profile-details.html',
  'translations.js'
]);

// Configurazione OpenAI API
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const error = new Error('Origin non autorizzata da CORS');
    error.status = 403;
    return callback(error);
  }
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// The simulation endpoint consumes paid API credits. Keep a conservative
// per-IP ceiling by default; deployments can tune it with environment variables.
const simulationRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number.parseInt(process.env.SIMULATION_RATE_LIMIT, 10) || 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Troppe simulazioni: riprova tra qualche minuto.' }
});

// Espone esclusivamente le risorse frontend previste. Il database, i prompt,
// la configurazione e i file di progetto non devono essere raggiungibili via HTTP.
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/:file', (req, res, next) => {
  if (!publicFiles.has(req.params.file)) return next();
  return res.sendFile(path.join(__dirname, req.params.file));
});

// Log delle richieste
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// --- UTILITY FUNCTIONS FOR SSR ALGORITHM ---
async function callOpenAI(messages, systemContent = null) {
  let retries = 3;
  let delay = 1000;
  
  while (retries > 0) {
    try {
      const messagesArray = systemContent 
        ? [{ role: 'system', content: systemContent }, ...messages]
        : messages;

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: messagesArray,
        max_tokens: parseInt(process.env.MAX_TOKENS) || 1000,
        temperature: 0.7,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error(`🔄 OpenAI tentativo ${4-retries}/3 fallito:`, {
        message: error.message,
        code: error.code,
        type: error.type,
        status: error.status
      });
      retries--;
      if (retries === 0) {
        console.error('❌ Tutti i tentativi OpenAI falliti');
        throw error;
      }
      console.log(`⏳ Attendo ${delay}ms prima del prossimo tentativo...`);
      await new Promise(res => setTimeout(res, delay));
      delay *= 2; // Exponential backoff
    }
  }
}

async function getEmbedding(text) {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.error('Embedding error:', error);
    // Fallback: generate random embedding for testing
    return Array(1536).fill(0).map(() => Math.random() * 2 - 1);
  }
}

function cosineSimilarity(vecA, vecB) {
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}

function calculateSSR(responseEmbedding, anchorEmbeddings) {
  const similarities = anchorEmbeddings.map(anchorEmb => cosineSimilarity(responseEmbedding, anchorEmb));
  const minSim = Math.min(...similarities);
  const adjustedSims = similarities.map(s => s - minSim + 0.001); // Epsilon for stability
  const total = adjustedSims.reduce((a, b) => a + b, 0);
  const probabilities = adjustedSims.map(s => s / total);
  
  const expectedRating = probabilities.reduce((sum, p, i) => sum + p * (i + 1), 0);
  return { probabilities, expectedRating };
}

// --- PERSONA STORY GENERATION FUNCTION ---
async function generatePersonaSummary(profileData) {
  // Genera un nome italiano realistico basato su genere e regione
  function generateItalianName(gender, region) {
    const maleNames = {
      "Nord": ["Marco", "Luca", "Andrea", "Alessandro", "Matteo", "Davide", "Simone", "Francesco", "Roberto", "Giovanni"],
      "Centro": ["Francesco", "Alessandro", "Lorenzo", "Matteo", "Andrea", "Luca", "Marco", "Antonio", "Gabriele", "Stefano"],
      "Sud": ["Giuseppe", "Antonio", "Francesco", "Salvatore", "Giovanni", "Michele", "Vincenzo", "Domenico", "Luigi", "Pasquale"]
    };
    
    const femaleNames = {
      "Nord": ["Giulia", "Francesca", "Chiara", "Sara", "Alessia", "Elena", "Anna", "Martina", "Federica", "Silvia"],
      "Centro": ["Francesca", "Giulia", "Chiara", "Valentina", "Serena", "Elena", "Alessia", "Martina", "Sara", "Ilaria"],
      "Sud": ["Maria", "Anna", "Giuseppina", "Rosa", "Antonietta", "Francesca", "Caterina", "Teresa", "Concetta", "Giovanna"]
    };
    
    const regionData = promptLoader.getRegionData(region);
    const areaType = regionData?.area || "Centro";
    
    const names = gender === 'M' ? maleNames[areaType] : femaleNames[areaType];
    return names[Math.floor(Math.random() * names.length)];
  }

  // Mappa educazione per il prompt
  const educationMap = {
    "scuola_media": "con licenza media",
    "diploma": "diplomato",
    "laurea_triennale": "laureato",
    "laurea_magistrale": "laureato magistrale"
  };

  // Mappa reddito per il prompt
  const incomeMap = {
    "basso": "con reddito modesto",
    "medio-basso": "della classe media operaia",
    "medio": "della classe media",
    "medio-alto": "benestante",
    "alto": "agiato"
  };

  // Mappa segmenti per personalità
  const segmentPersonality = {
    "critici_rifiuto": "È una persona molto cauta e critica, che analizza attentamente ogni acquisto",
    "scettici_moderati": "Ha un approccio prudente alle novità, preferisce aspettare e valutare",
    "neutrali": "È pragmatico nelle sue scelte, valuta pro e contro prima di decidere",
    "interessati": "È aperto alle innovazioni e si lascia coinvolgere dai prodotti interessanti",
    "entusiasti": "È una persona dinamica e curiosa, sempre pronto a provare nuove soluzioni"
  };

  const name = generateItalianName(profileData.gender, profileData.region);
  const education = educationMap[profileData.education] || "diplomato";
  const income = incomeMap[profileData.income_level] || "della classe media";
  const personality = segmentPersonality[profileData.segment] || "Ha un approccio equilibrato alle decisioni di acquisto";
  const genderWord = profileData.gender === 'M' ? 'anni' : 'anni';

  const prompt = `Crea una breve storia personale (2-3 frasi massimo) in italiano naturale per questo profilo sintetico.
La storia deve essere realistica, coinvolgente e coerente con i dati.

Dati profilo:
- Nome: ${name}
- Età: ${profileData.age} ${genderWord}
- Genere: ${profileData.gender === 'M' ? 'Uomo' : 'Donna'}
- Città: ${profileData.location}
- Regione: ${profileData.region}
- Educazione: ${education}
- Status: ${income}
- Personalità: ${personality}
- Risposta al prodotto: "${profileData.response_text}"

REGOLE IMPORTANTI:
- Inizia sempre con il nome: "${name} è..."
- Massimo 2-3 frasi complete
- Linguaggio italiano naturale e fluido
- Rendi la persona viva e credibile
- Includi dettagli che spiegano la sua risposta al prodotto
- NON usare formule ripetitive
- Coerenza con età, regione e status sociale

Esempio di stile: "${name} è un ${education} di ${profileData.age} anni che vive a ${profileData.location}. Lavora come impiegato in una piccola azienda locale e apprezza i prodotti che offrono un buon rapporto qualità-prezzo."`;

  try {
    console.log(`🤖 Generando storia per ${name} (${profileData.age} anni, ${profileData.location})...`);
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 200,
      temperature: 0.8, // Più creatività per storie diverse
      messages: [
        {
          role: 'system',
          content: 'Sei un esperto scrittore di profili personali realistici per il mercato italiano. Scrivi sempre in italiano naturale, coinvolgente e senza formule ripetitive. Ogni storia deve essere unica e autentica.'
        },
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    if (!response.choices || !response.choices[0]) {
      console.error('❌ Risposta OpenAI vuota per persona summary');
      return `${name} è una persona di ${profileData.age} anni che vive a ${profileData.location}. Storia non disponibile.`;
    }

    const story = response.choices[0].message.content.trim();
    
    // Validazione base della storia
    if (!story || story.length < 20) {
      console.warn('⚠️ Storia troppo breve, uso fallback');
      return `${name} è ${profileData.gender === 'M' ? 'un uomo' : 'una donna'} di ${profileData.age} anni che vive a ${profileData.location}. ${personality.toLowerCase()}.`;
    }
    
    console.log(`✅ Storia generata per ${name}: ${story.substring(0, 50)}...`);
    return story;
    
  } catch (error) {
    console.error('❌ Errore generazione storia persona:', error.message);
    
    // Fallback con storia generica ma personalizzata
    return `${name} è ${profileData.gender === 'M' ? 'un uomo' : 'una donna'} di ${profileData.age} anni che vive a ${profileData.location}. ${personality.toLowerCase()}.`;
  }
}

function calculateQuantitativeMetrics(data) {
  const ratings = data.map(r => r.expected_rating);
  const n = ratings.length;
  const mean = ratings.reduce((a, b) => a + b, 0) / n;
  const stdDev = Math.sqrt(ratings.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b) / n);
  
  const distribution = [0, 0, 0, 0, 0];
  ratings.forEach(val => {
    const score = Math.round(val);
    if (score >= 1 && score <= 5) {
      distribution[score - 1]++;
    }
  });

  const top2BoxCount = ratings.filter(r => r >= 4).length;
  const top2BoxPercentage = (top2BoxCount / n) * 100;
  
  const MFS = ((mean - 1) / 4) * 100;
  const Adjusted_MFS = MFS * (1 - stdDev / 2);

  return { 
    mean,
    stdDev, 
    top2BoxPercentage, 
    Adjusted_MFS, 
    distribution: {
      "1": distribution[0],
      "2": distribution[1], 
      "3": distribution[2],
      "4": distribution[3],
      "5": distribution[4]
    }
  };
}

// RICONOSCIMENTO AUTOMATICO SETTORE FARMACIA
function detectPharmacySector(productDescription, targetUniverse) {
  const pharmacyKeywords = [
    // Prodotti farmaceutici
    'farmaco', 'medicinale', 'medicina', 'farmaci', 'medicinali', 
    'pillola', 'pillole', 'compressa', 'compresse', 'capsula', 'capsule',
    'sciroppo', 'pomata', 'crema', 'gel', 'unguento', 'pastiglie',
    
    // Luoghi e professionisti
    'farmacia', 'farmacie', 'farmacista', 'farmacisti', 'parafarmacia',
    'dispensario', 'presidio', 'sanitario', 'ospedale',
    
    // Tipologie farmaci
    'prescrizione', 'ricetta', 'OTC', 'SOP', 'banco', 'automedicazione',
    'integratore', 'integratori', 'vitamine', 'minerali', 
    'omeopatico', 'fitoterapico', 'erboristico',
    
    // Condizioni e salute
    'malattia', 'patologia', 'sintomo', 'sintomi', 'dolore', 'febbre',
    'infiammazione', 'infezione', 'allergia', 'diabete', 'ipertensione',
    'colesterolo', 'artrite', 'emicrania', 'influenza', 'raffreddore',
    
    // Target specifici farmacia
    'pazienti', 'malati', 'anziani', 'persone con patologie',
    'clienti farmacia', 'utenti farmacia', 'frequentatori farmacia',
    
    // Categorie prodotto farmacia
    'analgesico', 'antinfiammatorio', 'antibiotico', 'antivirale',
    'antistaminico', 'antipiretico', 'digestivo', 'lassativo',
    'probiotico', 'dermocosmetico', 'sanitario'
  ];
  
  const text = `${productDescription || ''} ${targetUniverse || ''}`.toLowerCase();
  const foundKeywords = pharmacyKeywords.filter(keyword => text.includes(keyword.toLowerCase()));
  
  return {
    detected: foundKeywords.length >= 1, // Anche 1 keyword è sufficiente
    keywords: foundKeywords,
    confidence: foundKeywords.length / pharmacyKeywords.length,
    sector: 'pharmacy'
  };
}

// Calculate segment statistics from actual responses
function calculateSegmentStatistics(responses) {
  if (!responses || responses.length === 0) {
    return {
      archetypes: [
        { name: "Nessun dato", percentage: 100, characteristics: ["dati non disponibili"], avg_rating: 0 }
      ]
    };
  }

  // Count segments from actual responses
  const segmentCounts = {};
  const segmentRatings = {};
  
  responses.forEach(response => {
    // Extract segment from new format or fallback based on rating
    const segment = response.ssr_response?.segment || 
                   (response.expected_rating >= 4.0 ? 'entusiasti' :
                    response.expected_rating >= 3.3 ? 'interessati' :
                    response.expected_rating >= 2.8 ? 'neutrali' :
                    response.expected_rating >= 2.0 ? 'scettici_moderati' : 'critici_rifiuto');
    
    if (!segmentCounts[segment]) {
      segmentCounts[segment] = 0;
      segmentRatings[segment] = [];
    }
    
    segmentCounts[segment]++;
    segmentRatings[segment].push(response.expected_rating || 0);
  });

  // Convert to percentage and calculate averages
  const totalResponses = responses.length;
  const segmentMapping = {
    'entusiasti': { name: 'Consumatori entusiasti', characteristics: ['innovatori', 'early-adopters'] },
    'interessati': { name: 'Interessati positivi', characteristics: ['curiosi', 'attenti al valore'] },
    'neutrali': { name: 'Neutrali riflessivi', characteristics: ['cauti', 'razionali'] },
    'scettici_moderati': { name: 'Scettici moderati', characteristics: ['prudenti', 'attenti al prezzo'] },
    'critici_rifiuto': { name: 'Critici/Rifiuto', characteristics: ['tradizionalisti', 'resistenti al cambiamento'] }
  };

  const archetypes = Object.entries(segmentCounts).map(([segment, count]) => {
    const percentage = Math.round((count / totalResponses) * 100);
    const avgRating = segmentRatings[segment].reduce((sum, r) => sum + r, 0) / segmentRatings[segment].length;
    const mapping = segmentMapping[segment] || { name: segment, characteristics: ['generico'] };
    
    return {
      name: mapping.name,
      percentage: percentage,
      characteristics: mapping.characteristics,
      avg_rating: parseFloat(avgRating.toFixed(1))
    };
  });

  // Sort by percentage descending
  archetypes.sort((a, b) => b.percentage - a.percentage);

  return { archetypes };
}

// --- MAIN SIMULATION ENDPOINT ---
app.post('/api/simulate', simulationRateLimit, async (req, res) => {
  try {
    const {
      productDescription,
      targetUniverse,
      market,
      language,
      nSimulations = 10,
      customQuestion,
      base64Image
    } = req.body;

    // Validate before allocating a study or calling an external API.
    if (typeof productDescription !== 'string' && typeof base64Image !== 'string') {
      return res.status(400).json({ error: 'Descrizione prodotto o immagine richiesta' });
    }
    if (typeof productDescription === 'string' && productDescription.length > 10000) {
      return res.status(400).json({ error: 'Descrizione prodotto troppo lunga (massimo 10.000 caratteri)' });
    }
    if (!targetUniverse || !market || !language) {
      return res.status(400).json({
        error: 'Parametri mancanti: targetUniverse, market, language sono obbligatori'
      });
    }
    if (!Number.isInteger(nSimulations) || nSimulations < 1 || nSimulations > maxSimulations) {
      return res.status(400).json({
        error: `nSimulations deve essere un numero intero compreso tra 1 e ${maxSimulations}`
      });
    }

    console.log('📊 Avvio simulazione SimuPoll per:', productDescription?.substring(0, 50) + '...');

    // Crea studio e inizializza cache tracking
    const dbManager = getDatabaseManager();
    let studyId = null;
    let cacheStats = { hits: 0, misses: 0 };
    
    try {
      if (dbManager.isInitialized) {
        studyId = await dbManager.createStudy(productDescription, targetUniverse, market, language, nSimulations);
        console.log(`📋 Studio creato: ${studyId}`);
      }
    } catch (error) {
      console.warn('⚠️ Errore creazione studio, continuo senza cache:', error.message);
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: 'Chiave API OpenAI non configurata. Verifica il file .env'
      });
    }

    const question = customQuestion || 'Quanto saresti propenso ad acquistare questo prodotto?';
    
    // RICONOSCIMENTO AUTOMATICO SETTORE FARMACIA
    const isPharmacySector = detectPharmacySector(productDescription, targetUniverse);
    if (isPharmacySector.detected) {
      console.log('🏥 Rilevato settore FARMACIA:', isPharmacySector.keywords.join(', '));
    }
    
    // PHASE 1: Product Profiling and Anchor Generation
    console.log('🔍 Fase 1/5: Profiling Prodotto...');
    
    const profilingPrompt = `Analizza il seguente prodotto: "${productDescription}".
Basandoti sul mercato "${market}" e il target "${targetUniverse}", genera un'analisi e 5 frasi-àncora MOLTO DIVERSE tra loro per la propensione all'acquisto (scala Likert 1-5).

Le frasi-àncora devono rappresentare livelli NETTAMENTE distinti:
- Livello 1: Rifiuto totale, disinteresse completo
- Livello 2: Scarso interesse, molte perplessità  
- Livello 3: Neutralità, indecisione
- Livello 4: Interesse positivo, propensione all'acquisto
- Livello 5: Entusiasmo, acquisto immediato

Restituisci ESCLUSIVAMENTE un oggetto JSON con questa struttura:
{
  "product_analysis": { "category": "string", "key_benefits": ["string"], "price_tier": "string", "typical_objections": ["string"], "unique_selling_points": ["string"], "target_pain_points": ["string"] },
  "anchor_set": { 
    "1": "frase che esprime rifiuto totale e disinteresse completo per il prodotto", 
    "2": "frase che esprime scarso interesse e perplessità sul prodotto", 
    "3": "frase che esprime neutralità e indecisione sul prodotto", 
    "4": "frase che esprime interesse positivo e propensione all'acquisto", 
    "5": "frase che esprime entusiasmo e volontà di acquisto immediato" 
  }
}`;

    const profilingResponse = await callOpenAI([
      { role: 'user', content: profilingPrompt }
    ]);
    
    console.log('🔧 Debug - Resposta profiling:', profilingResponse.substring(0, 200) + '...');
    
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(profilingResponse.replace(/```json|```/g, ''));
    } catch (error) {
      console.error('❌ Errore parsing JSON profiling:', error);
      console.error('❌ Resposta OpenAI:', profilingResponse);
      throw new Error('Formato response OpenAI non valido per profiling');
    }
    
    const { product_analysis, anchor_set } = parsedResponse;
    
    if (!anchor_set) {
      console.error('❌ anchor_set mancante nella response:', parsedResponse);
      throw new Error('anchor_set mancante nella response di profiling');
    }
    
    const anchors = Object.values(anchor_set);
    const anchorEmbeddings = await Promise.all(anchors.map(getEmbedding));

    // PHASE 2: Synthetic Respondents Generation
    console.log(`👥 Fase 2/5: Generazione ${nSimulations} Personas...`);
    
    let personas = [];
    const category = isPharmacySector.detected ? 'farmacia' : 'general';
    
    // TENTATIVO CACHE: Recupera profili esistenti simili
    if (dbManager.isInitialized && studyId) {
      try {
        const startTime = Date.now();
        const cachedProfiles = await dbManager.findSimilarProfiles(
          { market: market }, 
          market, 
          category, 
          Math.min(nSimulations * 2, 50) // Cerca più profili del necessario
        );
        
        if (cachedProfiles.length > 0) {
          // Usa i profili cache disponibili (fino a nSimulations)
          const usableProfiles = cachedProfiles.slice(0, nSimulations);
          
          personas = usableProfiles.map((cached, i) => ({
            respondent_id: `R${String(i+1).padStart(3,'0')}`,
            demographics: cached.demographics,
            psychographics: cached.psychographics || {},
            ssr_response: cached.ssrResponse || null,
            validation: {
              age_income_correlation: "verified",
              ssr_method_applied: cached.ssrResponse ? "verified" : "pending", 
              positivity_bias_corrected: "pending",
              cache_source: "database",
              validation_score: cached.validationScore
            }
          }));
          
          cacheStats.hits = personas.length;
          const executionTime = Date.now() - startTime;
          
          console.log(`💾 Cache HIT: ${personas.length}/${nSimulations} profili da database (${executionTime}ms)`);
          
          // Log cache performance
          await dbManager.logCacheOperation('hit', studyId, null, executionTime);
          
          // Se abbiamo tutti i profili necessari, salta la generazione
          if (personas.length >= nSimulations) {
            console.log('✅ Tutti i profili recuperati da cache, salto generazione');
          }
        } else {
          console.log('🔍 Cache MISS: nessun profilo simile trovato');
          await dbManager.logCacheOperation('miss', studyId, null, Date.now() - startTime);
        }
      } catch (error) {
        console.warn('⚠️ Errore cache lookup:', error.message);
      }
    }
    
    // GENERAZIONE NUOVI PROFILI se necessari
    const profilesNeeded = Math.max(0, nSimulations - personas.length);
    
    // ATTIVAZIONE AUTOMATICA PROFILO FARMACIA
    if (profilesNeeded > 0 && isPharmacySector.detected && market === 'Italia') {
      console.log('🏥 Utilizzando generatore PERSONAS FARMACIA specializzato...');
      
      try {
        const countryModule = promptLoader.getCountryModule(market);
        const pharmacyResult = countryModule.generatePharmacyPersonas(profilesNeeded);
        
        // Converte personas farmacia nel formato atteso dal server
        const newPersonas = pharmacyResult.personas.map((pharmaPersona, i) => ({
          respondent_id: `R${String(i+1).padStart(3,'0')}`,
          demographics: {
            age: pharmaPersona.age,
            gender: pharmaPersona.gender,
            income_level: pharmaPersona.income_level || 'medio',
            education: pharmaPersona.education,
            location: pharmaPersona.region,
            region: pharmaPersona.region,
            area_type: 'urban',
            tone_of_voice: 'colloquiale'
          },
          pharmacy_profile: {
            visit_frequency: pharmaPersona.visit_frequency,
            has_trusted_pharmacy: pharmaPersona.has_trusted_pharmacy,
            typical_purchases: pharmaPersona.typical_purchases,
            segment: pharmaPersona.segment,
            motivations: pharmaPersona.motivations,
            loyalty_score: pharmaPersona.loyalty_score
          },
          ssr_response: null, // Sarà popolato nella fase successiva
          validation: {
            age_income_correlation: "verified",
            ssr_method_applied: "pending", 
            positivity_bias_corrected: "pending",
            pharmacy_profile_applied: "verified"
          }
        }));
        
        // Aggiunge nuovi profili ai cached
        personas = personas.concat(newPersonas);
        cacheStats.misses = newPersonas.length;
        
        console.log(`✅ Generati ${newPersonas.length} nuovi profili farmacia specializzati`);
        console.log(`📊 Stats: ${pharmacyResult.statistics.trusted_pharmacy_percentage}% farmacia fidata, ${(pharmacyResult.statistics.gender_distribution.F || 0).toFixed(1)}% donne`);
        
        // Salva nuovi profili farmacia in cache E genera persona stories
        if (dbManager.isInitialized && studyId) {
          for (const newProfile of newPersonas) {
            try {
              // 🎯 NUOVO: Genera persona story durante creazione profilo farmacia
              console.log(`📝 Generazione persona story per ${newProfile.respondent_id}...`);
              
              let personaStory = null;
              try {
                const storyResult = await generatePersonaStoryForProfile(newProfile, studyId);
                personaStory = storyResult.personaStory;
                console.log(`✅ Storia generata per ${newProfile.respondent_id}`);
              } catch (storyError) {
                console.warn(`⚠️ Errore generazione storia per ${newProfile.respondent_id}:`, storyError.message);
                // Genera storia di fallback
                personaStory = generateFallbackPersonaStory(newProfile);
                console.log(`📝 Storia fallback per ${newProfile.respondent_id}`);
              }

              // Salva profilo farmacia con storia inclusa
              await dbManager.saveProfile(newProfile, studyId, market, category, personaStory);
              console.log(`💾 Profilo salvato: ${newProfile.respondent_id} (study: ${studyId})`);
            } catch (error) {
              console.warn('⚠️ Errore salvataggio profilo farmacia in cache:', error.message);
            }
          }
        }
        
      } catch (error) {
        console.warn('⚠️ Errore generatore farmacia, fallback su sistema standard:', error.message);
        isPharmacySector.detected = false; // Forza fallback
      }
    }
    
    // SISTEMA STANDARD se non è settore farmacia o se servono ancora profili
    if (profilesNeeded > 0 && (!isPharmacySector.detected || personas.length < nSimulations)) {
      const occupations = ['Impiegato', 'Insegnante', 'Medico', 'Ingegnere', 'Commerciante', 'Libero professionista', 'Studente', 'Pensionato', 'Manager', 'Operaio', 'Infermiere', 'Avvocato', 'Architetto', 'Farmacista', 'Dentista', 'Giornalista', 'Chef', 'Elettricista', 'Meccanico', 'Designer'];
      
      // Array geografico bilanciato per popolazione demografica italiana
      const locations = market === 'Italia' ? [
        // Lombardia (16.7% popolazione) - 5 città
        'Milano', 'Bergamo', 'Brescia', 'Monza', 'Varese',
        // Lazio (9.7% popolazione) - 3 città  
        'Roma', 'Latina', 'Frosinone',
        // Campania (9.6% popolazione) - 3 città
        'Napoli', 'Salerno', 'Caserta', 
        // Veneto (8.2% popolazione) - 3 città
        'Venezia', 'Verona', 'Padova',
        // Sicilia (8.2% popolazione) - 2 città
        'Palermo', 'Catania',
        // Emilia-Romagna (7.4% popolazione) - 2 città
        'Bologna', 'Modena',
        // Piemonte (7.3% popolazione) - 2 città
        'Torino', 'Alessandria',
        // Puglia (6.7% popolazione) - 2 città
        'Bari', 'Lecce',
        // Toscana (6.2% popolazione) - 2 città
        'Firenze', 'Pisa',
        // Liguria, Marche, Abruzzo (1 città ciascuna)
        'Genova', 'Ancona', 'Pescara'
      ] : [market];
      
      // Mescola le professioni per evitare ripetizioni consecutive
      const shuffledOccupations = [...occupations].sort(() => Math.random() - 0.5);
      let lastUsedOccupation = '';
      
      const newStandardPersonas = []; // Nuovi profili standard da generare
      
      for (let i = 0; i < profilesNeeded; i++) {
        // Seleziona una professione diversa da quella precedente
        let availableOccupations = shuffledOccupations.filter(occ => occ !== lastUsedOccupation);
        if (availableOccupations.length === 0) availableOccupations = shuffledOccupations;
        
        const randomOccupation = availableOccupations[Math.floor(Math.random() * availableOccupations.length)];
        lastUsedOccupation = randomOccupation;
        
        const randomLocation = locations[Math.floor(Math.random() * locations.length)];
        
        // Usa il nuovo sistema di prompt modulari per paese
        const personaPrompt = promptLoader.getPersonaPrompt(market, targetUniverse)
          .replace('{ID}', String(i+1).padStart(3,'0'))
          .replace('${20 + Math.floor(Math.random() * 50)}', 20 + Math.floor(Math.random() * 50))
          .replace('${Math.random() > 0.5 ? \'M\' : \'F\'}', Math.random() > 0.5 ? 'M' : 'F')
          .replace('${randomOccupation}', randomOccupation)
          .replace('${randomLocation}', randomLocation);
        
        try {
          const personaResponse = await callOpenAI([
            { role: 'user', content: personaPrompt }
          ]);
          const persona = JSON.parse(personaResponse.replace(/```json|```/g, ''));
          
          // Debug: verifica struttura persona generata dall'AI
          if (i === 0) {
            console.log('🔧 Debug - Struttura prima persona AI:', JSON.stringify(persona, null, 2));
          }
          
          // 🆕 GENERA IMMEDIATAMENTE LA STORIA PERSONA
          console.log(`📝 Generando storia per profilo ${i+1}/${profilesNeeded}...`);
          try {
            const personaSummary = await generatePersonaSummary(persona);
            persona.persona_summary = personaSummary;
            console.log(`✅ Storia generata per ${persona.respondent_id}: ${personaSummary.substring(0, 50)}...`);
          } catch (storyError) {
            console.warn(`⚠️ Errore storia per profilo ${i+1}:`, storyError.message);
            persona.persona_summary = `Storia non disponibile per questo profilo.`;
          }
          
          newStandardPersonas.push(persona);
          
          // Delay per rate limiting API (300ms tra le chiamate)
          if (i < profilesNeeded - 1) {
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        } catch (error) {
        console.error(`Errore generazione persona ${i+1}:`, error);
        // Fallback persona italiana realistica con diversità professioni
        const fallbackOccupations = ['Impiegato', 'Insegnante', 'Medico', 'Ingegnere', 'Manager', 'Commerciante', 'Operaio', 'Libero professionista', 'Architetto', 'Farmacista', 'Giornalista', 'Designer'];
        const incomes = ['low', 'medium-low', 'medium', 'medium-high', 'high'];
        const attitudes = ['scettico', 'neutrale', 'fidelizzato', 'critico_rifiuto'];
        const tones = ['formale', 'colloquiale', 'dialettale', 'scettico', 'critico_negativo'];
        const areaTypes = ['urban', 'suburban', 'semi-rural', 'rural'];
        const regions = ['Lombardia', 'Lazio', 'Campania', 'Veneto', 'Emilia-Romagna', 'Puglia', 'Piemonte', 'Toscana'];
        
        // Usa la stessa logica di diversificazione per il fallback
        let fallbackAvailableOccs = fallbackOccupations.filter(occ => occ !== lastUsedOccupation);
        if (fallbackAvailableOccs.length === 0) fallbackAvailableOccs = fallbackOccupations;
        const fallbackOccupation = fallbackAvailableOccs[Math.floor(Math.random() * fallbackAvailableOccs.length)];
        lastUsedOccupation = fallbackOccupation;
        
        const fallbackPersona = {
          respondent_id: `R${String(i+1).padStart(3, '0')}`,
          demographics: { 
            age: (25 + Math.floor(Math.random() * 40)).toString(),
            gender: Math.random() > 0.5 ? 'M' : 'F', 
            profession: fallbackOccupation,
            income: incomes[i % incomes.length],
            education: "Diploma scuola secondaria",
            location: randomLocation,
            area_type: areaTypes[i % areaTypes.length],
            region: regions[i % regions.length]
          },
          psychographics: { 
            values: ['qualità', 'convenienza'], 
            motivations: ['soddisfare bisogni'],
            personality: ['pratico'],
            attitude_toward_brands: attitudes[i % attitudes.length],
            tone_of_voice: tones[i % tones.length],
            purchase_behavior: 'negozi fisici'
          }
        };
        
        // 🆕 GENERA STORIA ANCHE PER FALLBACK
        console.log(`📝 Generando storia per profilo fallback ${i+1}/${profilesNeeded}...`);
        try {
          const personaSummary = await generatePersonaSummary(fallbackPersona);
          fallbackPersona.persona_summary = personaSummary;
          console.log(`✅ Storia fallback generata per ${fallbackPersona.respondent_id}: ${personaSummary.substring(0, 50)}...`);
        } catch (storyError) {
          console.warn(`⚠️ Errore storia fallback per profilo ${i+1}:`, storyError.message);
          fallbackPersona.persona_summary = `Storia non disponibile per questo profilo.`;
        }
        
        newStandardPersonas.push(fallbackPersona);
        }
      }
      
      // Combina nuovi profili standard con quelli esistenti
      if (newStandardPersonas.length > 0) {
        personas = personas.concat(newStandardPersonas);
        cacheStats.misses += newStandardPersonas.length;
        
        console.log(`✅ Generati ${newStandardPersonas.length} nuovi profili standard`);
        
        // Salva profili standard in cache E genera persona stories
        if (dbManager.isInitialized && studyId) {
          for (const newProfile of newStandardPersonas) {
            try {
              // 🎯 NUOVO: Genera persona story durante creazione profilo
              console.log(`📝 Generazione persona story per ${newProfile.respondent_id}...`);
              
              let personaStory = null;
              try {
                const storyResult = await generatePersonaStoryForProfile(newProfile, studyId);
                personaStory = storyResult.personaStory;
                console.log(`✅ Storia generata per ${newProfile.respondent_id}`);
              } catch (storyError) {
                console.warn(`⚠️ Errore generazione storia per ${newProfile.respondent_id}:`, storyError.message);
                // Genera storia di fallback
                personaStory = generateFallbackPersonaStory(newProfile);
                console.log(`📝 Storia fallback per ${newProfile.respondent_id}`);
              }

              // Salva profilo con storia inclusa
              await dbManager.saveProfile(newProfile, studyId, market, category, personaStory);
              console.log(`💾 Profilo salvato: ${newProfile.respondent_id} (study: ${studyId})`);
            } catch (error) {
              console.warn('⚠️ Errore salvataggio profilo standard in cache:', error.message);
            }
          }
        }
      }
    }
    
    // STATISTICHE CACHE
    if (cacheStats.hits > 0 || cacheStats.misses > 0) {
      const hitRatio = cacheStats.hits / (cacheStats.hits + cacheStats.misses);
      console.log(`📈 Cache performance: ${cacheStats.hits} hits, ${cacheStats.misses} misses (${(hitRatio*100).toFixed(1)}% hit ratio)`);
    }

    // PHASE 3: Textual Elicitation
    console.log('💬 Fase 3/5: Raccolta Risposte...');
    
    const responses = [];
    for (const persona of personas) {
      // Gestisce sia il nuovo formato modulare che il vecchio fallback
      const hasNewFormat = !persona.psychographics; // Nuovo formato non ha psychographics
      
      // Se ha il nuovo formato, usa direttamente la risposta già generata
      if (hasNewFormat && persona.ssr_response?.textual_response) {
        console.log(`  ✅ ${persona.respondent_id} - Usando risposta da architettura modulare`);
        responses.push({ persona, text: persona.ssr_response.textual_response });
        continue;
      }
      
      const systemPrompt = `Sei ${persona.demographics.profession?.toLowerCase() || 'lavoratore'}, ${persona.demographics.gender === 'M' ? 'uomo' : 'donna'} di ${persona.demographics.age} anni che vive a ${persona.demographics.location} in ${persona.demographics.region || 'Italia'}.

PROFILO ITALIANO COMPLETO:
- Area geografica: ${persona.demographics.area_type} (${persona.demographics.region})
- Istruzione: ${persona.demographics.education}
- Status economico: ${persona.demographics.income_level || persona.demographics.income}
${hasNewFormat ? 
  `- Stile comunicativo: ${persona.demographics.tone_of_voice}
- Segment comportamentale: ${persona.ssr_response?.segment || 'neutrale'}` : 
  `- Valori: ${persona.psychographics.values ? (Array.isArray(persona.psychographics.values) ? persona.psychographics.values.join(', ') : persona.psychographics.values) : 'qualità, convenienza'}
- Personalità: ${persona.psychographics.personality ? (Array.isArray(persona.psychographics.personality) ? persona.psychographics.personality.join(', ') : persona.psychographics.personality) : 'pratico'}
- Atteggiamento verso brand: ${persona.psychographics.attitude_toward_brands}
- Come fai acquisti: ${persona.psychographics.purchase_behavior}
- Stile comunicativo: ${persona.psychographics.tone_of_voice}`
}

Rispondi SEMPRE come italiano del ${persona.demographics.region}, con il tuo stile ${hasNewFormat ? persona.demographics.tone_of_voice : persona.psychographics.tone_of_voice} e la tua personalità, in lingua ${language}.`;
      
      let userPrompt = `Ti mostro questo prodotto. Domanda: "${question}". 
Rispondi da italiano con il tuo stile ${hasNewFormat ? persona.demographics.tone_of_voice : persona.psychographics.tone_of_voice} in 2-3 frasi.
Se vivi in area urbana sarai più digitale e innovativo. Se rurale più tradizionale.
Se hai reddito basso sarai attento al prezzo. Se scettico verso i brand, esprimi dubbi.
Se hai attitude_toward_brands "critico_rifiuto" o tone_of_voice "critico_negativo", rifiuta attivamente il prodotto con motivazioni specifiche e disinteresse totale.
Comportati coerentemente con la tua area geografica e status sociale.`;
      
      if (base64Image) {
        // Per OpenAI con immagini, usa GPT-4 Vision
        userPrompt = `[IMMAGINE PRODOTTO ALLEGATA] ${userPrompt}`;
      } else {
        userPrompt = `Descrizione Prodotto: ${productDescription}\n\n${userPrompt}`;
      }

      try {
        console.log(`  Processando risposta ${persona.respondent_id}...`);
        const responseText = await callOpenAI([
          { role: 'user', content: userPrompt }
        ], systemPrompt);
        responses.push({ persona, text: responseText });
        console.log(`  ✅ ${persona.respondent_id} completato`);
      } catch (error) {
        console.error(`❌ Errore risposta per ${persona.respondent_id}:`, error.message);
        responses.push({ persona, text: "Prodotto interessante, ma devo valutare meglio." });
      }
    }

    // PHASE 4: SSR Calculation
    console.log('🧮 Fase 4/5: Calcolo Ratings SSR...');
    
    const ratedResponses = [];
    for (const { persona, text } of responses) {
      try {
        const responseEmbedding = await getEmbedding(text);
        const { probabilities, expectedRating } = calculateSSR(responseEmbedding, anchorEmbeddings);
        // Usa la storia già generata durante batch creation (se presente)
        let personaSummary = persona.persona_summary;
        
        // Se non presente nel profilo, prova a recuperarla dal database
        if (!personaSummary && dbManager.isInitialized && studyId && persona.respondent_id) {
          try {
            const cachedProfile = await dbManager.findProfile(persona.respondent_id, studyId);
            personaSummary = cachedProfile?.persona_summary;
          } catch (error) {
            // Ignora errori di recupero storia, continua senza
            console.warn(`⚠️ Impossibile recuperare storia per ${persona.respondent_id}:`, error.message);
          }
        }

        ratedResponses.push({ 
          ...persona, 
          response_text: text, 
          ssr_ratings: probabilities, 
          expected_rating: expectedRating,
          persona_summary: personaSummary || 'Storia non disponibile' // ⚡ Includi storia pre-generata
        });
      } catch (error) {
        console.error(`Errore SSR per ${persona.respondent_id}:`, error);
        // Fallback rating
        // Usa la storia già generata durante batch creation anche per fallback
        let personaSummary = persona.persona_summary;
        
        // Se non presente nel profilo, prova a recuperarla dal database
        if (!personaSummary && dbManager.isInitialized && studyId && persona.respondent_id) {
          try {
            const cachedProfile = await dbManager.findProfile(persona.respondent_id, studyId);
            personaSummary = cachedProfile?.persona_summary;
          } catch (error) {
            // Ignora errori di recupero storia, continua senza
            console.warn(`⚠️ Impossibile recuperare storia per ${persona.respondent_id}:`, error.message);
          }
        }

        ratedResponses.push({
          ...persona,
          response_text: text,
          ssr_ratings: [0.2, 0.2, 0.2, 0.2, 0.2],
          expected_rating: 3.0,
          persona_summary: personaSummary || 'Storia non disponibile' // ⚡ Includi storia pre-generata
        });
      }
    }

    // PHASE 5: Final Analysis
    console.log('📈 Fase 5/5: Analisi Finale e Insights...');
    
    const allResponsesText = ratedResponses.map(r => 
      `Rating: ${r.expected_rating.toFixed(2)}, Risposta: "${r.response_text}"`
    ).join('\n');
    
    const finalAnalysisPrompt = `Date le seguenti ${ratedResponses.length} risposte di consumatori a un prodotto:
${allResponsesText}

Esegui un'analisi qualitativa per imprenditori e genera un sommario business-oriented.
Restituisci ESCLUSIVAMENTE un oggetto JSON con questa struttura:
{
  "insights": {
    "strengths": ["string (max 3 punti chiari per business)"],
    "barriers": ["string (max 3 ostacoli concreti)"],
    "recommendations": ["string (max 3 azioni strategiche)"]
  },
  "themes": {
    "pro": ["string (max 5 temi ordinati per importanza)"],
    "con": ["string (max 5 temi ordinati per criticità)"]
  },
  "archetypes": [
    { "name": "string (nome accattivante)", "percentage": 40, "characteristics": ["string"], "avg_rating": 4.2 },
    { "name": "string (nome accattivante)", "percentage": 35, "characteristics": ["string"], "avg_rating": 3.1 },
    { "name": "string (nome accattivante)", "percentage": 25, "characteristics": ["string"], "avg_rating": 2.8 }
  ],
  "action_plan": {
    "quick_wins": ["azione concreta 1-2 settimane", "azione concreta 1-2 settimane"],
    "medium_term": ["azione 1-3 mesi", "azione 1-3 mesi"],
    "top_priority": "azione più importante basata sui risultati"
  }
}`;

    let qualitativeAnalysis;
    try {
      const finalAnalysisResponse = await callOpenAI([
        { role: 'user', content: finalAnalysisPrompt }
      ]);
      qualitativeAnalysis = JSON.parse(finalAnalysisResponse.replace(/```json|```/g, ''));
    } catch (error) {
      console.error('Errore analisi finale:', error);
      
      // Calcola archetipi da segmenti reali delle personas
      const segmentStats = calculateSegmentStatistics(ratedResponses);
      
      // Fallback analysis con segmenti reali
      qualitativeAnalysis = {
        insights: {
          strengths: ["Prodotto innovativo", "Buona qualità percepita"],
          barriers: ["Prezzo elevato", "Scarsa conoscenza del brand"],
          recommendations: ["Migliorare comunicazione", "Strategia pricing"]
        },
        themes: {
          pro: ["qualità", "innovazione"],
          con: ["prezzo", "diffidenza"]
        },
        archetypes: segmentStats.archetypes,
        action_plan: {
          quick_wins: ["Testare con clienti reali", "Rivedere strategia prezzo"],
          medium_term: ["Condurre focus group", "Migliorare comunicazione benefici"],
          top_priority: "Comprendere le reali barriere di prezzo e benefici percepiti"
        }
      };
    }

    // Calculate final metrics and prepare response
    const metrics = calculateQuantitativeMetrics(ratedResponses);
    
    const finalResult = {
      rawData: ratedResponses,
      qualitativeData: qualitativeAnalysis,
      // Compatibility with original format
      purchase_intent_mean: metrics.mean,
      distribution: metrics.distribution,
      top_reasons_pro: qualitativeAnalysis.themes.pro,
      top_reasons_con: qualitativeAnalysis.themes.con,
      archetypes: qualitativeAnalysis.archetypes.map(arch => ({
        name: arch.name,
        incidence: arch.percentage,
        rating: arch.avg_rating,
        desc: arch.characteristics.join(', ')
      }))
    };

    // Finalizza studio nel database
    if (dbManager.isInitialized && studyId) {
      try {
        const hitRatio = (cacheStats.hits + cacheStats.misses) > 0 ? 
          cacheStats.hits / (cacheStats.hits + cacheStats.misses) : 0;
        
        await dbManager.completeStudy(
          studyId, 
          finalResult.purchase_intent_mean, 
          Math.sqrt(finalResult.variance), 
          hitRatio,
          personas.length
        );
      } catch (error) {
        console.warn('⚠️ Errore finalizzazione studio:', error.message);
      }
    }

    console.log('🎯 Simulazione completata con successo');
    console.log(`📈 Intent medio: ${finalResult.purchase_intent_mean.toFixed(2)}`);
    console.log(`👥 Archetipi generati: ${finalResult.archetypes.length}`);

    // Finalizza studio nel database (con variabili corrette)
    try {
      const hitRatio = (cacheStats.hits + cacheStats.misses) > 0 ? 
        cacheStats.hits / (cacheStats.hits + cacheStats.misses) : 0;
      
      await dbManager.finalizeStudy(
        studyId, 
        finalResult, 
        finalResult.purchase_intent_mean, 
        metrics.stdDev || 0, 
        hitRatio, 
        personas.length
      );
    } catch (error) {
      console.warn('⚠️ Errore finalizzazione studio:', error.message);
    }

    // Build population universe demographics summary
    function buildPopulationUniverse(profiles) {
      const universe = { age_groups: {}, gender: {}, income: {}, region: {} };
      for (const profile of profiles) {
        const d = profile.demographics || {};
        const age = parseInt(d.age || d.eta || 0);
        const ageKey = age < 25 ? '18-24' : age < 35 ? '25-34' : age < 45 ? '35-44' :
                       age < 55 ? '45-54' : age < 65 ? '55-64' : '65+';
        universe.age_groups[ageKey] = (universe.age_groups[ageKey] || 0) + 1;
        const gender = d.gender || d.genere || 'N/D';
        universe.gender[gender] = (universe.gender[gender] || 0) + 1;
        const income = d.income_level || d.income || d.reddito || 'N/D';
        universe.income[income] = (universe.income[income] || 0) + 1;
        const region = d.region || d.regione || d.area || 'N/D';
        universe.region[region] = (universe.region[region] || 0) + 1;
      }
      return universe;
    }

    finalResult.population_universe = buildPopulationUniverse(ratedResponses);

    res.json(finalResult);

  } catch (error) {
    console.error('❌ Errore durante la simulazione:', error.message);
    
    if (error.message.includes('API_KEY') || error.code === 'invalid_api_key') {
      return res.status(401).json({
        error: 'Chiave API OpenAI non valida. Verifica la configurazione.'
      });
    }
    
    if (error.code === 'insufficient_quota') {
      return res.status(402).json({
        error: 'Quota API OpenAI esaurita. Verifica il tuo account.'
      });
    }

    res.status(500).json({
      error: 'Errore interno del server durante la simulazione',
      details: error.message
    });
  }
});

// Endpoint per statistiche cache
app.get('/api/cache/stats', async (req, res) => {
  try {
    const dbManager = getDatabaseManager();
    
    if (!dbManager.isInitialized) {
      return res.status(503).json({
        error: 'Database cache non inizializzato'
      });
    }

    const stats = await dbManager.getCacheStatistics();
    
    res.json({
      cache_enabled: true,
      statistics: stats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Errore recupero statistiche cache:', error.message);
    res.status(500).json({
      error: 'Errore interno durante recupero statistiche',
      details: error.message
    });
  }
});

// Endpoint per cleanup manuale cache
app.post('/api/cache/cleanup', async (req, res) => {
  try {
    const dbManager = getDatabaseManager();
    
    if (!dbManager.isInitialized) {
      return res.status(503).json({
        error: 'Database cache non inizializzato'
      });
    }

    const { daysOld = 30, maxProfiles = 5000 } = req.body;
    const deletedCount = await dbManager.cleanupCache(daysOld, maxProfiles);
    
    res.json({
      success: true,
      deleted_profiles: deletedCount,
      cleanup_criteria: {
        older_than_days: daysOld,
        max_profiles_kept: maxProfiles
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Errore cleanup cache:', error.message);
    res.status(500).json({
      error: 'Errore interno durante cleanup',
      details: error.message
    });
  }
});

// 🎯 FUNZIONI DI SUPPORTO PER GENERAZIONE STORIA DURANTE CREAZIONE
async function generatePersonaStoryForProfile(profileData, studyId) {
  const age = profileData.demographics.age || 'Unknown';
  const gender = profileData.demographics.gender === 'M' ? 'Maschio' : 
                 profileData.demographics.gender === 'F' ? 'Femmina' : 'Non specificato';
  const location = profileData.demographics.region || 
                  profileData.demographics.location || 
                  profileData.demographics.city || 'Italia';
  const education = profileData.demographics.education || 'Non specificata';
  const income = profileData.demographics.income_level || 
                 profileData.demographics.income || 'Non specificato';
  const responseText = profileData.ssr_response?.textual_response || 'Nessuna risposta';
  const segment = profileData.ssr_response?.segment || 'Sconosciuto';

  // Generate persona story using AI with Italian prompt
  const personaPrompt = `Crea una breve storia narrativa (2-3 frasi) per questo profilo sintetico di ricerca di mercato:

Dati del profilo:
- Età: ${age}
- Genere: ${gender}
- Città: ${location}
- Educazione: ${education}
- Livello di reddito: ${income}
- Segmento: ${segment}
- Risposta al prodotto/servizio: "${responseText}"

Istruzioni:
1. Inizia sempre con un nome fittizio italiano appropriato per età e genere
2. Inferisci il lavoro/situazione lavorativa da educazione e reddito
3. Inferisci gli interessi personali dalla risposta e dal segmento
4. La storia deve essere in italiano, realistica e coinvolgente
5. Massimo 2-3 frasi che rendano il profilo memorabile e umano
6. Usa un tono narrativo che aiuti a comprendere le motivazioni del consumatore

Esempio di formato: "Marco, 35 anni, è un ingegnere informatico di Milano che..."`;

  try {
    const personaStory = await callOpenAI([
      { role: 'user', content: personaPrompt }
    ]);
    
    return {
      success: true,
      personaStory: personaStory,
      aiGenerated: true,
      method: 'openai',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    throw new Error(`Errore generazione persona story: ${error.message}`);
  }
}

function generateFallbackPersonaStory(profileData) {
  const age = profileData.demographics.age || 'sconosciuta';
  const gender = profileData.demographics.gender === 'M' ? 'Maschio' : 
                 profileData.demographics.gender === 'F' ? 'Femmina' : 'Non specificato';
  const location = profileData.demographics.region || 
                  profileData.demographics.location || 'Italia';
  const segment = profileData.ssr_response?.segment || 'consumatore';

  // Nomi italiani appropriati
  const maleNames = ['Marco', 'Giuseppe', 'Antonio', 'Francesco', 'Alessandro', 'Andrea', 'Matteo', 'Lorenzo', 'Luca', 'Paolo'];
  const femaleNames = ['Maria', 'Anna', 'Giulia', 'Elena', 'Francesca', 'Chiara', 'Laura', 'Sara', 'Alessandra', 'Valentina'];
  
  const defaultName = gender === 'Femmina' ? 
    femaleNames[Math.floor(Math.random() * femaleNames.length)] :
    maleNames[Math.floor(Math.random() * maleNames.length)];

  const ageGroup = parseInt(age) > 50 ? 'esperto/a' : 'dinamico/a';
  
  return `${defaultName} è un/a consumatore/consumatrice ${ageGroup} di ${location} che rappresenta il segmento ${segment}. ` +
         `Con un approccio riflessivo alle decisioni di acquisto, valuta attentamente prodotti e servizi in base alle proprie esigenze. ` +
         `La sua esperienza e i suoi valori influenzano significativamente le scelte di consumo.`;
}

// Endpoint per generare persona story
app.post('/api/generate-persona-story', async (req, res) => {
  try {
    console.log('🤖 Richiesta generazione persona story:', req.body);
    
    const { profileData, studyId } = req.body;
    
    if (!profileData || !studyId) {
      return res.status(400).json({
        error: 'Profile data e study ID sono richiesti'
      });
    }

    const dbManager = getDatabaseManager();
    
    // Check if we already have a persona story in cache
    if (dbManager.isInitialized) {
      try {
        const cachedProfile = await dbManager.findProfile(profileData.id, studyId);
        if (cachedProfile && cachedProfile.persona_summary) {
          console.log('📋 Persona story trovata in cache (pre-generata)');
          return res.json({
            success: true,
            personaStory: cachedProfile.persona_summary,
            cached: true,
            aiGenerated: true, // Assume che le storie in cache siano state generate dall'AI
            method: 'pre-generated', // ⚡ Indica che era pre-generata
            timestamp: new Date().toISOString()
          });
        }
      } catch (cacheError) {
        console.warn('⚠️ Errore accesso cache per persona story:', cacheError.message);
      }
    }
    
    // Prepara i dati per il prompt AI
    const age = profileData.demographics.age || 'Unknown';
    const gender = profileData.demographics.gender === 'M' ? 'Maschio' : 
                   profileData.demographics.gender === 'F' ? 'Femmina' : 'Non specificato';
    const location = profileData.demographics.region || 
                    profileData.demographics.location || 
                    profileData.demographics.city || 'Italia';
    const education = profileData.demographics.education || 'Non specificata';
    const income = profileData.demographics.income_level || 
                   profileData.demographics.income || 'Non specificato';
    const responseText = profileData.response || 'Nessuna risposta';
    const segment = profileData.segment || 'Sconosciuto';

    // Generate persona story using AI with Italian prompt
    const personaPrompt = `Crea una breve storia narrativa (2-3 frasi) per questo profilo sintetico di ricerca di mercato:

Dati del profilo:
- Età: ${age}
- Genere: ${gender}
- Città: ${location}
- Educazione: ${education}
- Livello di reddito: ${income}
- Segmento: ${segment}
- Risposta al prodotto/servizio: "${responseText}"

Istruzioni:
1. Inizia sempre con un nome fittizio italiano appropriato per età e genere
2. Inferisci il lavoro/situazione lavorativa da educazione e reddito
3. Inferisci gli interessi personali dalla risposta e dal segmento
4. La storia deve essere in italiano, realistica e coinvolgente
5. Massimo 2-3 frasi che rendano il profilo memorabile e umano
6. Usa un tono narrativo che aiuti a comprendere le motivazioni del consumatore

Esempio di formato: "Marco, 35 anni, è un ingegnere informatico di Milano che..."`;

    console.log('🎯 Generazione persona story in italiano con prompt migliorato...');
    
    let personaStory;
    let isAiGenerated = true;
    
    try {
      console.log('🚀 Tentativo generazione persona story con OpenAI...');
      personaStory = await callOpenAI([
        { role: 'user', content: personaPrompt }
      ]);
      console.log('✅ Persona story generata con successo tramite AI');
    } catch (aiError) {
      console.error('❌ Errore dettagliato generazione AI:', {
        message: aiError.message,
        code: aiError.code,
        type: aiError.type,
        status: aiError.status
      });
      console.warn('⚠️ Errore generazione AI, uso messaggio default:', aiError.message);
      isAiGenerated = false;
      
      // Messaggio generico di default se l'AI fallisce
      const defaultName = gender === 'Maschio' ? 'Marco' : gender === 'Femmina' ? 'Anna' : 'Alex';
      const ageGroup = age && parseInt(age) > 50 ? 'esperto/a' : 'dinamico/a';
      
      personaStory = `${defaultName} è un/a consumatore/consumatrice ${ageGroup} di ${location} che rappresenta il segmento ${segment}. ` +
                    `Con un approccio riflessivo alle decisioni di acquisto, valuta attentamente prodotti e servizi in base alle proprie esigenze. ` +
                    `La sua esperienza e i suoi valori influenzano significativamente le scelte di consumo.`;
      
      console.log('📝 Utilizzato messaggio persona story di default');
    }
    
    // Save to cache if database is available
    if (dbManager.isInitialized) {
      try {
        // Update existing profile or create new cache entry
        const profileToSave = {
          profile_id: profileData.id,
          study_id: studyId,
          persona_summary: personaStory,
          demographics: JSON.stringify(profileData.demographics || {}),
          purchase_intent: parseFloat(profileData.rating || 0),
          segment: profileData.segment || 'Unknown',
          response_text: profileData.response || '',
          created_at: new Date().toISOString()
        };
        
        await dbManager.saveProfile(profileToSave);
        console.log('💾 Persona story salvata in cache');
      } catch (saveError) {
        console.warn('⚠️ Errore salvataggio persona story in cache:', saveError.message);
      }
    }
    
    res.json({
      success: true,
      personaStory: personaStory,
      cached: false,
      aiGenerated: isAiGenerated,
      method: isAiGenerated ? 'openai' : 'fallback',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Errore generazione persona story:', error);
    res.status(500).json({
      error: 'Errore interno durante generazione persona story',
      details: error.message
    });
  }
});

// Endpoint per paginazione profili
app.get('/api/studies/:studyId/profiles', async (req, res) => {
  try {
    const { studyId } = req.params;
    const { page = 1, limit = 10, search = '', gender = '', location = '', segment = '', minAge = '', maxAge = '' } = req.query;
    
    console.log('📄 Richiesta profili paginati:', { studyId, page, limit, search });
    
    // Get study data from session or database
    // For now, we'll use a simple approach with sessionStorage data
    // In a real production app, this should come from database
    
    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;
    
    // This is a simplified version - in production, you'd query the database
    // For now, return pagination metadata for client-side processing
    res.json({
      success: true,
      message: 'Use client-side pagination for now',
      pagination: {
        page: pageNum,
        limit: limitNum,
        offset: offset
      },
      filters: { search, gender, location, segment, minAge, maxAge },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Errore paginazione profili:', error);
    res.status(500).json({
      error: 'Errore interno durante paginazione profili',
      details: error.message
    });
  }
});

// Endpoint di test per persona story
app.post('/api/test-persona-generation', async (req, res) => {
  try {
    const testProfile = {
      id: 'TEST001',
      demographics: {
        age: '35',
        gender: 'M',
        region: 'Milano',
        education: 'Laurea in Ingegneria',
        income_level: 'Medio-alto'
      },
      segment: 'Interessato',
      rating: '4',
      response: 'Il prodotto sembra innovativo e utile per le mie esigenze lavorative. Il prezzo è giusto per la qualità offerta.'
    };
    
    const result = await fetch(`http://localhost:${port}/api/generate-persona-story`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profileData: testProfile,
        studyId: 'TEST_STUDY'
      })
    });
    
    const response = await result.json();
    
    res.json({
      test: 'persona-generation',
      success: result.ok,
      result: response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      test: 'persona-generation',
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Endpoint di test
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Endpoint per informazioni API
app.get('/api/info', (req, res) => {
  const dbManager = getDatabaseManager();
  
  res.json({
    service: 'SimuPoll AI Backend',
    version: '1.0.0',
    features: {
      ai_personas: 'Generazione profili sintetici con OpenAI',
      evidence_based: 'Sistema bassu su ricerca scientifica (Maier et al. 2025)',
      market_support: ['Italia (20 regioni)', 'USA (evidence-based)'],
      sector_specialization: ['Farmacia (auto-detection)', 'General'],
      cache_system: dbManager.isInitialized ? 'Enabled (SQLite)' : 'Disabled'
    },
    endpoints: {
      'POST /api/simulate': 'Genera simulazione sondaggio con AI personas',
      'GET /api/health': 'Controllo stato servizio',
      'GET /api/info': 'Informazioni API e features',
      'GET /api/cache/stats': 'Statistiche cache profili (se abilitata)',
      'POST /api/cache/cleanup': 'Pulizia manuale cache'
    },
    required_env: ['OPENAI_API_KEY'],
    optional_env: ['PORT', 'OPENAI_MODEL', 'MAX_TOKENS'],
    database: {
      enabled: dbManager.isInitialized,
      type: dbManager.isInitialized ? 'SQLite' : 'None',
      features: dbManager.isInitialized ? [
        'Profili sintetici cache',
        'Studio metadata tracking', 
        'Performance analytics',
        'Automatic cleanup'
      ] : []
    }
  });
});

// Inizializzazione database
async function initializeDatabase() {
  try {
    const dbManager = getDatabaseManager();
    await dbManager.initialize();
    console.log('✅ Database cache profili inizializzato');
    
    // Cleanup automatico all'avvio (profili più vecchi di 30 giorni)
    await dbManager.cleanupCache(30, 5000);
  } catch (error) {
    console.error('❌ Errore inizializzazione database:', error.message);
    console.log('⚠️  Il server continuerà senza cache persistente');
  }
}

// 🆕 NUOVO: Endpoint per recuperare dati studio dal database
app.get('/api/studies/:studyId', async (req, res) => {
  try {
    const { studyId } = req.params;
    console.log(`📊 Richiesta dati studio: ${studyId}`);
    
    const dbManager = getDatabaseManager();
    if (!dbManager.isInitialized) {
      return res.status(500).json({
        success: false,
        error: 'Database non inizializzato'
      });
    }

    const studyData = await dbManager.getStudyData(studyId);
    
    if (!studyData) {
      return res.status(404).json({
        success: false,
        error: 'Studio non trovato'
      });
    }

    console.log(`✅ Studio trovato: ${studyData.productDescription} (${studyData.reportData.rawData.length} profili)`);
    
    res.json({
      success: true,
      data: studyData
    });

  } catch (error) {
    console.error('❌ Errore recupero studio:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 🆕 NUOVO: Endpoint per lista tutti gli studi
app.get('/api/studies', async (req, res) => {
  try {
    console.log('📋 Richiesta lista studi');
    
    const dbManager = getDatabaseManager();
    if (!dbManager.isInitialized) {
      return res.status(500).json({
        success: false,
        error: 'Database non inizializzato'
      });
    }

    const studies = await dbManager.getAllStudies();
    
    console.log(`✅ Trovati ${studies.length} studi`);
    
    res.json({
      success: true,
      studies: studies
    });

  } catch (error) {
    console.error('❌ Errore recupero lista studi:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Keep these handlers after every application route so valid endpoints are
// never intercepted by the fallback middleware.
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint non trovato',
    available_endpoints: [
      '/api/simulate',
      '/api/health',
      '/api/info',
      '/api/cache/stats',
      '/api/cache/cleanup',
      '/api/studies',
      '/api/studies/:studyId'
    ]
  });
});

app.use((error, req, res, next) => {
  console.error('❌ Errore non gestito:', error);
  res.status(error.status || 500).json({
    error: error.status === 403 ? 'Origin non autorizzata da CORS' : 'Errore interno del server',
    ...(error.status ? {} : { message: error.message })
  });
});

// Avvio server
app.listen(port, async () => {
  console.log('\n🚀 ===== SimuPoll AI Backend =====');
  console.log(`🌐 Server avviato su: http://localhost:${port}`);
  console.log(`📡 Endpoint principale: http://localhost:${port}/api/simulate`);
  console.log(`🔧 Health check: http://localhost:${port}/api/health`);
  console.log(`ℹ️  Info API: http://localhost:${port}/api/info`);
  
  // Controllo configurazione
  if (!process.env.OPENAI_API_KEY) {
    console.log('\n⚠️  ATTENZIONE: OPENAI_API_KEY non configurata!');
    console.log('   Copia .env.example in .env e inserisci la tua API key OpenAI');
  } else {
    console.log('\n✅ Configurazione OpenAI OK');
  }
  
  // Inizializza database cache
  await initializeDatabase();
  
  console.log('\n📋 Pronto per ricevere richieste di simulazione...\n');
});
