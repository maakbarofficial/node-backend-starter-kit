import dotenv from "dotenv";
dotenv.config();
import { connectDB } from "./index.js";

const seedRoles = async () => {
  try {
    const pool = await connectDB();

    const roles = [
      "Super Admin",
      "Admin",
      "Senior Medical Officer",
      "Medical Officer",
      "Clinic Supervisor",
      "Clinic Technician",
      "Receptionist Technician",
      "Vital Sign Station Technician",
      "Lab Technician",
      "Pharmacy Technician",
      "Warehouse Technician"
    ];

    for (const role of roles) {
      await pool.query("INSERT IGNORE INTO roles (name) VALUES (?);", [role]);
    }

    console.log("✅ Roles seeded successfully");
  } catch (error) {
    console.error("❌ Error seeding roles:", error);
    process.exit(1);
  }
};

const seedClinics = async () => {
  try {
    const pool = await connectDB();

    const clinics = [
      { name: "Head Office Of EMR", code: "HO", address: "123 Forest Lane, Green Valley", is_active: true },
      { name: "Green Valley Clinic", code: "C1", address: "123 Forest Lane, Green Valley", is_active: true },
      { name: "Sunrise Health Center", code: "C2", address: "456 Sunrise Blvd, New Town", is_active: true },
      { name: "Downtown Medical Center", code: "C3", address: "789 City Center, Downtown", is_active: false },
      { name: "Karachi Health Care", code: "C4", address: "101 Hilltop Road, Hillside", is_active: true },
      { name: "Dow Health Care", code: "C5", address: "101 Hilltop Road, Hillside", is_active: true },
    ];

    for (const clinic of clinics) {
      await pool.query(
        `INSERT IGNORE INTO clinics (name, code, address, is_active) VALUES (?, ?, ?, ?);`,
        [clinic.name, clinic.code, clinic.address, clinic.is_active]
      );
    }

    console.log("✅ Clinics seeded successfully");
  } catch (error) {
    console.error("❌ Error seeding clinics:", error);
    process.exit(1);
  }
};

seedRoles();
seedClinics();
