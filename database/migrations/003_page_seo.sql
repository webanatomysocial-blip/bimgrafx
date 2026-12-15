-- 003_page_seo.sql
-- Non-destructive: adds one table. No existing table or row is changed.
-- SEO overrides for the static pages. A row holds only the fields an editor changed; NULL means "use the code default".
-- Deleting a row resets the page to its defaults. It never affects the page itself.

CREATE TABLE IF NOT EXISTS page_seo (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    page_key VARCHAR(64) NOT NULL,
    meta_title VARCHAR(255) NULL,
    meta_description VARCHAR(320) NULL,
    canonical_url VARCHAR(500) NULL,
    robots_index TINYINT(1) NULL,
    robots_follow TINYINT(1) NULL,
    og_title VARCHAR(255) NULL,
    og_description VARCHAR(320) NULL,
    og_image_id INT UNSIGNED NULL,
    twitter_title VARCHAR(255) NULL,
    twitter_description VARCHAR(320) NULL,
    twitter_image_id INT UNSIGNED NULL,
    twitter_card_type ENUM('summary', 'summary_large_image') NULL,
    version INT UNSIGNED NOT NULL DEFAULT 1,
    updated_by INT UNSIGNED NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_page_seo_page_key (page_key),
    INDEX idx_page_seo_og_image (og_image_id),
    INDEX idx_page_seo_twitter_image (twitter_image_id),
    INDEX idx_page_seo_updated_by (updated_by),
    CONSTRAINT fk_page_seo_og_image FOREIGN KEY (og_image_id)
        REFERENCES media(id) ON DELETE SET NULL,
    CONSTRAINT fk_page_seo_twitter_image FOREIGN KEY (twitter_image_id)
        REFERENCES media(id) ON DELETE SET NULL,
    CONSTRAINT fk_page_seo_updated_by FOREIGN KEY (updated_by)
        REFERENCES users(id) ON DELETE SET NULL
);
