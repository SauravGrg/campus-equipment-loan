'use server'

import { revalidatePath } from "next/cache";
import { redirect } from 'next/navigation';
import { openDB } from "@/lib/db";
import { Equipment, LoanRequest, LoanRequestInput } from "@/lib/types";
import { getSettings } from "@/lib/settings";
import { getUserRole } from "@/lib/auth";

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

    await db.run(`
        INSERT INTO loan_requests (tracking_code, requester_name, requester_email, department,equipment_id, quantity, purpose, start_date, end_date, status, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        [trackingCode, request.requester_name, request.requester_email, request.department, request.equipment_id, request.quantity, request.purpose, request.start_date, request.end_date,
        "pending", now]);

    // The Coordinator's page lists pending requests, so refresh it
    revalidatePath('/coordinator');
     // Make sure the tracking page for this code is built fresh
    revalidatePath(`/track/${trackingCode}`);

     return trackingCode;
}

// Approved a pending request
export async function approveRequest(id: number, formData: FormData) {

    // Only a Coordinator can do this
    if (await getUserRole() !== "coordinator")
    {
        return;
    }

    const note = String(formData.get("note") || "").trim();

    const db = await openDB();
    const request: LoanRequest | undefined = await db.get("SELECT * FROM loan_requests WHERE id = ?", [id]);

    // Only a pending request can be approved
    if (!request || request.status !== "pending") {
        return;
    }

    await db.run(`UPDATE loan_requests SET status = ?, decision_note = ?, decided_at = ? WHERE id = ?`,
                ["approved", note === "" ? null : note, new Date().toISOString(), id]);

    revalidatePath('/coordinator');
    revalidatePath('/depot');
    revalidatePath(`/track/${request.tracking_code}`);
}

// Deny a pending request. Reason required
export async function denyRequest(id: number, formData: FormData) {

    // Only a Coordinator can do this
    if (await getUserRole() !== "coordinator")
    {
        return;
    }
    
    const note = String(formData.get("note") || "").trim();

    const db = await openDB();
    const request: LoanRequest | undefined = await db.get("SELECT * FROM loan_requests WHERE id = ?", [id]);

    // Only a pending request can be denied, and it needs a reason
    if (!request || request.status !== "pending" || note === "")
    {
        return;
    }

    await db.run("UPDATE loan_requests SET status = ?, decision_note = ?, decided_at = ? WHERE id = ?",
               ["denied", note, new Date().toISOString(), id]);

    revalidatePath('/coordinator');
    revalidatePath(`/track/${request.tracking_code}`);
}

export async function markPickedUp(id: number) {

    // Only Depot Staff can do this
    if (await getUserRole() !== "depot")
    {
        return;
    }

    const db = await openDB();
    const request: LoanRequest | undefined = await db.get("SELECT * FROM loan_requests WHERE id = ?", [id]);

    // Only an approved request can be picked up
    if (!request || request.status !== "approved")
    {
        return;
    }

    await db.run("UPDATE loan_requests SET status = ?, picked_up_at = ? WHERE id = ?",
                ["picked_up", new Date().toISOString(), id]);

    revalidatePath('/depot');
    revalidatePath('/equipment');      // one less unit is available now
    revalidatePath('/coordinator');    // conflicts may change
    revalidatePath(`/track/${request.tracking_code}`);
}

// Mark a picked up request as returned
export async function markReturned(id: number)
{
    // Only Depot Staff can do this
    if (await getUserRole() !== "depot")
    {
        return;
    }

    const db = await openDB();
    const request: LoanRequest | undefined = await db.get("SELECT * FROM loan_requests WHERE id = ?", [id]);

    // Only a picked up request can be returned
    if (!request || request.status !== "picked_up")
    {
        return;
    }

    await db.run("UPDATE loan_requests SET status = ?, returned_at = ? WHERE id = ?",
                ["returned", new Date().toISOString(), id]);

    revalidatePath('/depot');
    revalidatePath('/equipment');      // the unit is available again
    revalidatePath('/coordinator');    // conflicts may change
    revalidatePath(`/track/${request.tracking_code}`);
}


// Go to the tracking page for the code that was typed in
export async function findRequest(formData: FormData)
{
    const code = String(formData.get("code") || "").trim().toUpperCase();
    redirect(`/track/${code}`);
}

// Turn the API on or off
export async function toggleApi() {

    // Only a Coordinator can do this
    if (await getUserRole() !== "coordinator")
    {
        return;
    }

    const settings = await getSettings();
    const newValue = settings.api_enabled ? 0 : 1;

    const db = await openDB();
    await db.run("UPDATE settings SET api_enabled = ? WHERE id = 1", [newValue]);

    revalidatePath('/coordinator/settings');
    revalidatePath('/coordinator');
}