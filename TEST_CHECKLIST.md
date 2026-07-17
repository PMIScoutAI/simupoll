# 🧪 SimuPoll Dashboard - Test Checklist Completa

## 🚀 Setup Preliminare
- [x] Server avviato su `http://localhost:3000`
- [x] Browser aperto su SimuPoll
- [ ] Console browser aperta per logs

---

## ✅ Test 1: Bottone "View Dashboard" - Visibilità Condizionale

### 🎯 Obiettivo
Verificare che il bottone Dashboard appaia solo per studi completati con ≤50 profili

### 📋 Procedura di Test
1. **Test con Studio Piccolo (≤50 profili)**
   - [ ] Avvia simulazione con 20-30 profili
   - [ ] Completa lo studio
   - [ ] ✅ **VERIFICA**: Bottone "View Dashboard" è visibile
   - [ ] ✅ **VERIFICA**: Messaggio limite è nascosto
   - [ ] ✅ **VERIFICA**: Console mostra: `📊 Dashboard available (X profiles ≤ 50)`

2. **Test con Studio Grande (>50 profili)**
   - [ ] Avvia simulazione con 60+ profili  
   - [ ] Completa lo studio
   - [ ] ✅ **VERIFICA**: Bottone "View Dashboard" è nascosto
   - [ ] ✅ **VERIFICA**: Messaggio limite è visibile
   - [ ] ✅ **VERIFICA**: Console mostra: `⚠️ Dashboard not available (X profiles > 50 limit)`

### 🔍 Elementi HTML da Verificare
- `#view-dashboard-btn` - classe `hidden` toggle correttamente
- `#dashboard-limit-msg` - classe `hidden` toggle correttamente

---

## ✅ Test 2: KPI Dashboard - Accuratezza Dati

### 🎯 Obiettivo 
Verificare che i KPI nella dashboard overview mostrino numeri corretti dal CSV

### 📋 Procedura di Test
1. **Preparazione**
   - [ ] Completa studio con profili conosciuti
   - [ ] Apri dashboard overview
   
2. **Verifica KPI Cards**
   - [ ] ✅ **VERIFICA**: Total Profiles = numero reale profili
   - [ ] ✅ **VERIFICA**: Average Age corrisponde alla media calcolata
   - [ ] ✅ **VERIFICA**: Purchase Intent % corrisponde ai dati
   - [ ] ✅ **VERIFICA**: Top Demographic è accurato

3. **Verifica Charts**
   - [ ] ✅ **VERIFICA**: Age Distribution chart mostra dati corretti
   - [ ] ✅ **VERIFICA**: Purchase Intent chart mostra percentuali corrette
   - [ ] ✅ **VERIFICA**: Gender Distribution è accurata

### 🔍 File da Controllare
- `overview.html` - funzioni `calculateKPIs()` e `updateCharts()`
- Confronta con dati originali CSV

---

## ✅ Test 3: Filtri Dashboard - Funzionalità Complete

### 🎯 Obiettivo
Verificare che tutti i filtri funzionino e si possano resettare

### 📋 Procedura di Test

1. **Test Filtro Age Range**
   - [ ] ✅ **VERIFICA**: Slider age range filtra profili correttamente
   - [ ] ✅ **VERIFICA**: Counter profili si aggiorna dinamicamente
   - [ ] ✅ **VERIFICA**: Tabella mostra solo profili nell'intervallo

2. **Test Filtro Gender**  
   - [ ] ✅ **VERIFICA**: Dropdown gender filtra correttamente
   - [ ] ✅ **VERIFICA**: "All" mostra tutti i profili
   - [ ] ✅ **VERIFICA**: Singoli gender mostrano solo profili corrispondenti

3. **Test Filtro Purchase Intent**
   - [ ] ✅ **VERIFICA**: Radio buttons filtrano per Low/Medium/High/All
   - [ ] ✅ **VERIFICA**: Badges colorati corrispondono ai filtri
   - [ ] ✅ **VERIFICA**: Counter si aggiorna correttamente

4. **Test Reset Filtri**
   - [ ] Applica tutti i filtri
   - [ ] ✅ **VERIFICA**: Bottone "Reset Filters" ripristina tutti i valori
   - [ ] ✅ **VERIFICA**: Tabella mostra nuovamente tutti i profili
   - [ ] ✅ **VERIFICA**: Counter mostra total profiles

