import { openDB } from "@/lib/db";
import { Equipment, LoanRequest } from "@/lib/types";
import { EquipmentTable } from "@/components/EquipmentTable"

export const revalidate = 60;

export default async function EquipmentPage() {
    const db = await openDB();

    // All equipment that can be borrowed
  const equipment: Equipment[] = await db.all(`SELECT * FROM equipment 
                                                WHERE active = 1 
                                                ORDER BY name`);

  // Loans that are currently out 
  const loans: LoanRequest[] = await db.all(`SELECT * FROM loan_requests 
                                            WHERE status = "picked_up"`);

    return (
        <div>
            <h1>Available Equipment</h1>
            <p>Equipment you can borrow from the depot.</p>
            <EquipmentTable equipment={equipment} loans={loans}/>
        </div>
    );
}