// ============================================
// TRANSLATIONS - Supporto multilingue (IT/EN)
// ============================================

const translations = {
  it: {
    // ==================== HEADER COMUNE ====================
    'header.language': 'Lingua',
    'header.italian': 'Italiano',
    'header.english': 'English',

    // ==================== SIMUPOLL (index.html) ====================
    'app.title': 'SimuPoll - Applicazione Completa',
    'app.subtitle': 'Simulatore di Sondaggi Alimentato da IA',
    'app.back_to_home': '← Torna a Home',

    // Navigation
    'nav.simupoll': 'SimuPoll',

    // Main Section - Hero
    'hero.title': 'Scopri i Veri Sentimenti del Tuo Prodotto',
    'hero.subtitle': 'Simula sondaggi realistici con Intelligenza Artificiale per ottenere feedback autentici prima del lancio',
    'hero.cta': '🚀 Inizia la Simulazione',
    'hero.features_title': 'Caratteristiche Principali',

    // Features
    'feature.ai': '🤖 Intelligenza Artificiale',
    'feature.ai_desc': 'Personas sintetiche generate con IA GPT-4',
    'feature.realistic': '📊 Risultati Realistici',
    'feature.realistic_desc': 'Simulazioni basate su dati demografici reali',
    'feature.quick': '⚡ Veloce e Efficiente',
    'feature.quick_desc': 'Ottieni risultati in pochi minuti',
    'feature.export': '📥 Export Dati',
    'feature.export_desc': 'Scarica report in Excel con analisi approfondita',

    // Upload Section
    'upload.title': 'Step 1: Carica Immagine Prodotto',
    'upload.subtitle': 'Seleziona un\'immagine del tuo prodotto',
    'upload.drag': 'Trascina qui oppure clicca per selezionare',
    'upload.formats': 'Formati supportati: JPG, PNG, WebP',
    'upload.max_size': 'Massimo 10MB',
    'upload.success': '✓ Immagine caricata',
    'upload.error': '✗ Errore nel caricamento',

    // Description Section
    'description.title': 'Step 2: Descrizione Prodotto',
    'description.label': 'Descrivi il tuo prodotto',
    'description.placeholder': 'Es: Smartphone con fotocamera da 108MP, batteria 5000mAh, design premium in titanio...',
    'description.required': 'La descrizione è obbligatoria',
    'description.min_length': 'Minimo 50 caratteri',

    // Market Selection
    'market.title': 'Step 3: Seleziona il Mercato',
    'market.label': 'Scegli il mercato geografico',
    'market.italy': '🇮🇹 Italia',
    'market.uk': '🇬🇧 Regno Unito',
    'market.usa': '🇺🇸 Stati Uniti',
    'market.selected': 'Selezionato',
    'market.required': 'Seleziona un mercato',

    // Respondent Count
    'respondents.title': 'Step 4: Numero di Respondenti',
    'respondents.label': 'Quanti sondaggi sintetici vuoi generare?',
    'respondents.min': '10 Rispondenti',
    'respondents.max': '1000 Rispondenti',
    'respondents.selected': 'Respondenti',
    'respondents.cost': 'Costo stimato:',

    // Buttons
    'btn.start_simulation': '🚀 Avvia Simulazione',
    'btn.loading': '⏳ Simulazione in Corso...',
    'btn.next': 'Avanti →',
    'btn.previous': '← Precedente',
    'btn.download_excel': '📊 Scarica Report Excel',
    'btn.download_csv': '📋 Scarica CSV',
    'btn.close': 'Chiudi',
    'btn.try_again': 'Riprova',

    // Results
    'results.title': 'Risultati Simulazione 🎉',
    'results.subtitle': 'Analisi completa dei dati raccolti',
    'results.respondents': 'Respondenti Simulati',
    'results.average_rating': 'Rating Medio',
    'results.satisfaction': 'Livello di Soddisfazione',
    'results.key_themes': 'Temi Chiave',
    'results.positive': 'Positivi',
    'results.negative': 'Negativi',
    'results.improvement': 'Miglioramenti Suggeriti',
    'results.archetypal_analysis': 'Analisi Archetipale',
    'results.personas_breakdown': 'Breakdown Personas',
    'results.demographic': 'Demografica',
    'results.psychographic': 'Psicografica',

    // Loading States
    'loading.generating_personas': 'Generazione personas sintetiche...',
    'loading.analyzing_data': 'Analisi dei dati...',
    'loading.generating_report': 'Generazione report...',
    'loading.please_wait': 'Attendere prego...',

    // Errors
    'error.upload_failed': 'Errore nel caricamento dell\'immagine',
    'error.api_error': 'Errore nel contattare il server',
    'error.invalid_format': 'Formato file non supportato',
    'error.file_too_large': 'File troppo grande',
    'error.simulation_failed': 'Simulazione fallita',

    // ==================== SIMUPOLITICS (political.html) ====================
    'political.app_title': 'SimuPolitics - Simulazioni Elettorali AI',
    'political.subtitle': 'Simulazioni Elettorali AI',
    'political.back_to_simupoll': '← Torna a SimuPoll',

    // Progress
    'political.progress': 'Progresso',
    'political.step_of': 'Passo {{current}} di {{total}}',

    // Step 1: Election Type
    'political.step1.title': 'Tipo di Elezione',
    'political.step1.subtitle': 'Seleziona il tipo di consultazione elettorale da simulare',
    'political.election.national': '🏛️ Elezioni Politiche Nazionali',
    'political.election.national_desc': 'Parlamento italiano - Camera e Senato',
    'political.election.regional': '🏢 Elezioni Regionali',
    'political.election.regional_desc': 'Presidenti di Regione e Consigli Regionali',
    'political.election.municipal': '🏪 Elezioni Comunali',
    'political.election.municipal_desc': 'Sindaci e Consigli Comunali • Coming Soon',
    'political.region_selection': 'Seleziona Regione',
    'political.region_choose': 'Scegli una regione...',
    'political.regions.lombardia': 'Lombardia',
    'political.regions.lazio': 'Lazio',
    'political.regions.campania': 'Campania',
    'political.regions.veneto': 'Veneto',
    'political.regions.sicilia': 'Sicilia',

    // Step 2: Electoral Context
    'political.step2.title': 'Contesto Elettorale',
    'political.step2.subtitle': 'Definisci il panorama politico e il momento storico',
    'political.year.label': 'Anno Elezione',
    'political.context.label': 'Contesto Politico',
    'political.context.placeholder': 'Es: Clima post-pandemia, focus su economia e sicurezza. Crescente preoccupazione per inflazione e costo della vita. Temi ambientali sempre più rilevanti tra i giovani...',
    'political.characters_remaining': '{{count}}/500 caratteri',

    // Step 3: Political Parties
    'political.step3.title': 'Partiti Politici',
    'political.step3.subtitle': 'Seleziona i partiti che partecipano al sondaggio elettorale',
    'political.step3.description': 'Gli elettori sintetici dovranno scegliere per quale partito voterebbero se ci fossero le elezioni oggi',
    'political.parties_selected': 'Partiti selezionati',
    'political.select_all': 'Seleziona tutti',
    'political.deselect_all': 'Deseleziona tutti',
    'political.min_parties': 'Minimo 2 partiti richiesti',

    // Party Groups
    'political.group.center_right': '🇮🇹 Centrodestra',
    'political.group.center_left': '🌹 Centrosinistra',
    'political.group.movements': '⭐ Centro e Movimenti',
    'political.group.other': '🏛️ Altri Partiti',

    // Parties
    'political.party.fdi': 'Fratelli d\'Italia',
    'political.party.fdi_leader': 'Giorgia Meloni • Centro-destra',
    'political.party.lega': 'Lega',
    'political.party.lega_leader': 'Matteo Salvini • Centro-destra',
    'political.party.forza_italia': 'Forza Italia',
    'political.party.forza_italia_leader': 'Antonio Tajani • Centro-destra',
    'political.party.noi_moderati': 'Noi Moderati',
    'political.party.noi_moderati_leader': 'Maurizio Lupi • Centro-destra',
    'political.party.pd': 'Partito Democratico',
    'political.party.pd_leader': 'Elly Schlein • Centro-sinistra',
    'political.party.green_left': 'Alleanza Verdi-Sinistra',
    'political.party.green_left_leader': 'Bonelli/Fratoianni • Sinistra',
    'political.party.europa': '+Europa',
    'political.party.europa_leader': 'Emma Bonino • Centro',
    'political.party.m5s': 'Movimento 5 Stelle',
    'political.party.m5s_leader': 'Giuseppe Conte • Movimento',
    'political.party.azione': 'Azione',
    'political.party.azione_leader': 'Carlo Calenda • Centro',
    'political.party.italia_viva': 'Italia Viva',
    'political.party.italia_viva_leader': 'Matteo Renzi • Centro',
    'political.party.other': 'Altro Partito',
    'political.party.other_leader': 'Partiti minori • Vario',

    // Abstention
    'political.include_abstention': 'Includi opzioni di non voto',
    'political.abstention_options': '• Non voto / Astensione<br>• Scheda bianca<br>• Indeciso',

    // Step 4: Simulation Parameters
    'political.step4.title': 'Parametri di Simulazione',
    'political.step4.subtitle': 'Configura i dettagli tecnici della simulazione',
    'political.voters.label': 'Numero Elettori Sintetici',
    'political.voters_text': 'Elettori',
    'political.voters_cost': 'Costo stimato:',
    'political.include_undecided': 'Includi elettori indecisi',
    'political.undecided_desc': 'Gli indecisi possono astenersi o votare scheda bianca',
    'political.age_distribution': 'Distribuzione Età',
    'political.age_auto': 'Automatica (basata su dati demografici reali)',
    'political.age_custom': 'Personalizzata',
    'political.age_18_35': '18-35 anni',
    'political.age_36_55': '36-55 anni',
    'political.age_55_plus': '55+ anni',
    'political.age_total': 'Totale',

    // Form Buttons
    'political.btn.next': 'Avanti →',
    'political.btn.previous': '← Precedente',
    'political.btn.submit': '🚀 Avvia Simulazione',

    // Validation
    'political.validation.election_type': 'Seleziona il tipo di elezione',
    'political.validation.region': 'Seleziona una regione',
    'political.validation.context_length': 'Il contesto politico deve essere di almeno 50 caratteri',
    'political.validation.min_parties': 'Seleziona almeno 2 partiti per il sondaggio',

    // Results
    'political.results.title': 'Simulazione Completata!',
    'political.results.subtitle': 'I risultati sono pronti per il download',
    'political.results.simulated_voters': 'Elettori simulati',
    'political.results.breakdown': 'Il report Excel completo include breakdown demografico, profili elettori e analisi dettagliata',
    'political.results.download_excel': '📊 Scarica Report Excel',

    // Loading
    'political.loading.title': 'Simulazione in Corso...',
    'political.loading.generating_voters': 'Generazione elettori sintetici...',
    'political.loading.demographics': 'Configurazione profili demografici...',
    'political.loading.preferences': 'Simulazione preferenze elettorali...',
    'political.loading.results': 'Calcolo risultati...',
    'political.loading.report': 'Generazione report Excel...',

    // Errors
    'political.error.simulation': 'Errore durante la simulazione',
    'political.error.invalid_format': 'Formato risultati non valido',
    'political.error.parsing': 'Errore nel parsing dei risultati',
  },

  en: {
    // ==================== COMMON HEADER ====================
    'header.language': 'Language',
    'header.italian': 'Italiano',
    'header.english': 'English',

    // ==================== SIMUPOLL (index.html) ====================
    'app.title': 'SimuPoll - Complete Application',
    'app.subtitle': 'AI-Powered Survey Simulator',
    'app.back_to_home': '← Back to Home',

    // Navigation
    'nav.simupoll': 'SimuPoll',

    // Main Section - Hero
    'hero.title': 'Discover the True Feelings About Your Product',
    'hero.subtitle': 'Simulate realistic surveys with Artificial Intelligence to get authentic feedback before launch',
    'hero.cta': '🚀 Start Simulation',
    'hero.features_title': 'Key Features',

    // Features
    'feature.ai': '🤖 Artificial Intelligence',
    'feature.ai_desc': 'Synthetic personas generated with GPT-4 AI',
    'feature.realistic': '📊 Realistic Results',
    'feature.realistic_desc': 'Simulations based on real demographic data',
    'feature.quick': '⚡ Fast and Efficient',
    'feature.quick_desc': 'Get results in minutes',
    'feature.export': '📥 Data Export',
    'feature.export_desc': 'Download reports in Excel with in-depth analysis',

    // Upload Section
    'upload.title': 'Step 1: Upload Product Image',
    'upload.subtitle': 'Select an image of your product',
    'upload.drag': 'Drag here or click to select',
    'upload.formats': 'Supported formats: JPG, PNG, WebP',
    'upload.max_size': 'Maximum 10MB',
    'upload.success': '✓ Image uploaded',
    'upload.error': '✗ Upload error',

    // Description Section
    'description.title': 'Step 2: Product Description',
    'description.label': 'Describe your product',
    'description.placeholder': 'Ex: Smartphone with 108MP camera, 5000mAh battery, premium titanium design...',
    'description.required': 'Description is required',
    'description.min_length': 'Minimum 50 characters',

    // Market Selection
    'market.title': 'Step 3: Select Market',
    'market.label': 'Choose the geographic market',
    'market.italy': '🇮🇹 Italy',
    'market.uk': '🇬🇧 United Kingdom',
    'market.usa': '🇺🇸 United States',
    'market.selected': 'Selected',
    'market.required': 'Select a market',

    // Respondent Count
    'respondents.title': 'Step 4: Number of Respondents',
    'respondents.label': 'How many synthetic surveys do you want to generate?',
    'respondents.min': '10 Respondents',
    'respondents.max': '1000 Respondents',
    'respondents.selected': 'Respondents',
    'respondents.cost': 'Estimated cost:',

    // Buttons
    'btn.start_simulation': '🚀 Start Simulation',
    'btn.loading': '⏳ Simulation in Progress...',
    'btn.next': 'Next →',
    'btn.previous': '← Previous',
    'btn.download_excel': '📊 Download Excel Report',
    'btn.download_csv': '📋 Download CSV',
    'btn.close': 'Close',
    'btn.try_again': 'Try Again',

    // Results
    'results.title': 'Simulation Results 🎉',
    'results.subtitle': 'Complete data analysis',
    'results.respondents': 'Simulated Respondents',
    'results.average_rating': 'Average Rating',
    'results.satisfaction': 'Satisfaction Level',
    'results.key_themes': 'Key Themes',
    'results.positive': 'Positive',
    'results.negative': 'Negative',
    'results.improvement': 'Suggested Improvements',
    'results.archetypal_analysis': 'Archetypal Analysis',
    'results.personas_breakdown': 'Personas Breakdown',
    'results.demographic': 'Demographic',
    'results.psychographic': 'Psychographic',

    // Loading States
    'loading.generating_personas': 'Generating synthetic personas...',
    'loading.analyzing_data': 'Analyzing data...',
    'loading.generating_report': 'Generating report...',
    'loading.please_wait': 'Please wait...',

    // Errors
    'error.upload_failed': 'Image upload failed',
    'error.api_error': 'Server connection error',
    'error.invalid_format': 'Unsupported file format',
    'error.file_too_large': 'File too large',
    'error.simulation_failed': 'Simulation failed',

    // ==================== SIMUPOLITICS (political.html) ====================
    'political.app_title': 'SimuPolitics - Electoral Simulations AI',
    'political.subtitle': 'Electoral Simulations AI',
    'political.back_to_simupoll': '← Back to SimuPoll',

    // Progress
    'political.progress': 'Progress',
    'political.step_of': 'Step {{current}} of {{total}}',

    // Step 1: Election Type
    'political.step1.title': 'Election Type',
    'political.step1.subtitle': 'Select the type of electoral consultation to simulate',
    'political.election.national': '🏛️ National Political Elections',
    'political.election.national_desc': 'Italian Parliament - Chamber and Senate',
    'political.election.regional': '🏢 Regional Elections',
    'political.election.regional_desc': 'Regional Presidents and Regional Councils',
    'political.election.municipal': '🏪 Municipal Elections',
    'political.election.municipal_desc': 'Mayors and Municipal Councils • Coming Soon',
    'political.region_selection': 'Select Region',
    'political.region_choose': 'Choose a region...',
    'political.regions.lombardia': 'Lombardy',
    'political.regions.lazio': 'Lazio',
    'political.regions.campania': 'Campania',
    'political.regions.veneto': 'Veneto',
    'political.regions.sicilia': 'Sicily',

    // Step 2: Electoral Context
    'political.step2.title': 'Electoral Context',
    'political.step2.subtitle': 'Define the political landscape and historical moment',
    'political.year.label': 'Election Year',
    'political.context.label': 'Political Context',
    'political.context.placeholder': 'Ex: Post-pandemic climate, focus on economy and security. Growing concerns about inflation and cost of living. Environmental issues increasingly relevant among young people...',
    'political.characters_remaining': '{{count}}/500 characters',

    // Step 3: Political Parties
    'political.step3.title': 'Political Parties',
    'political.step3.subtitle': 'Select the parties participating in the electoral poll',
    'political.step3.description': 'Synthetic voters will have to choose which party they would vote for if there were elections today',
    'political.parties_selected': 'Selected parties',
    'political.select_all': 'Select all',
    'political.deselect_all': 'Deselect all',
    'political.min_parties': 'Minimum 2 parties required',

    // Party Groups
    'political.group.center_right': '🇮🇹 Center-Right',
    'political.group.center_left': '🌹 Center-Left',
    'political.group.movements': '⭐ Center and Movements',
    'political.group.other': '🏛️ Other Parties',

    // Parties
    'political.party.fdi': 'Brothers of Italy',
    'political.party.fdi_leader': 'Giorgia Meloni • Center-right',
    'political.party.lega': 'League',
    'political.party.lega_leader': 'Matteo Salvini • Center-right',
    'political.party.forza_italia': 'Forza Italia',
    'political.party.forza_italia_leader': 'Antonio Tajani • Center-right',
    'political.party.noi_moderati': 'We Moderates',
    'political.party.noi_moderati_leader': 'Maurizio Lupi • Center-right',
    'political.party.pd': 'Democratic Party',
    'political.party.pd_leader': 'Elly Schlein • Center-left',
    'political.party.green_left': 'Green-Left Alliance',
    'political.party.green_left_leader': 'Bonelli/Fratoianni • Left',
    'political.party.europa': '+Europe',
    'political.party.europa_leader': 'Emma Bonino • Center',
    'political.party.m5s': 'Five Star Movement',
    'political.party.m5s_leader': 'Giuseppe Conte • Movement',
    'political.party.azione': 'Action',
    'political.party.azione_leader': 'Carlo Calenda • Center',
    'political.party.italia_viva': 'Italia Viva',
    'political.party.italia_viva_leader': 'Matteo Renzi • Center',
    'political.party.other': 'Other Party',
    'political.party.other_leader': 'Minor parties • Various',

    // Abstention
    'political.include_abstention': 'Include non-voting options',
    'political.abstention_options': '• Non-voting / Abstention<br>• Blank ballot<br>• Undecided',

    // Step 4: Simulation Parameters
    'political.step4.title': 'Simulation Parameters',
    'political.step4.subtitle': 'Configure the technical details of the simulation',
    'political.voters.label': 'Number of Synthetic Voters',
    'political.voters_text': 'Voters',
    'political.voters_cost': 'Estimated cost:',
    'political.include_undecided': 'Include undecided voters',
    'political.undecided_desc': 'Undecided voters can abstain or vote blank ballot',
    'political.age_distribution': 'Age Distribution',
    'political.age_auto': 'Automatic (based on real demographic data)',
    'political.age_custom': 'Custom',
    'political.age_18_35': '18-35 years',
    'political.age_36_55': '36-55 years',
    'political.age_55_plus': '55+ years',
    'political.age_total': 'Total',

    // Form Buttons
    'political.btn.next': 'Next →',
    'political.btn.previous': '← Previous',
    'political.btn.submit': '🚀 Start Simulation',

    // Validation
    'political.validation.election_type': 'Select an election type',
    'political.validation.region': 'Select a region',
    'political.validation.context_length': 'Political context must be at least 50 characters',
    'political.validation.min_parties': 'Select at least 2 parties for the poll',

    // Results
    'political.results.title': 'Simulation Complete!',
    'political.results.subtitle': 'Results are ready for download',
    'political.results.simulated_voters': 'Simulated voters',
    'political.results.breakdown': 'Complete Excel report includes demographic breakdown, voter profiles and detailed analysis',
    'political.results.download_excel': '📊 Download Excel Report',

    // Loading
    'political.loading.title': 'Simulation in Progress...',
    'political.loading.generating_voters': 'Generating synthetic voters...',
    'political.loading.demographics': 'Configuring demographic profiles...',
    'political.loading.preferences': 'Simulating electoral preferences...',
    'political.loading.results': 'Calculating results...',
    'political.loading.report': 'Generating Excel report...',

    // Errors
    'political.error.simulation': 'Error during simulation',
    'political.error.invalid_format': 'Invalid results format',
    'political.error.parsing': 'Error parsing results',
  }
};

