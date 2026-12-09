import { openDB } from "@/lib/db";
import { Equipment, LoanRequest } from "@/lib/types";
import { approveRequest, denyRequest, toggleApi } from "@/components/actions";
import { getSettings } from "@/lib/settings";
import styles from "./styles.module.css";
import Link from "next/link";
import { getUserRole } from "@/lib/auth";
import { AccessDenied } from "@/components/AccessDenied";

export default async function Coordinator() {

    // Only a Coordinator can see this page
    const role = await getUserRole();
    if (role !== "coordinator")
    {
        return <AccessDenied roleName="a Coordinator" />;
    }
    
    const db = await openDB();

    // Request waiting for a decision 
    const pending: LoanRequest[] = await db.all(
        `SELECT * FROM loan_requests 
        WHERE status = 'pending'
        ORDER BY created_at`
    );

    // Request that are already holding equipment
    const bookings: LoanRequest[] = await db.all(
        `SELECT * FROM loan_requests
        WHERE status = 'approved' OR status = 'picked_up'`
    );

    const equipment: Equipment[] = await db.all("SELECT * FROM equipment");

    // Current API on/off setting (shown on the right above the table)
    const settings = await getSettings();

    const today = new Date().toLocaleDateString("en-CA");

    // Find the item for an equipment id
    function findItem(equipmentId: number): Equipment | undefined
    {
        return equipment.find( item => item.id === equipmentId );
    }

      // Find approved / picked up bookings of the same item whose dates overlap this request
    function findOverlaps(request: LoanRequest): LoanRequest[]
    {
        let overlaps: LoanRequest[] = [];
        for (const booking of bookings)
        {
        // An item that is picked up but not returned is still out, even after its return date
        let bookingEnd = booking.end_date;
        if (booking.status === "picked_up" && bookingEnd < today)
        {
            bookingEnd = today;
        }

        if (booking.equipment_id === request.equipment_id &&
            booking.start_date <= request.end_date &&
            bookingEnd >= request.start_date)
        {
            overlaps.push(booking);
        }
        }
        return overlaps;
    }

    return (
        <div>
            <div className={styles.top_row}>
            <div>
                <h1>Coordinator - Pending Requests</h1>
                <p>Review each request and approve or deny it. Conflicts are shown to help you decide.</p>
            </div>

            {/* API on/off switch, on the right above the table */}
            <div className={styles.api_box}>
                <span>API: <strong>{settings.api_enabled ? "ON" : "OFF"}</strong></span>
                <form action={toggleApi}>
                <input type="submit" value={settings.api_enabled ? "Turn API off" : "Turn API on"} />
                </form>
                <Link href="/coordinator/settings">API details</Link>
            </div>
            </div>

            {pending.length === 0 && <p>There are no pending requests.</p>}

            {pending.length > 0 && 
            <table className={styles.requests_table}>
            <thead>
            <tr>
                <th>Code</th><th>Requester</th><th>Item</th><th>Qty</th><th>Dates</th>
                <th>Purpose</th><th>Conflicts</th><th>Decision</th>
            </tr>
            </thead>
            <tbody>
            {
                pending.map( request => {
                const item = findItem(request.equipment_id);
                const overlaps = findOverlaps(request);

                // How many units are already booked during these dates
                let bookedUnits = 0;
                for (const booking of overlaps)
                {
                    bookedUnits += booking.quantity;
                }
                const total = item ? item.total_quantity : 0;
                const notEnough = bookedUnits + request.quantity > total;

                return (
                    <tr key={request.id}>
                    <td>{request.tracking_code}</td>
                    <td>
                        {request.requester_name} <br />
                        {request.department} <br />
                        {request.requester_email}
                    </td>
                    <td>{item ? item.name : "Unknown item"}</td>
                    <td>{request.quantity}</td>
                    <td>{request.start_date} to {request.end_date}</td>
                    <td>{request.purpose}</td>
                    <td>
                        {overlaps.length === 0 && "None"}

                        {notEnough &&
                        <p className={styles.warning}>
                            Not enough units: {bookedUnits} of {total} already booked for these dates.
                        </p>}

                        {overlaps.length > 0 && !notEnough &&
                        <p>Other bookings overlap, but there are enough units.</p>}

                        {overlaps.length > 0 &&
                        <ul>
                            {overlaps.map( booking =>
                            <li key={booking.id}>
                                {booking.tracking_code}: {booking.quantity} unit(s), {booking.start_date} to {booking.end_date}
                                {booking.status === "picked_up" && booking.end_date < today && " (picked up, overdue)"}
                            </li>
                            )}
                        </ul>}
                    </td>
                    <td>
                        <form action={approveRequest.bind(null, request.id)}>
                        <input type="text" name="note" placeholder="Note (optional)" /> <br />
                        <input type="submit" value="Approve" />
                        </form>
                        <br />
                        <form action={denyRequest.bind(null, request.id)}>
                        <input type="text" name="note" placeholder="Reason (required)" required /> <br />
                        <input type="submit" value="Deny" />
                        </form>
                    </td>
                    </tr>
                );
                })
            }
            </tbody>
        </table>}
        </div>
    );
}