5. **Test Search Bar**
   - [ ] ✅ **VERIFICA**: Ricerca per nome filtra risultati
   - [ ] ✅ **VERIFICA**: Ricerca case-insensitive
   - [ ] ✅ **VERIFICA**: Clear search ripristina tabella

### 🔍 Elementi da Testare
- `#age-range` slider
- `#gender-filter` dropdown  
- `input[name="purchase-intent"]` radio buttons
- `#search-input` search bar
- `#reset-filters-btn` reset button

---

## ✅ Test 4: Paginazione - Navigazione Corretta

### 🎯 Obiettivo
Verificare che la paginazione funzioni correttamente

### 📋 Procedura di Test

1. **Test con Molti Profili (>10)**
   - [ ] ✅ **VERIFICA**: Paginazione appare se profili > 10 per pagina
   - [ ] ✅ **VERIFICA**: "Previous" disabilitato su prima pagina
   - [ ] ✅ **VERIFICA**: "Next" disabilitato su ultima pagina
   - [ ] ✅ **VERIFICA**: Numeri pagina sono cliccabili e funzionanti

2. **Test Navigazione**
   - [ ] ✅ **VERIFICA**: Click "Next" mostra pagina successiva
   - [ ] ✅ **VERIFICA**: Click "Previous" mostra pagina precedente  
   - [ ] ✅ **VERIFICA**: Click numero pagina salta alla pagina corretta
   - [ ] ✅ **VERIFICA**: Counter "Showing X to Y of Z" è accurato

3. **Test con Filtri**
   - [ ] Applica filtri che riducono risultati
   - [ ] ✅ **VERIFICA**: Paginazione si adatta al numero filtrato
   - [ ] ✅ **VERIFICA**: Reset paginazione quando si cambiano filtri

### 🔍 Elementi da Testare
- `#pagination-container`
- `#prev-page`, `#next-page` buttons
- `#profiles-info` counter text

---

## ✅ Test 5: Dettaglio Profilo - Caricamento Dati

### 🎯 Obiettivo  
Verificare che la pagina dettaglio profilo carichi tutti i dati correttamente

### 📋 Procedura di Test

1. **Test Apertura Profilo**
   - [ ] Click su profilo dalla tabella overview
   - [ ] ✅ **VERIFICA**: Pagina profile-details.html si apre
   - [ ] ✅ **VERIFICA**: URL contiene parametri corretti
   - [ ] ✅ **VERIFICA**: Dati profilo si caricano senza errori

2. **Test Sezioni Profilo**
   - [ ] ✅ **VERIFICA**: Demographics caricano correttamente
   - [ ] ✅ **VERIFICA**: Purchase Intent badge ha colore giusto
   - [ ] ✅ **VERIFICA**: Psychographics mostrano dati completi
   - [ ] ✅ **VERIFICA**: Purchase Reasoning è populated

3. **Test Sezione Tecnica Collapsible**
   - [ ] ✅ **VERIFICA**: Sezione "Technical Data" è collassata di default
   - [ ] ✅ **VERIFICA**: Click expand mostra dati completi
   - [ ] ✅ **VERIFICA**: Tutti i field tecnici sono presenti
   - [ ] ✅ **VERIFICA**: Click collapse nasconde nuovamente i dati

### 🔍 File da Verificare
- `profile-details.html` - funzione `loadProfileDetails()`
- SessionStorage data integrity

---

## ✅ Test 6: Persona Summary - Generazione AI

### 🎯 Obiettivo
Verificare che la persona summary si generi e si salvi correttamente

### 📋 Procedura di Test

1. **Test Generazione Prima Volta**
   - [ ] Apri profilo senza persona story esistente
   - [ ] ✅ **VERIFICA**: Mostra placeholder "Generate AI Persona Story"
   - [ ] ✅ **VERIFICA**: Click bottone avvia generazione
   - [ ] ✅ **VERIFICA**: Loading spinner appare durante generazione
   - [ ] ✅ **VERIFICA**: Story generata appare dopo completamento

2. **Test Caching Sistema**  
   - [ ] Riapri stesso profilo
   - [ ] ✅ **VERIFICA**: Persona story carica da cache immediatamente
   - [ ] ✅ **VERIFICA**: Nessun loading spinner per story cached
   - [ ] ✅ **VERIFICA**: Bottone diventa "Regenerate Persona Story"

