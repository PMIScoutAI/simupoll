-- SimuPoll Database Schema
-- Sistema di cache per profili sintetici generati

-- Tabella per cache profili sintetici generati
CREATE TABLE IF NOT EXISTS synthetic_profiles_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,                    -- ID univoco del profilo (UUID o hash)
    study_id TEXT NOT NULL,                      -- ID dello studio/simulazione 
    persona_summary TEXT,                        -- Storia narrativa generata del profilo
    demographics JSON,                           -- Dati demografici (età, genere, reddito, etc.)
    psychographics JSON,                         -- Dati psicografici (valori, motivazioni, etc.)
    behavioral_data JSON,                        -- Dati comportamentali (frequenze, preferenze, etc.)
    ssr_response JSON,                           -- Risposta SSR completa (rating, testo, etc.)
    market_context TEXT,                         -- Mercato di riferimento (Italia, USA, etc.)
    category_tags TEXT,                          -- Tag categoria prodotto (farmacia, tech, food, etc.)
    validation_score REAL,                      -- Score di validazione del profilo (0-100)
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_profile_study UNIQUE (profile_id, study_id)
);

-- Indici per ottimizzazioni query
CREATE INDEX IF NOT EXISTS idx_profile_id ON synthetic_profiles_cache(profile_id);
CREATE INDEX IF NOT EXISTS idx_study_id ON synthetic_profiles_cache(study_id);
CREATE INDEX IF NOT EXISTS idx_market_context ON synthetic_profiles_cache(market_context);
CREATE INDEX IF NOT EXISTS idx_category_tags ON synthetic_profiles_cache(category_tags);
CREATE INDEX IF NOT EXISTS idx_generated_at ON synthetic_profiles_cache(generated_at);
CREATE INDEX IF NOT EXISTS idx_validation_score ON synthetic_profiles_cache(validation_score);

-- Tabella per metadati degli studi
CREATE TABLE IF NOT EXISTS study_metadata (
    study_id TEXT PRIMARY KEY,
    product_description TEXT,
    target_universe TEXT,
    market TEXT,
    language TEXT,
    n_simulations INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    status TEXT CHECK (status IN ('running', 'completed', 'failed')) DEFAULT 'running',
    total_profiles_generated INTEGER DEFAULT 0,
    mean_rating REAL,
    std_deviation REAL,
    cache_hit_ratio REAL                        -- % di profili presi da cache vs generati
);

-- Indici per study_metadata
CREATE INDEX IF NOT EXISTS idx_study_status ON study_metadata(status);
CREATE INDEX IF NOT EXISTS idx_study_market ON study_metadata(market);
CREATE INDEX IF NOT EXISTS idx_study_created ON study_metadata(created_at);

-- Tabella per tracking performance cache
CREATE TABLE IF NOT EXISTS cache_performance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    operation_type TEXT NOT NULL,               -- 'hit', 'miss', 'write', 'eviction'
    study_id TEXT,
    profile_id TEXT,
    execution_time_ms INTEGER,                  -- Tempo di esecuzione in millisecondi
    memory_usage_mb REAL,                       -- Utilizzo memoria stimato
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indici per cache_performance
CREATE INDEX IF NOT EXISTS idx_cache_operation ON cache_performance(operation_type);
CREATE INDEX IF NOT EXISTS idx_cache_study ON cache_performance(study_id);
CREATE INDEX IF NOT EXISTS idx_cache_timestamp ON cache_performance(timestamp);

-- Trigger per update automatico timestamp
CREATE TRIGGER IF NOT EXISTS update_profiles_timestamp
    AFTER UPDATE ON synthetic_profiles_cache
    BEGIN
        UPDATE synthetic_profiles_cache 
        SET updated_at = CURRENT_TIMESTAMP 
        WHERE id = NEW.id;
    END;

-- Viste utili per analytics
CREATE VIEW IF NOT EXISTS cache_statistics AS
SELECT 
    market_context,
    category_tags,
    COUNT(*) as total_profiles,
    AVG(validation_score) as avg_validation_score,
    MIN(generated_at) as oldest_profile,
    MAX(generated_at) as newest_profile
FROM synthetic_profiles_cache 
GROUP BY market_context, category_tags;

CREATE VIEW IF NOT EXISTS study_performance AS
SELECT 
    s.study_id,
    s.product_description,
    s.market,
    s.n_simulations,
    s.total_profiles_generated,
    s.cache_hit_ratio,
    COUNT(p.id) as cached_profiles,
    AVG(p.validation_score) as avg_profile_quality
FROM study_metadata s
LEFT JOIN synthetic_profiles_cache p ON s.study_id = p.study_id
GROUP BY s.study_id;

