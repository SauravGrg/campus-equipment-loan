import Link from "next/link";
import { findRequest } from "@/components/actions";

export default function HomePage()
{
  return (
    <div>
      <h1>Campus AV &amp; Equipment Loans</h1>
      <p>Borrow AV gear, laptop carts and other equipment from the Mohawk College depot.</p>

      <h2>Borrow equipment</h2>
      <ul>
        <li><Link href="/equipment">See what equipment is available</Link></li>
        <li><Link href="/request">Request equipment</Link> (no account needed)</li>
      </ul>

      <h2>Check your request</h2>
      <form action={findRequest}>
        <label htmlFor="code">Tracking code:</label>&nbsp;
        <input type="text" name="code" id="code" placeholder="EQ-XXXXXX" required />&nbsp;
        <input type="submit" value="Check status" />
      </form>

      <h2>Staff</h2>
      <ul>
        <li><Link href="/coordinator">Coordinator: review requests</Link></li>
        <li><Link href="/depot">Depot Staff: pickups and returns</Link></li>
      </ul>
    </div>
  );
}