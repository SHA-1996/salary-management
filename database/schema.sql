
-- =============================================
-- STAFF SALARY MANAGEMENT SYSTEM
-- MySQL Database Schema
-- =============================================


-- 1. CREATE DATABASE

CREATE DATABASE IF NOT EXISTS staff_salary_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE staff_salary_db;


-- 2. USERS TABLE

CREATE TABLE IF NOT EXISTS users (

    id INT AUTO_INCREMENT PRIMARY KEY,

    employee_code VARCHAR(20) NOT NULL UNIQUE,

    full_name VARCHAR(100) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    department VARCHAR(100),

    designation VARCHAR(100),

    role ENUM('employee', 'admin')
        NOT NULL DEFAULT 'employee',

    basic_salary DECIMAL(12,2)
        NOT NULL DEFAULT 0.00,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);


-- 3. ATTENDANCE TABLE

CREATE TABLE IF NOT EXISTS attendance (

    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    work_date DATE NOT NULL,

    login_time DATETIME NOT NULL,

    logout_time DATETIME DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (user_id, work_date),

    FOREIGN KEY (user_id)
        REFERENCES users(id)

);


-- 4. BREAKS TABLE

CREATE TABLE IF NOT EXISTS breaks (

    id INT AUTO_INCREMENT PRIMARY KEY,

    attendance_id INT NOT NULL,

    break_start DATETIME NOT NULL,

    break_end DATETIME DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (attendance_id)
        REFERENCES attendance(id)

);


-- 5. LEAVES TABLE

CREATE TABLE IF NOT EXISTS leaves (

    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    leave_type ENUM(
        'annual',
        'casual',
        'medical',
        'other'
    ) NOT NULL,

    start_date DATE NOT NULL,

    end_date DATE NOT NULL,

    reason TEXT NOT NULL,

    status ENUM(
        'submitted',
        'recorded',
        'cancelled'
    ) NOT NULL DEFAULT 'submitted',

    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)

);


-- 6. SALARIES TABLE

CREATE TABLE IF NOT EXISTS salaries (

    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    salary_month INT NOT NULL,

    salary_year INT NOT NULL,

    basic_salary DECIMAL(12,2) NOT NULL,

    allowances DECIMAL(12,2)
        NOT NULL DEFAULT 0.00,

    deductions DECIMAL(12,2)
        NOT NULL DEFAULT 0.00,

    net_salary DECIMAL(12,2)
        GENERATED ALWAYS AS
        (basic_salary + allowances - deductions) STORED,

    payment_status ENUM('pending', 'paid')
        NOT NULL DEFAULT 'pending',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (user_id, salary_month, salary_year),

    CHECK (salary_month BETWEEN 1 AND 12),

    FOREIGN KEY (user_id)
        REFERENCES users(id)

);


-- 7. DISPLAY CREATED TABLES

SHOW TABLES;
