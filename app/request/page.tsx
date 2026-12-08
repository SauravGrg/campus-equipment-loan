import { openDB } from "@/lib/db";
import { Equipment } from "@/lib/types";
import { RequestForm } from "@/components/RequestForm";

export default async function Request() {
    const db = await openDB();

    // Items the requester can choose from
    const equipment: Equipment[] = await db.all(
        `SELECT * FROM equipment
        WHERE active = 1
        ORDER BY name`
    );

    return (
        <div>
            <h1>Request Information</h1>
            <p>Fill in the form below. No account is needed. A Coordinator will review your request.</p>
            <RequestForm equipment={equipment} />
        </div>
    );
}