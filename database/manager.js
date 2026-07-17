/**
 * DATABASE MANAGER - SimuPoll Synthetic Profiles Cache
 * Gestisce la cache persistente per profili sintetici generati
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

class DatabaseManager {
    constructor(dbPath = './database/simupoll.db') {
        this.dbPath = path.resolve(dbPath);
        this.db = null;
        this.isInitialized = false;
    }

    /**
     * Inizializza la connessione al database e crea lo schema
     */
    async initialize() {
        return new Promise((resolve, reject) => {
            // Assicurati che la directory esista
            const dbDir = path.dirname(this.dbPath);
            if (!fs.existsSync(dbDir)) {
                fs.mkdirSync(dbDir, { recursive: true });
            }

            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('❌ Errore connessione database:', err.message);
                    reject(err);
                    return;
                }
                
                console.log('🗄️  Database SQLite connesso:', this.dbPath);
                
                // Carica e esegui schema
                this.createSchema()
                    .then(() => {
                        this.isInitialized = true;
                        console.log('✅ Schema database inizializzato');
                        resolve();
                    })
                    .catch(reject);
            });
        });
    }

    /**
     * Crea lo schema del database dalla file SQL
     */
    async createSchema() {
        return new Promise((resolve, reject) => {
            const schemaPath = path.join(__dirname, 'schema.sql');
            
            if (!fs.existsSync(schemaPath)) {
                reject(new Error(`Schema SQL non trovato: ${schemaPath}`));
                return;
            }

            const schema = fs.readFileSync(schemaPath, 'utf8');
            
            this.db.exec(schema, (err) => {
                if (err) {
                    console.error('❌ Errore creazione schema:', err.message);
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    }

    /**
     * Genera un hash per identificare univocamente un profilo
     */
    generateProfileHash(demographics, psychographics, market, category) {
        const crypto = require('crypto');
        const profileData = {
            age: demographics.age,
            gender: demographics.gender,
            income: demographics.income_level,
            region: demographics.region,
            market: market,
            category: category
        };
        
        const hash = crypto
            .createHash('md5')
            .update(JSON.stringify(profileData))
            .digest('hex');
            
        return `profile_${hash.substring(0, 12)}`;
    }

    /**
     * Salva un profilo sintetico nella cache
     */
    async saveProfile(profile, studyId, market, category = null, personaSummary = null) {
        if (!this.isInitialized) {
            throw new Error('Database non inizializzato');
        }

        return new Promise((resolve, reject) => {
            const profileId = this.generateProfileHash(
                profile.demographics, 
                profile.psychographics || {}, 
                market, 
                category
            );

            const query = `
                INSERT OR REPLACE INTO synthetic_profiles_cache (
                    profile_id, study_id, persona_summary, demographics, 
                    psychographics, behavioral_data, ssr_response, 
                    market_context, category_tags, validation_score
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const params = [
                profileId,
                studyId,
                personaSummary || profile.persona_summary || null,
                JSON.stringify(profile.demographics || {}),
                JSON.stringify(profile.psychographics || {}),
                JSON.stringify(profile.behavioral_data || {}),
                JSON.stringify(profile.ssr_response || {}),
                market,
                category,
                profile.validation_score || null
            ];

            this.db.run(query, params, function(err) {
                if (err) {
                    console.error('❌ Errore salvataggio profilo:', err.message);
                    reject(err);
                } else {
                    console.log(`💾 Profilo salvato: ${profileId} (study: ${studyId})`);
                    resolve({
                        profileId: profileId,
                        rowId: this.lastID,
                        saved: true
                    });
                }
            });
        });
    }

    /**
     * Recupera profili simili dalla cache
     */
    async findSimilarProfiles(demographics, market, category = null, limit = 10) {
        if (!this.isInitialized) {
            throw new Error('Database non inizializzato');
        }

        return new Promise((resolve, reject) => {
            let query = `
                SELECT 
                    profile_id, demographics, psychographics, ssr_response,
                    persona_summary, validation_score, generated_at
                FROM synthetic_profiles_cache 
                WHERE market_context = ?
            `;
            
            const params = [market];

            if (category) {
                query += ` AND category_tags = ?`;
                params.push(category);
            }

            // Filtri demografici base
            if (demographics.age) {
                query += ` AND json_extract(demographics, '$.age') BETWEEN ? AND ?`;
                params.push(demographics.age - 5, demographics.age + 5);
            }

            if (demographics.gender) {
                query += ` AND json_extract(demographics, '$.gender') = ?`;
                params.push(demographics.gender);
            }

            if (demographics.region) {
                query += ` AND json_extract(demographics, '$.region') = ?`;
                params.push(demographics.region);
            }

            query += ` ORDER BY validation_score DESC, generated_at DESC LIMIT ?`;
            params.push(limit);

            this.db.all(query, params, (err, rows) => {
                if (err) {
                    console.error('❌ Errore ricerca profili:', err.message);
                    reject(err);
                } else {
                    const profiles = rows.map(row => ({
                        profileId: row.profile_id,
                        demographics: JSON.parse(row.demographics),
                        psychographics: JSON.parse(row.psychographics || '{}'),
                        ssrResponse: JSON.parse(row.ssr_response || '{}'),
                        personaSummary: row.persona_summary,
                        validationScore: row.validation_score,
                        generatedAt: row.generated_at
                    }));
                    
                    console.log(`🔍 Trovati ${profiles.length} profili simili per ${market}`);
                    resolve(profiles);
                }
            });
        });
    }

    /**
     * Trova un profilo specifico per ID e study_id
     */
    async findProfile(profileId, studyId) {
        if (!this.isInitialized) {
            throw new Error('Database non inizializzato');
        }

        return new Promise((resolve, reject) => {
            const query = `
                SELECT 
                    profile_id, study_id, demographics, psychographics, ssr_response,
                    persona_summary, validation_score, generated_at, purchase_intent,
                    segment, response_text
                FROM synthetic_profiles_cache 
                WHERE profile_id = ? AND study_id = ?
                LIMIT 1
            `;

            this.db.get(query, [profileId, studyId], (err, row) => {
                if (err) {
                    console.error('❌ Errore ricerca profilo:', err.message);
                    reject(err);
                } else if (row) {
                    const profile = {
                        profileId: row.profile_id,
                        studyId: row.study_id,
                        demographics: JSON.parse(row.demographics || '{}'),
                        psychographics: JSON.parse(row.psychographics || '{}'),
                        ssrResponse: JSON.parse(row.ssr_response || '{}'),
                        persona_summary: row.persona_summary,
                        validationScore: row.validation_score,
                        generatedAt: row.generated_at,
                        purchaseIntent: row.purchase_intent,
                        segment: row.segment,
                        responseText: row.response_text
                    };
                    
                    console.log(`🔍 Profilo ${profileId} trovato per study ${studyId}`);
                    resolve(profile);
                } else {
                    console.log(`🔍 Profilo ${profileId} non trovato per study ${studyId}`);
                    resolve(null);
                }
            });
        });
    }

    /**
     * Crea nuovo studio e restituisce study_id
     */
    async createStudy(productDescription, targetUniverse, market, language, nSimulations) {
        if (!this.isInitialized) {
            throw new Error('Database non inizializzato');
        }

        const studyId = `study_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        return new Promise((resolve, reject) => {
            const query = `
                INSERT INTO study_metadata (
                    study_id, product_description, target_universe, 
                    market, language, n_simulations
                ) VALUES (?, ?, ?, ?, ?, ?)
            `;

            this.db.run(query, [studyId, productDescription, targetUniverse, market, language, nSimulations], function(err) {
                if (err) {
                    console.error('❌ Errore creazione studio:', err.message);
                    reject(err);
                } else {
                    console.log(`📊 Studio creato: ${studyId}`);
                    resolve(studyId);
                }
            });
        });
    }

    /**
     * Aggiorna statistiche studio al completamento
     */
    async completeStudy(studyId, meanRating, stdDeviation, cacheHitRatio, totalProfiles) {
        if (!this.isInitialized) {
            throw new Error('Database non inizializzato');
        }

        return new Promise((resolve, reject) => {
            const query = `
                UPDATE study_metadata 
                SET completed_at = CURRENT_TIMESTAMP,
                    status = 'completed',
                    total_profiles_generated = ?,
                    mean_rating = ?,
                    std_deviation = ?,
                    cache_hit_ratio = ?
                WHERE study_id = ?
            `;

            this.db.run(query, [totalProfiles, meanRating, stdDeviation, cacheHitRatio, studyId], function(err) {
                if (err) {
                    console.error('❌ Errore completamento studio:', err.message);
                    reject(err);
                } else {
                    console.log(`✅ Studio completato: ${studyId} (cache hit: ${(cacheHitRatio*100).toFixed(1)}%)`);
                    resolve(this.changes);
                }
            });
        });
    }

    /**
     * Registra performance della cache
     */
    async logCacheOperation(operationType, studyId, profileId, executionTimeMs) {
        if (!this.isInitialized) return;

        return new Promise((resolve, reject) => {
            const query = `
                INSERT INTO cache_performance (
                    operation_type, study_id, profile_id, execution_time_ms
                ) VALUES (?, ?, ?, ?)
            `;

            this.db.run(query, [operationType, studyId, profileId, executionTimeMs], function(err) {
                if (err) {
                    console.warn('⚠️ Errore log cache:', err.message);
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    /**
     * Ottieni statistiche cache
     */
    async getCacheStatistics() {
        if (!this.isInitialized) {
            throw new Error('Database non inizializzato');
        }

        return new Promise((resolve, reject) => {
            const query = `
                SELECT 
                    market_context,
                    category_tags,
                    total_profiles,
                    avg_validation_score,
                    oldest_profile,
                    newest_profile
                FROM cache_statistics
                ORDER BY total_profiles DESC
            `;

            this.db.all(query, (err, rows) => {
                if (err) {
                    console.error('❌ Errore statistiche cache:', err.message);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    /**
     * Cleanup cache - rimuove profili vecchi
     */
    async cleanupCache(daysOld = 30, maxProfiles = 10000) {
        if (!this.isInitialized) {
            throw new Error('Database non inizializzato');
        }

        return new Promise((resolve, reject) => {
            const query = `
                DELETE FROM synthetic_profiles_cache 
                WHERE generated_at < datetime('now', '-${daysOld} days')
                OR id NOT IN (
                    SELECT id FROM synthetic_profiles_cache 
                    ORDER BY validation_score DESC, generated_at DESC 
                    LIMIT ${maxProfiles}
                )
            `;

            this.db.run(query, function(err) {
                if (err) {
                    console.error('❌ Errore cleanup cache:', err.message);
                    reject(err);
                } else {
                    console.log(`🧹 Cache cleanup: ${this.changes} profili rimossi`);
                    resolve(this.changes);
                }
            });
        });
    }

    /**
     * Chiudi connessione database
     */
    async close() {
        if (this.db) {
            return new Promise((resolve) => {
                this.db.close((err) => {
                    if (err) {
                        console.error('❌ Errore chiusura database:', err.message);
                    } else {
                        console.log('🗄️  Database disconnesso');
                    }
                    resolve();
                });
            });
        }
    }

    /**
     * Recupera dati completi di uno studio dal database
     */
    async getStudyData(studyId) {
        if (!this.isInitialized) {
            throw new Error('Database non inizializzato');
        }

        return new Promise((resolve, reject) => {
            // Prima recupera i metadati dello studio
            const studyQuery = `
                SELECT * FROM study_metadata WHERE study_id = ?
            `;

            this.db.get(studyQuery, [studyId], async (err, studyRow) => {
                if (err) {
                    reject(err);
                    return;
                }

                if (!studyRow) {
                    resolve(null); // Studio non trovato
                    return;
                }

                // Poi recupera tutti i profili dello studio
                const profilesQuery = `
                    SELECT profile_id, persona_summary, demographics, psychographics, 
                           behavioral_data, ssr_response, validation_score, generated_at
                    FROM synthetic_profiles_cache 
                    WHERE study_id = ?
                    ORDER BY generated_at ASC
                `;

                this.db.all(profilesQuery, [studyId], (err, profileRows) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    // Costruisci la struttura dati completa
                    const studyData = {
                        studyId: studyRow.study_id,
                        productDescription: studyRow.product_description,
                        targetUniverse: studyRow.target_universe,
                        market: studyRow.market,
                        language: studyRow.language,
                        nSimulations: studyRow.n_simulations,
                        createdAt: studyRow.created_at,
                        completedAt: studyRow.completed_at,
                        status: studyRow.status,
                        meanRating: studyRow.mean_rating,
                        reportData: {
                            rawData: profileRows.map((row, index) => {
                                const demographics = JSON.parse(row.demographics || '{}');
                                const psychographics = JSON.parse(row.psychographics || '{}');
                                const ssrResponse = JSON.parse(row.ssr_response || '{}');

                                return {
                                    respondent_id: `R${String(index + 1).padStart(3, '0')}`,
                                    demographics: demographics,
                                    psychographics: psychographics,
                                    ssr_response: ssrResponse,
                                    persona_summary: row.persona_summary,
                                    response_text: ssrResponse.textual_response || '',
                                    expected_rating: ssrResponse.expected_rating || 0,
                                    segment: ssrResponse.segment || 'Unknown',
                                    generated_at: row.generated_at
                                };
                            })
                        }
                    };

                    resolve(studyData);
                });
            });
        });
    }

    /**
     * Lista tutti gli studi disponibili
     */
    async getAllStudies() {
        if (!this.isInitialized) {
            throw new Error('Database non inizializzato');
        }

        return new Promise((resolve, reject) => {
            const query = `
                SELECT study_id, product_description, target_universe, market, 
                       n_simulations, created_at, completed_at, status, mean_rating
                FROM study_metadata 
                ORDER BY created_at DESC
            `;

            this.db.all(query, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const studies = rows.map(row => ({
                        studyId: row.study_id,
                        productDescription: row.product_description,
                        targetUniverse: row.target_universe,
                        market: row.market,
                        nSimulations: row.n_simulations,
                        createdAt: row.created_at,
                        completedAt: row.completed_at,
                        status: row.status,
                        meanRating: row.mean_rating
                    }));
                    resolve(studies);
                }
            });
        });
    }

    /**
     * Finalizza uno studio salvando i risultati completi
     */
    async finalizeStudy(studyId, finalResult, meanRating, stdDev, cacheHitRatio, totalProfiles) {
        if (!this.isInitialized) {
            return; // Non bloccare se il database non è disponibile
        }

        return new Promise((resolve, reject) => {
            const query = `
                UPDATE study_metadata SET 
                    completed_at = CURRENT_TIMESTAMP,
                    status = 'completed',
                    total_profiles_generated = ?,
                    mean_rating = ?,
                    std_deviation = ?,
                    cache_hit_ratio = ?
                WHERE study_id = ?
            `;

            this.db.run(query, [totalProfiles, meanRating, stdDev, cacheHitRatio, studyId], function(err) {
                if (err) {
                    console.warn('⚠️ Errore finalizzazione studio:', err.message);
                    resolve(); // Non bloccare l'esecuzione per errori di database
                } else {
                    console.log(`✅ Studio finalizzato: ${studyId} (cache hit: ${(cacheHitRatio*100).toFixed(1)}%)`);
                    resolve();
                }
            });
        });
    }
}

// Singleton instance
let dbManager = null;

/**
 * Ottieni istanza singleton del database manager
 */
function getDatabaseManager() {
    if (!dbManager) {
        dbManager = new DatabaseManager();
    }
    return dbManager;
}

module.exports = {
    DatabaseManager,
    getDatabaseManager
};