'use server'

import { revalidatePath } from "next/cache";
import { openDB } from "@/lib/db";
import { Equipment, LoanRequestInput } from "@/lib/types";

// Make a random trackign code like "EQ-7KQ2MX7"
function makeTrackingCode(): string {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    let code = "EQ-";
    for (let i = 0; i < 6; i++) {
        code += letters[Math.floor(Math.random() * letters.length)];
    }
    return code;
}

// Save a new loan request. Returns the tracking code
export async function createRequest(request: LoanRequestInput) {
    const db = await openDB();

    // Quick check on the server too
    const item: Equipment | undefined = await db.get("SELECT * FROM equipment WHERE id = ?", [request.equipment_id]);
    if (!item || request.quantity < 1 || request.quantity > item.total_quantity)
    {
        throw new Error("Invalid equipment or quantity");
    }

    const trackingCode = makeTrackingCode();
    const now = new Date().toISOString();

    await db.run(`INSERT INTO loan_requests (tracking_code, requester_name, requester_email, department,
    equipment_id, quantity, purpose, start_date, end_date, status, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [trackingCode, request.requester_name, request.requester_email, request.department,
     request.equipment_id, request.quantity, request.purpose, request.start_date, request.end_date,
     "pending", now]);

     // The Coordinator's page lists pending requests, so refresh it
     revalidatePath('/coordinator');

     return trackingCode;
}