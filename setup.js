const sqlite3 = require('sqlite3').verbose();
const sqlite = require("sqlite");
const bcrypt = require("bcrypt");

async function create_db()
{
    const db = await sqlite.open({
        filename: 'equipment.db',
        driver: sqlite3.Database
    });

    // Delete existing tables before creating new ones
    await db.exec("DROP TABLE IF EXISTS users");
    await db.exec("DROP TABLE IF EXISTS equipment");
    await db.exec("DROP TABLE IF EXISTS loan_requests");
    await db.exec("DROP TABLE IF EXISTS settings");

    // Create the users table for Coordinator and Depot Staff accounts
    await db.exec(`
        CREATE TABLE users (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        email    TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name     TEXT NOT NULL,
        role     TEXT NOT NULL
        )
    `);

    // Create the equipment table to store borrowable equipment
    // active: 1 means active, 0 means inactive
    await db.exec(`
        CREATE TABLE equipment (
        id             INTEGER PRIMARY KEY AUTOINCREMENT,
        name           TEXT NOT NULL,
        category       TEXT NOT NULL,
        description    TEXT,
        total_quantity INTEGER NOT NULL,
        active         INTEGER NOT NULL
        )
    `);

    // Create the loan requests table to store equipment requests
    // Tracking code is used by requesters to check their request status
    // Status: pending, approved, denied, picked_up or returned
    await db.exec(`
        CREATE TABLE loan_requests (
        id              INTEGER PRIMARY KEY AUTOINCREMENT,
        tracking_code   TEXT UNIQUE NOT NULL,
        requester_name  TEXT NOT NULL,
        requester_email TEXT NOT NULL,
        department      TEXT NOT NULL,
        equipment_id    INTEGER NOT NULL,
        quantity        INTEGER NOT NULL,
        purpose         TEXT NOT NULL,
        start_date      TEXT NOT NULL,
        end_date        TEXT NOT NULL,
        status          TEXT NOT NULL,
        decision_note   TEXT,
        created_at      TEXT NOT NULL,
        decided_at      TEXT,
        picked_up_at    TEXT,
        returned_at     TEXT
        )
    `);

    // Create the settings table to control the API endpoints
    // api_enabled: 1 means enabled, 0 means disabled
    await db.exec(`
        CREATE TABLE settings (
        id          INTEGER PRIMARY KEY,
        api_enabled INTEGER NOT NULL
        )
    `);

    // Hash the passwords before storing them in the database
    const coordHash = await bcrypt.hash("coord123", 10);
    const depotHash = await bcrypt.hash("depot123", 10);

    // Insert the Coordinator and Depot Staff test accounts
    await db.run("INSERT INTO users (email, password, name, role) VALUES (?,?,?,?)", ["coordinator@mohawkcollege.ca", coordHash, "Equipment Coordinator", "coordinator"]);
    await db.run("INSERT INTO users (email, password, name, role) VALUES (?,?,?,?)", ["depot@mohawkcollege.ca", depotHash, "Depot Staff", "depot"]);

    // SQL statement used to insert equipment records
    const insertEquipment = "INSERT INTO equipment (name, category, description, total_quantity, active) VALUES (?,?,?,?,?)";

    // Insert the starting equipment into the database
    await db.run(insertEquipment, ["HDMI Projector", "Audio-Visual", "Portable projector with HDMI input", 2, 1]);
    await db.run(insertEquipment, ["Wireless Microphone", "Audio-Visual", "Handheld wireless mic with receiver", 2, 1]);
    await db.run(insertEquipment, ["Camera Kit (DSLR + Tripod)", "Audio-Visual", "DSLR camera with tripod, bag and charger", 1, 1]);
    await db.run(insertEquipment, ["Laptop Cart (10 units)", "Computing", "Rolling cart with 10 charged laptops", 1, 1]);
    await db.run(insertEquipment, ["Portable PA Speaker", "Audio-Visual", "Battery powered PA speaker with mic input", 1, 1]);
    await db.run(insertEquipment, ["Zoom Conference Kit", "Audio-Visual", "Webcam, speakerphone and cables for video calls", 1, 1]);
    await db.run(insertEquipment, ["Whiteboard on Wheels", "Furniture", "Double-sided mobile whiteboard", 1, 1]);
    await db.run(insertEquipment, ["Extension Cord", "Power", "25 ft grounded extension cord", 4, 1]);

    // SQL statement used to insert loan request records
    const insertRequest = `INSERT INTO loan_requests (tracking_code, requester_name, requester_email, department,
        equipment_id, quantity, purpose, start_date, end_date, status, decision_note, created_at, decided_at,
        picked_up_at, returned_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;

    // Insert all 18 loan requests based on the existing spreadsheet
    // Null values represent information that is not available or recorded yet
    await db.run(insertRequest, ["EQ-1001", "Tunde Okafor", "tunde.okafor@mohawkcollege.ca", "Business", 1, 1,
        "Guest lecture", "2026-01-14", "2026-01-14", "returned", null, "2026-01-12", "2026-01-12", "2026-01-14", "2026-01-14"]);
    await db.run(insertRequest, ["EQ-1002", "Sofia Lindqvist", "sofia.lindqvist@mohawkcollege.ca", "Nursing", 2, 2,
        "Skills fair", "2026-01-20", "2026-01-21", "picked_up", "Picked up late, OK'd by coordinator", "2026-01-13", "2026-01-13", "2026-01-20", null]);
    await db.run(insertRequest, ["EQ-1003", "Marcus Chen", "marcus.chen@mohawkcollege.ca", "Media Studies", 3, 1,
        "Student film project", "2026-01-16", "2026-02-01", "returned", "Returned 2 days late, no issue", "2026-01-15", "2026-01-15", "2026-01-16", "2026-02-03"]);
    await db.run(insertRequest, ["EQ-1004", "Ravi Patel", "ravi.patel@mohawkcollege.ca", "Engineering Technology", 4, 1,
        "New hire onboarding week", "2026-01-19", "2026-01-23", "denied", "No stock - all carts already out that week", "2026-01-16", "2026-01-16", null, null]);
    await db.run(insertRequest, ["EQ-1005", "Amara Beaulieu", "amara.beaulieu@mohawkcollege.ca", "Student Services", 5, 1,
        "Club fair", "2026-01-22", "2026-01-22", "returned", null, "2026-01-18", "2026-01-18", "2026-01-22", "2026-01-22"]);
    await db.run(insertRequest, ["EQ-1006", "Tunde Okafor", "tunde.okafor@mohawkcollege.ca", "Business", 1, 1,
        "Second guest lecture", "2026-01-28", "2026-01-28", "pending", null, "2026-01-20", null, null, null]);
    await db.run(insertRequest, ["EQ-1007", "Jordan Whitmore", "jordan.whitmore@mohawkcollege.ca", "Athletics", 6, 1,
        "Recruiting call with transfer student", "2026-01-22", "2026-01-24", "picked_up", null, "2026-01-21", "2026-01-21", "2026-01-22", null]);
    await db.run(insertRequest, ["EQ-1008", "Sofia Lindqvist", "sofia.lindqvist@mohawkcollege.ca", "Nursing", 7, 1,
        "Skills fair overflow room", "2026-01-20", "2026-01-21", "denied", "Already booked", "2026-01-22", "2026-01-22", null, null]);
    await db.run(insertRequest, ["EQ-1009", "Delphine Fontaine", "delphine.fontaine@mohawkcollege.ca", "Liberal Arts", 8, 4,
        "Poetry night", "2026-01-26", "2026-01-26", "returned", null, "2026-01-25", "2026-01-25", "2026-01-26", "2026-01-26"]);
    await db.run(insertRequest, ["EQ-1010", "Marcus Chen", "marcus.chen@mohawkcollege.ca", "Media Studies", 3, 1,
        "Follow-up shoot", "2026-01-29", "2026-02-05", "approved", "Still waiting on pickup", "2026-01-27", "2026-01-27", null, null]);
    await db.run(insertRequest, ["EQ-1011", "Katarina Novak", "katarina.novak@mohawkcollege.ca", "Business", 2, 2,
        "Panel discussion", "2026-02-02", "2026-02-02", "pending", null, "2026-01-29", null, null, null]);
    await db.run(insertRequest, ["EQ-1012", "Ravi Patel", "ravi.patel@mohawkcollege.ca", "Engineering Technology", 4, 1,
        "New hire onboarding week 2", "2026-02-02", "2026-02-06", "returned", null, "2026-01-30", "2026-01-30", "2026-02-02", "2026-02-06"]);
    await db.run(insertRequest, ["EQ-1013", "Amara Beaulieu", "amara.beaulieu@mohawkcollege.ca", "Student Services", 5, 1,
        "Winter carnival", "2026-02-06", "2026-02-06", "picked_up", "Carnival ran late, expect return Monday", "2026-02-02", "2026-02-02", "2026-02-06", null]);
    await db.run(insertRequest, ["EQ-1014", "Tunde Okafor", "tunde.okafor@mohawkcollege.ca", "Business", 1, 1,
        "Third guest lecture", "2026-02-11", "2026-02-11", "approved", null, "2026-02-03", "2026-02-03", null, null]);
    await db.run(insertRequest, ["EQ-1015", "Jordan Whitmore", "jordan.whitmore@mohawkcollege.ca", "Athletics", 8, 4,
        "Outdoor scoreboard setup", "2026-02-05", "2026-02-07", "denied", "No stock - cords out with Liberal Arts", "2026-02-04", "2026-02-04", null, null]);
    await db.run(insertRequest, ["EQ-1016", "Delphine Fontaine", "delphine.fontaine@mohawkcollege.ca", "Liberal Arts", 7, 1,
        "Workshop series part 1", "2026-02-09", "2026-02-13", "returned", "Returned 3 days late, reminder sent twice", "2026-02-06", "2026-02-06", "2026-02-09", "2026-02-16"]);
    await db.run(insertRequest, ["EQ-1017", "Katarina Novak", "katarina.novak@mohawkcollege.ca", "Business", 6, 1,
        "Client call", "2026-02-08", "2026-02-08", "returned", null, "2026-02-07", "2026-02-07", "2026-02-08", "2026-02-08"]);
    await db.run(insertRequest, ["EQ-1018", "Sofia Lindqvist", "sofia.lindqvist@mohawkcollege.ca", "Nursing", 3, 1,
        "Recording skills demo for accreditation", "2026-02-10", "2026-02-24", "pending", null, "2026-02-09", null, null, null]);

    await db.run("INSERT INTO settings (id, api_enabled) VALUES (?,?)", [1, 1]);

    console.log("Database created: equipment.db");
    console.log("Coordinator login: coordinator@mohawkcollege.ca / coord123");
    console.log("Depot Staff login: depot@mohawkcollege.ca / depot123");
}

create_db();