import { openDB } from "@/lib/db";
import { Equipment, LoanRequest, LoanStatus } from "@/lib/types";

// Invalidate every minute
export const revalidate = 60;

interface TrackPageProps {
    params: Promise<{ code: string }>;
}

function statusText(status: LoanStatus): string {
    if (status === "pending") return "Pending - waiting for a Coordinator to review it";
    if (status === "approved") return "Approved - ready to pick up from the depot";
    if (status === "denied") return "Denied";
    if (status === "picked_up") return "Picked up - please return it by the return date";
    return "Returned - thank you!";
}

export default async function TrackPage({ params }: TrackPageProps) {
    const {code} = await params;

    const db = await openDB();
    const request: LoanRequest | undefined = await db.get(
        `SELECT * FROM loan_requests
        WHERE tracking_code = ?`,
        [code]
    );

    if (!request) {
        return `No request with the tracking code ${code} exist.`;
    }

    const item: Equipment | undefined = await db.get(
        `SELECT * FROM equipment 
        WHERE id = ?`,
        [request.equipment_id]
    );

    // Picked up and the return date has passed
    const today = new Date().toLocaleDateString("en-CA");
    const overdue = request.status === "picked_up" && request.end_date < today;

    return (
        <div>
            <h1>Request {request.tracking_code}</h1>

            <p><strong>Status:</strong> {statusText(request.status)}</p>
            {overdue && <p><strong>This item is overdue. Please return it to the depot as soon as possible</strong></p>}
            {request.decision_note && <p><strong>Note:</strong>{request.decision_note}</p>}

            <table>
                <tbody>
                    <tr><td>Name:</td><td>{request.requester_name}</td></tr>
                    <tr><td>Department:</td><td>{request.department}</td></tr>
                    <tr><td>Item:</td><td>{item ? item.name : "Unknown item"}</td></tr>
                    <tr><td>Quantity:</td><td>{request.quantity}</td></tr>
                    <tr><td>Dates:</td><td>{request.start_date} to {request.end_date}</td></tr>
                    <tr><td>Purpose:</td><td>{request.purpose}</td></tr>
                    <tr><td>Submitted:</td><td>{request.created_at.slice(0, 10)}</td></tr>
                    {request.picked_up_at && <tr><td>Picked up:</td><td>{request.picked_up_at.slice(0, 10)}</td></tr>}
                    {request.returned_at && <tr><td>Returned:</td><td>{request.returned_at.slice(0, 10)}</td></tr>}
                </tbody>
            </table>
        </div>
    );
}

export async function generateStaticParams() {
    const db = await openDB();
    const requests: LoanRequest[] = await db.all(
        `SELECT * FROM loan_requests
        ORDER BY id
        DESC LIMIT 10`
    );

    return requests.map((requests) => ({
        code: requests.tracking_code,
    }));
}