3. **Test Rigenerazione**
   - [ ] Click "Regenerate Persona Story" su profilo con story esistente
   - [ ] ✅ **VERIFICA**: Conferma che verrà sostituita la story esistente
   - [ ] ✅ **VERIFICA**: Nuova story viene generata e salvata
   - [ ] ✅ **VERIFICA**: Cache viene aggiornata

4. **Test Error Handling**
   - [ ] Simula errore API (disconnetti internet temporaneamente)
   - [ ] ✅ **VERIFICA**: Messaggio di errore chiaro e user-friendly
   - [ ] ✅ **VERIFICA**: Bottone retry disponibile dopo errore
   - [ ] ✅ **VERIFICA**: Fallback message se AI non disponibile

### 🔍 Endpoint da Testare
- `POST /api/generate-persona-story`
- Database cache `synthetic_profiles_cache`

---

## ✅ Test 7: Navigazione Back - Flusso Completo

### 🎯 Obiettivo
Verificare che tutta la navigazione back funzioni correttamente

### 📋 Procedura di Test

1. **Test Flusso Overview → Dashboard**
   - [ ] Da overview, click "View Detailed Profiles"
   - [ ] ✅ **VERIFICA**: Apre dashboard.html con profili
   - [ ] ✅ **VERIFICA**: Bottone "Back to Overview" è presente
   - [ ] ✅ **VERIFICA**: Click back torna a overview.html

2. **Test Flusso Dashboard → Profile Details**
   - [ ] Da dashboard, click "View Details" su profilo
   - [ ] ✅ **VERIFICA**: Apre profile-details.html
   - [ ] ✅ **VERIFICA**: Breadcrumb navigation è presente
   - [ ] ✅ **VERIFICA**: Click "Dashboard" torna a dashboard.html
   - [ ] ✅ **VERIFICA**: Click "Overview" torna a overview.html

3. **Test SessionStorage Persistence**
   - [ ] Naviga: Overview → Dashboard → Profile → Back Dashboard
   - [ ] ✅ **VERIFICA**: Dati rimangono consistenti tra navigazioni
   - [ ] ✅ **VERIFICA**: Filtri applicati rimangono attivi
   - [ ] ✅ **VERIFICA**: Paginazione mantiene stato

4. **Test Apertura Nuove Finestre**  
   - [ ] Click "View Details" in nuova finestra
   - [ ] ✅ **VERIFICA**: Profile-details si apre in nuova finestra
   - [ ] ✅ **VERIFICA**: Dati caricano correttamente anche in nuova finestra
   - [ ] ✅ **VERIFICA**: Bottone "Close Window" funziona

### 🔍 Meccanismi da Verificare
- SessionStorage data flow
- URL routing e parametri
- Window/tab management

---

## 🏁 Test Completamento Checklist

### ✅ Risultati Finali
- [ ] **Test 1**: Visibilità condizionale bottone Dashboard ✅/❌
- [ ] **Test 2**: Accuratezza KPI Dashboard ✅/❌  
- [ ] **Test 3**: Funzionalità filtri complete ✅/❌
- [ ] **Test 4**: Paginazione corretta ✅/❌
- [ ] **Test 5**: Caricamento dettaglio profilo ✅/❌
- [ ] **Test 6**: Generazione e caching persona AI ✅/❌  
- [ ] **Test 7**: Navigazione back completa ✅/❌

### 🚨 Issues Trovati
```
[ ] Issue #1: ___________________________________
[ ] Issue #2: ___________________________________  
[ ] Issue #3: ___________________________________
```

### ✅ Sistema Pronto per Release
- [ ] Tutti i test passati
- [ ] Issues risolti  
- [ ] Performance verificate
- [ ] UX validata

---

## 🔧 Debugging Tips

### Console Logs da Monitorare
```javascript
// Test 1 - Dashboard visibility
📊 Dashboard available (X profiles ≤ 50)
⚠️ Dashboard not available (X profiles > 50 limit)

// Test 6 - AI Persona generation  
🤖 Generating persona story for profile: X
✅ Persona story cached successfully
❌ Error generating persona story: X
```

### Network Tab da Verificare
- `POST /api/simulate` - Simulazione profili
- `POST /api/generate-persona-story` - Generazione AI
- `GET /studies/{id}/dashboard` - Routing dashboard

### LocalStorage/SessionStorage da Controllare
- `study_{studyId}` - Dati studio per dashboard
- `lastProfileData` - Ultimo profilo visualizzato