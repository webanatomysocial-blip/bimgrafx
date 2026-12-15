-- 001_cms_foundation.sql
-- Non-destructive: only adds columns, indexes and tables. No existing rows are changed or removed.
-- Compatible with MySQL 8.0+ and MariaDB 10.5+.

ALTER TABLE users
    ADD COLUMN last_login_at DATETIME NULL,
    ADD COLUMN password_changed_at DATETIME NULL;

ALTER TABLE media
    ADD COLUMN media_type ENUM('image', 'document', 'video') NOT NULL DEFAULT 'image' AFTER mime_type,
    ADD COLUMN thumbnail_path VARCHAR(500) NULL AFTER file_path,
    ADD COLUMN original_path VARCHAR(500) NULL AFTER thumbnail_path,
    ADD COLUMN original_size BIGINT UNSIGNED NULL AFTER file_size,
    ADD INDEX idx_media_type_created (media_type, created_at);

ALTER TABLE blogs
    ADD COLUMN reading_time_minutes SMALLINT UNSIGNED NULL AFTER excerpt,
    ADD COLUMN social_image_id INT UNSIGNED NULL,
    ADD COLUMN canonical_url VARCHAR(500) NULL,
    ADD COLUMN og_title VARCHAR(255) NULL,
    ADD COLUMN og_description TEXT NULL,
    ADD INDEX idx_blog_featured (is_featured, status, published_at),
    ADD INDEX idx_blog_updated (updated_at),
    ADD CONSTRAINT fk_blogs_social_image FOREIGN KEY (social_image_id)
        REFERENCES media(id) ON DELETE SET NULL;

ALTER TABLE projects
    ADD COLUMN social_image_id INT UNSIGNED NULL,
    ADD COLUMN canonical_url VARCHAR(500) NULL,
    ADD COLUMN og_title VARCHAR(255) NULL,
    ADD COLUMN og_description TEXT NULL,
    ADD INDEX idx_project_featured (is_featured, status),
    ADD INDEX idx_project_country (country),
    ADD INDEX idx_project_year (project_year),
    ADD INDEX idx_project_updated (updated_at),
    ADD CONSTRAINT fk_projects_social_image FOREIGN KEY (social_image_id)
        REFERENCES media(id) ON DELETE SET NULL;

ALTER TABLE project_images
    ADD INDEX idx_project_images_order (project_id, display_order);

ALTER TABLE project_services
    ADD INDEX idx_project_services_service (service_id);

CREATE TABLE IF NOT EXISTS tags (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS blog_tags (
    blog_id INT UNSIGNED NOT NULL,
    tag_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (blog_id, tag_id),
    INDEX idx_blog_tags_tag (tag_id),
    FOREIGN KEY (blog_id) REFERENCES blogs(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_sessions (
    id CHAR(36) NOT NULL PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    csrf_token CHAR(64) NOT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent VARCHAR(255) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME NULL,
    INDEX idx_sessions_user (user_id),
    INDEX idx_sessions_expires (expires_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS activity_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(40) NULL,
    entity_id VARCHAR(64) NULL,
    summary VARCHAR(500) NULL,
    ip_address VARCHAR(45) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_activity_created (created_at),
    INDEX idx_activity_user (user_id),
    INDEX idx_activity_action (action),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
