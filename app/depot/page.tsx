import { openDB } from "@/lib/db";
import { Equipment, LoanRequest } from "@/lib/types";
import { markPickedUp, markReturned } from "@/components/actions";
import styles from "./styles.module.css";
import { getUserRole } from "@/lib/auth";
import { AccessDenied } from "@/components/AccessDenied";

export default async function DepotPage() {
  
  // Only Depot Staff can see this page
  const role = await getUserRole();
  if (role !== "depot")
  {
    return <AccessDenied roleName="Depot Staff" />;
  }

    const db = await openDB();

    // Approved request waiting to be picked up
    const approved: LoanRequest[] = await db.all(
        `SELECT * FROM loan_requests
        WHERE status = 'approved'
        ORDER BY start_date`
    );

    // Equipment that is out right now 
    const out: LoanRequest[] = await db.all(
        `SELECT * FROM loan_requests
        WHERE status = 'picked_up'
        ORDER BY end_date`
    )

    const equipment: Equipment[] = await db.all("SELECT * FROM equipment");

    const today = new Date().toLocaleDateString("en-CA");

    // Find the item name for an equipment id
    function itemName(equipmentId: number): string
    {
        const item = equipment.find( eq => eq.id === equipmentId );
        return item ? item.name : "Unknown item";
    }

    return (
    <div>
      <h1>Depot Staff</h1>

      <h2>Ready for pickup</h2>
      {approved.length === 0 && <p>Nothing is waiting to be picked up.</p>}
      {approved.length > 0 &&
      <table className={styles.depot_table}>
        <thead>
          <tr><th>Code</th><th>Requester</th><th>Item</th><th>Qty</th><th>Dates</th><th>Action</th></tr>
        </thead>
        <tbody>
          {
            approved.map( request => (
              <tr key={request.id}>
                <td>{request.tracking_code}</td>
                <td>{request.requester_name} <br /> {request.department}</td>
                <td>{itemName(request.equipment_id)}</td>
                <td>{request.quantity}</td>
                <td>{request.start_date} to {request.end_date}</td>
                <td>
                  <form action={markPickedUp.bind(null, request.id)}>
                    <input type="submit" value="Mark picked up" />
                  </form>
                </td>
              </tr>
            ))
          }
        </tbody>
      </table>}

      <h2>Currently out</h2>
      {out.length === 0 && <p>No equipment is out right now.</p>}
      {out.length > 0 &&
      <table className={styles.depot_table}>
        <thead>
          <tr><th>Code</th><th>Requester</th><th>Item</th><th>Qty</th><th>Due back</th><th>Action</th></tr>
        </thead>
        <tbody>
          {
            out.map( request => (
              <tr key={request.id}>
                <td>{request.tracking_code}</td>
                <td>{request.requester_name} <br /> {request.requester_email}</td>
                <td>{itemName(request.equipment_id)}</td>
                <td>{request.quantity}</td>
                <td>
                  {request.end_date}
                  {request.end_date < today && <p className={styles.overdue}>OVERDUE</p>}
                </td>
                <td>
                  <form action={markReturned.bind(null, request.id)}>
                    <input type="submit" value="Mark returned" />
                  </form>
                </td>
              </tr>
            ))
          }
        </tbody>
      </table>}
    </div>
  );
}