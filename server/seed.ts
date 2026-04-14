import bcrypt from "bcrypt";
import { storage } from "./storage";
import { ROLES } from "@shared/permissions";

export async function seedUsers() {
  try {
    // Check if admin already exists
    const adminExists = await storage.getUserByEmail("admin@insurance.com");
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("password", 10);
      await storage.createUser({
        email: "admin@insurance.com",
        password: hashedPassword,
        name: "Admin User",
        role: ROLES.ADMIN,
      });
      console.log("Admin user created");
    }

    // Create manager user
    const managerExists = await storage.getUserByEmail("manager@insurance.com");
    if (!managerExists) {
      const hashedPassword = await bcrypt.hash("password", 10);
      await storage.createUser({
        email: "manager@insurance.com",
        password: hashedPassword,
        name: "Manager User",
        role: ROLES.MANAGER,
      });
      console.log("Manager user created");
    }

    // Create data_entry user
    const dataEntryExists = await storage.getUserByEmail("dataentry@insurance.com");
    if (!dataEntryExists) {
      const hashedPassword = await bcrypt.hash("password", 10);
      await storage.createUser({
        email: "dataentry@insurance.com",
        password: hashedPassword,
        name: "Data Entry User",
        role: ROLES.DATA_ENTRY,
      });
      console.log("Data Entry user created");
    }

    // Create viewer user
    const viewerExists = await storage.getUserByEmail("viewer@insurance.com");
    if (!viewerExists) {
      const hashedPassword = await bcrypt.hash("password", 10);
      await storage.createUser({
        email: "viewer@insurance.com",
        password: hashedPassword,
        name: "Viewer User",
        role: ROLES.VIEWER,
      });
      console.log("Viewer user created");
    }

    // Create auditor user
    const auditorExists = await storage.getUserByEmail("auditor@insurance.com");
    if (!auditorExists) {
      const hashedPassword = await bcrypt.hash("password", 10);
      await storage.createUser({
        email: "auditor@insurance.com",
        password: hashedPassword,
        name: "Auditor User",
        role: ROLES.AUDITOR,
      });
      console.log("Auditor user created");
    }

    console.log("User seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding users:", error);
  }
}