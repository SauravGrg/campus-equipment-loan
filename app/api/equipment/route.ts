import { openDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";

// Handles requests to /api/equipment
// Returns all equipment, with how many of each are available right now

export async function GET()
{
    // The Coordinator can switch the API off
    const settings = await getSettings();
    if (!settings.api_enabled)
    {
        return Response.json({ error: "This endpoint is currently disabled" }, { status: 503 });
    }

    const db = await openDB();

    // available_now = total minus the units that are picked up right now
    const results = await db.all(`
        SELECT e.*,
            e.total_quantity - IFNULL((SELECT SUM(r.quantity) FROM loan_requests r
                                        WHERE r.equipment_id = e.id AND r.status = 'picked_up'), 0)
            AS available_now
        FROM equipment e
        WHERE e.active = 1
        ORDER BY e.name`);

    return Response.json( results );
}