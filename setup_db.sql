CREATE DATABASE IF NOT EXISTS studiomp_db;
USE studiomp_db;

CREATE TABLE IF NOT EXISTS inquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    service VARCHAR(255) NOT NULL,
    budget VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

-- Insert default admin: admin / admin123
INSERT IGNORE INTO admins (username, password_hash) VALUES ('admin', '$2y$10$wTfD3M5vQWIf39S1YjW.yOs9B7mF7rL/z1D6aV.WqGgT6W7G1Jp/O');
