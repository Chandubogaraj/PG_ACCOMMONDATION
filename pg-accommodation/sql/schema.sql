-- ============================================================
--  Student Accommodation Website – Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS pg_accommodation;
USE pg_accommodation;

-- --------------------------------------------------------
-- Table: users
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(100) NOT NULL,
    email    VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone    VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- Table: properties
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS properties (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150) NOT NULL,
    city        VARCHAR(100) NOT NULL,
    address     TEXT,
    price       DECIMAL(10,2) NOT NULL,
    gender      ENUM('Male','Female','Any') NOT NULL DEFAULT 'Any',
    rating      DECIMAL(3,1) DEFAULT 0.0,
    description TEXT,
    image       VARCHAR(255),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- Table: amenities
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS amenities (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- --------------------------------------------------------
-- Table: property_amenities (join)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS property_amenities (
    property_id INT NOT NULL,
    amenity_id  INT NOT NULL,
    PRIMARY KEY (property_id, amenity_id),
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (amenity_id)  REFERENCES amenities(id)  ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table: interested_users
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS interested_users (
    user_id     INT NOT NULL,
    property_id INT NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, property_id),
    FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- ============================================================
--  Seed Data
-- ============================================================

INSERT INTO amenities (name) VALUES
('WiFi'), ('AC'), ('Laundry'), ('Parking'), ('Gym'),
('CCTV'), ('Meals Included'), ('Hot Water'), ('Study Room'), ('Housekeeping');

INSERT INTO properties (name, city, address, price, gender, rating, description, image) VALUES
('Sunshine PG', 'Hyderabad', 'Madhapur, Hyderabad', 6500.00, 'Female', 4.5,
 'Modern PG for working women and students. 24/7 security, homely meals, and great connectivity to IT hubs.',
 'images/prop1.jpg'),

('Green Nest', 'Bangalore', 'Koramangala, Bangalore', 7200.00, 'Male', 4.2,
 'Spacious rooms with attached bathrooms. Located near top engineering colleges. High-speed WiFi included.',
 'images/prop2.jpg'),

('City Comforts', 'Pune', 'Hinjewadi, Pune', 5500.00, 'Any', 4.0,
 'Budget-friendly PG close to IT parks. Separate floors for male and female residents.',
 'images/prop3.jpg'),

('Scholar Hub', 'Mumbai', 'Andheri East, Mumbai', 8900.00, 'Female', 4.7,
 'Premium accommodation with study rooms, power backup, and monthly housekeeping.',
 'images/prop4.jpg'),

('Urban Nest', 'Hyderabad', 'Gachibowli, Hyderabad', 7800.00, 'Male', 4.3,
 'Close to HITEC City and financial district. Gym access, rooftop terrace, and modern interiors.',
 'images/prop5.jpg'),

('Campus View', 'Bangalore', 'BTM Layout, Bangalore', 6000.00, 'Any', 3.9,
 'Affordable student PG with meals. 5 minutes walk from metro station.',
 'images/prop6.jpg');

-- Property amenities mapping
INSERT INTO property_amenities (property_id, amenity_id) VALUES
(1,1),(1,2),(1,3),(1,7),(1,8),(1,6),
(2,1),(2,2),(2,4),(2,6),(2,9),
(3,1),(3,3),(3,6),(3,8),
(4,1),(4,2),(4,5),(4,7),(4,9),(4,10),
(5,1),(5,2),(5,4),(5,5),(5,6),
(6,1),(6,3),(6,7),(6,8);

-- Demo user (password: password123 – bcrypt hash)
INSERT INTO users (name, email, password, phone) VALUES
('Demo Student', 'demo@pgstay.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '9876543210');
