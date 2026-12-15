CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'editor') DEFAULT 'editor',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS media (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    original_name VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size BIGINT UNSIGNED NOT NULL,
    alt_text VARCHAR(255),
    width INT UNSIGNED,
    height INT UNSIGNED,
    uploaded_by INT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by)
        REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS blog_categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS blogs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    excerpt TEXT,
    content LONGTEXT,
    featured_image_id INT UNSIGNED,
    category_id INT UNSIGNED,
    author_id INT UNSIGNED,
    seo_title VARCHAR(255),
    seo_description TEXT,
    status ENUM('draft', 'published', 'archived')
        DEFAULT 'draft',
    is_featured BOOLEAN DEFAULT FALSE,
    published_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (featured_image_id)
        REFERENCES media(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id)
        REFERENCES blog_categories(id) ON DELETE SET NULL,
    FOREIGN KEY (author_id)
        REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_blog_status (status, published_at)
);

CREATE TABLE IF NOT EXISTS project_categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    excerpt TEXT,
    description LONGTEXT,
    client_name VARCHAR(255),
    location VARCHAR(255),
    country VARCHAR(100),
    project_year SMALLINT UNSIGNED,
    project_area VARCHAR(100),
    cover_image_id INT UNSIGNED,
    category_id INT UNSIGNED,
    seo_title VARCHAR(255),
    seo_description TEXT,
    status ENUM('draft', 'published', 'archived')
        DEFAULT 'draft',
    is_featured BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    published_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (cover_image_id)
        REFERENCES media(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id)
        REFERENCES project_categories(id) ON DELETE SET NULL,
    INDEX idx_project_status (status, display_order)
);

CREATE TABLE IF NOT EXISTS project_images (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    project_id INT UNSIGNED NOT NULL,
    media_id INT UNSIGNED NOT NULL,
    caption VARCHAR(255),
    display_order INT DEFAULT 0,
    FOREIGN KEY (project_id)
        REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (media_id)
        REFERENCES media(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS services (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    display_order INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS project_services (
    project_id INT UNSIGNED NOT NULL,
    service_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (project_id, service_id),
    FOREIGN KEY (project_id)
        REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id)
        REFERENCES services(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS settings (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(191) NOT NULL UNIQUE,
    setting_value LONGTEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);