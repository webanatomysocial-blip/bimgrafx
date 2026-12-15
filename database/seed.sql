INSERT IGNORE INTO services
(name, slug, display_order)
VALUES
('CAD', 'cad', 1),
('Design BIM', 'design-bim', 2),
('Construction BIM', 'construction-bim', 3),
('As-built', 'as-built', 4),
('FM Integration', 'fm-integration', 5),
('4D BIM', '4d-bim', 6),
('5D BIM', '5d-bim', 7),
('Parametric Design', 'parametric-design', 8),
('Automation', 'automation', 9),
('Visualization', 'visualization', 10);

INSERT IGNORE INTO blog_categories (name, slug)
VALUES
('Insights', 'insights'),
('Technology', 'technology'),
('Industry Updates', 'industry-updates'),
('Company News', 'company-news');

INSERT IGNORE INTO project_categories (name, slug)
VALUES
('Commercial', 'commercial'),
('Residential', 'residential'),
('Infrastructure', 'infrastructure'),
('Healthcare', 'healthcare'),
('Industrial', 'industrial'),
('Institutional', 'institutional');