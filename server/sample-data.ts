import { storage } from "./storage";

export async function createSampleData() {
  try {
    // Create sample Life Insurance policies
    const lifeInsurancePolicies = [
      {
        policyId: "LI001",
        clientName: "John Doe",
        clientEmail: "john.doe@email.com",
        insurerName: "ABC Insurance",
        state: "Maharashtra",
        branch: "Mumbai",
        status: "active",
        premiumAmount: 50000,
        sumAssured: 1000000,
        policyStartDate: new Date("2024-01-01"),
        policyEndDate: new Date("2025-01-01"),
        agentName: "Agent Smith",
        agentContact: "9876543210"
      },
      {
        policyId: "LI002", 
        clientName: "Jane Smith",
        clientEmail: "jane.smith@email.com",
        insurerName: "XYZ Insurance",
        state: "Delhi",
        branch: "Delhi Central",
        status: "pending",
        premiumAmount: 75000,
        sumAssured: 1500000,
        policyStartDate: new Date("2024-02-01"),
        policyEndDate: new Date("2025-02-01"),
        agentName: "Agent Johnson",
        agentContact: "9876543211"
      },
      {
        policyId: "LI003",
        clientName: "Bob Wilson",
        clientEmail: "bob.wilson@email.com", 
        insurerName: "DEF Insurance",
        state: "Karnataka",
        branch: "Bangalore",
        status: "active",
        premiumAmount: 60000,
        sumAssured: 1200000,
        policyStartDate: new Date("2024-03-01"),
        policyEndDate: new Date("2025-03-01"),
        agentName: "Agent Brown",
        agentContact: "9876543212"
      }
    ];

    // Create sample Hospicase claims
    const hospicaseClaims = [
      {
        claimId: "HC001",
        clientName: "Alice Johnson",
        admissionDate: new Date("2024-01-15"),
        dischargeDate: new Date("2024-01-20"),
        days: 6,
        hospitalName: "City Hospital",
        state: "Maharashtra",
        branch: "Mumbai",
        status: "settled",
        claimAmount: 50000,
        approvedAmount: 45000,
        treatmentType: "Surgery",
        diagnosis: "Appendectomy"
      },
      {
        claimId: "HC002",
        clientName: "Mike Brown", 
        admissionDate: new Date("2024-02-01"),
        dischargeDate: new Date("2024-02-05"),
        days: 5,
        hospitalName: "Metro Hospital",
        state: "Delhi",
        branch: "Delhi Central",
        status: "pending",
        claimAmount: 75000,
        approvedAmount: null,
        treatmentType: "Treatment",
        diagnosis: "Cardiac Issue"
      },
      {
        claimId: "HC003",
        clientName: "Sarah Davis",
        admissionDate: new Date("2024-02-10"),
        dischargeDate: new Date("2024-02-15"),
        days: 6,
        hospitalName: "General Hospital",
        state: "Karnataka", 
        branch: "Bangalore",
        status: "approved",
        claimAmount: 60000,
        approvedAmount: 55000,
        treatmentType: "Surgery",
        diagnosis: "Orthopedic Surgery"
      }
    ];

    // Insert sample data
    for (const policy of lifeInsurancePolicies) {
      await storage.createLifeInsurancePolicy(policy);
    }

    for (const claim of hospicaseClaims) {
      await storage.createHospicaseClaim(claim);
    }

    console.log("Sample data created successfully!");
    
  } catch (error) {
    console.error("Error creating sample data:", error);
  }
}