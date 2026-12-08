import { NextRequest } from "next/server";
import { openDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export async function GET(request: NextRequest)
{
    // The Coordinator can switch the API off
    const settings = await getSettings();
    if (!settings.api_enabled)
    {
        return Response.json({ error: "This endpoint is currently disabled" }, { status: 503 });
    }

    // Retrieve the query parameters
    const searchParams = request.nextUrl.searchParams;
    const name = searchParams.get('name');
    const category = searchParams.get('category');

    // At least one filter is needed
    if (name == null && category == null)
    {
        return Response.json({ error: "Add ?name= or ?category= to search" }, { status: 400 });
    }

    // A missing filter matches everything
    const namePattern = name == null ? "%" : `%${name}%`;
    const categoryPattern = category == null ? "%" : category;

    const db = await openDB();

    const results = await db.all(`
        SELECT e.*,
            e.total_quantity - IFNULL((SELECT SUM(r.quantity) FROM loan_requests r
                                        WHERE r.equipment_id = e.id AND r.status = 'picked_up'), 0)
            AS available_now
        FROM equipment e
        WHERE e.active = 1
        AND e.name LIKE ?
        AND e.category LIKE ?
        ORDER BY e.name`,
        [namePattern, categoryPattern]);

    return Response.json( results );
}