// ============================================
// TRANSLATION UTILITY FUNCTIONS
// ============================================

let currentLanguage = localStorage.getItem('simupoll-language') || 'it';

function t(key, params = {}) {
  // The catalogue uses dotted keys as strings. Resolve those first, then
  // retain nested-object support for any future structured translations.
  const directValue = translations[currentLanguage]?.[key];
  if (typeof directValue === 'string') {
    let value = directValue;
    for (let [param, val] of Object.entries(params)) {
      value = value.replace(new RegExp(`{{${param}}}`, 'g'), val);
    }
    return value;
  }

  const keys = key.split('.');
  let value = translations[currentLanguage];

  for (let k of keys) {
    value = value[k];
    if (!value) {
      console.warn(`Translation key not found: ${key}`);
      return key; // Fallback to key name
    }
  }

  // Replace parameters like {{count}} with actual values
  for (let [param, val] of Object.entries(params)) {
    value = value.replace(new RegExp(`{{${param}}}`, 'g'), val);
  }

  return value;
}

function setLanguage(lang) {
  if (['it', 'en'].includes(lang)) {
    currentLanguage = lang;
    localStorage.setItem('simupoll-language', lang);
    // Trigger translation update
    if (window.updatePageTranslations) {
      window.updatePageTranslations();
    }
  }
}

function getLanguage() {
  return currentLanguage;
}

function isItalian() {
  return currentLanguage === 'it';
}

function isEnglish() {
  return currentLanguage === 'en';
}
