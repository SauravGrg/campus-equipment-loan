import { openDB } from "@/lib/db";
import { Settings } from "@/lib/types";

// Get the app-wide settings (there is only ever one row, id = 1)
export async function getSettings()
{
    const db = await openDB();
    const settings: Settings | undefined = await db.get("SELECT * FROM settings WHERE id = 1");

    // If the row is missing for some reason, treat the API as switched off
    if (!settings)
    {
        const defaults: Settings = { id: 1, api_enabled: 0 };
        return defaults;
    }

    return settings;
}
