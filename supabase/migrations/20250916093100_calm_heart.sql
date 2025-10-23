-- EduPath Database Setup
-- Run this script in your MySQL database

-- Create database
CREATE DATABASE IF NOT EXISTS collegify;
USE collegify;

-- Users table (for both Admin and Students)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','student') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table (extra details linked to user)
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  mht_cet_cutoff FLOAT DEFAULT NULL,
  other_info JSON DEFAULT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Quiz results table (store answers and suggested branches)
CREATE TABLE IF NOT EXISTS quiz_results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  answers JSON,
  suggested_branches JSON,
  score FLOAT,
  taken_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Colleges table (assuming you already have this, but here's the structure needed)
CREATE TABLE IF NOT EXISTS colleges (
  id INT AUTO_INCREMENT PRIMARY KEY,
  college_name VARCHAR(255) NOT NULL,
  branch VARCHAR(255) NOT NULL,
  cutoff_percentile FLOAT NOT NULL,
  category ENUM('Open', 'SC', 'ST', 'OBC') NOT NULL,
  region VARCHAR(255) NOT NULL,
  fees INT NOT NULL,
  median_package INT NOT NULL,
  image_urls TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create default admin user (password: password)
-- IMPORTANT: Change this password in production!
INSERT IGNORE INTO users (name, email, password_hash, role) VALUES 
('Admin User', 'admin@edupath.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Sample college data (you can replace this with your existing data)
INSERT IGNORE INTO colleges (college_name, branch, cutoff_percentile, category, region, fees, median_package, image_urls) VALUES
('VJTI Mumbai', 'Computer Engineering', 99.564, 'Open', 'Mumbai University', 68161, 13, '["https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=400"]'),
('VJTI Mumbai', 'Information Technology', 99.919, 'Open', 'Mumbai University', 68161, 13, '["https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=400"]'),
('COEP Pune', 'Computer Engineering', 99.2, 'Open', 'Pune University', 75000, 14, '["https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=400"]'),
('COEP Pune', 'Mechanical Engineering', 98.5, 'Open', 'Pune University', 75000, 12, '["https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=400"]'),
('Government College of Engineering Aurangabad', 'Computer Engineering', 96.8, 'Open', 'Other', 45000, 8, '["https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=400"]');

-- Show tables to verify setup
SHOW TABLES;

-- Display sample data
SELECT 'Users Table:' as '';
SELECT id, name, email, role, created_at FROM users;

SELECT 'Colleges Table:' as '';
SELECT id, college_name, branch, cutoff_percentile, category, region FROM colleges LIMIT 5;

SELECT 'Setup Complete!' as 'Status';