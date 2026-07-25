-- ===================================================================
-- Manual schema reference.
-- You do NOT need to run this by hand: Hibernate (spring.jpa.hibernate.
-- ddl-auto=update) will create these tables automatically on first run.
-- This file is provided so you can see the schema, or run it yourself
-- if you prefer to manage tables manually / disable ddl-auto.
-- ===================================================================

CREATE DATABASE IF NOT EXISTS student_management_db;
USE student_management_db;

CREATE TABLE IF NOT EXISTS admins (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'ROLE_ADMIN'
);

CREATE TABLE IF NOT EXISTS students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(15),
    course VARCHAR(100),
    enrollment_date DATE,
    created_at DATETIME,
    updated_at DATETIME
);

-- Note: the default admin (username: admin / password: Admin@123) is
-- created automatically by DataInitializer.java on application startup,
-- with the password properly BCrypt-hashed. You don't need to insert
-- it manually.
