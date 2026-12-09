import Link from "next/link";
import { findRequest } from "@/components/actions";
import LoginForm from "@/components/LoginForm";
import styles from "./styles.module.css";

export default function HomePage()
{
  return (
    <div className={styles.columns}>
      <section className={styles.column}>
        <h2>Borrow equipment</h2>
        <p className={styles.muted}>No account needed.</p>
        <ul>
          <li><Link href="/request">Request equipment</Link></li>
          <li><Link href="/equipment">See what's available</Link></li>
        </ul>

        <form action={findRequest}>
          <label htmlFor="code">Check a request (tracking code)</label><br />
          <input type="text" name="code" id="code" placeholder="EQ-XXXXXX" required />&nbsp;
          <input type="submit" value="Check" />
        </form>
      </section>

      <section className={`${styles.column} ${styles.staff_column}`}>
        <h2>Staff login</h2>
        <p className={styles.muted}>Coordinators and Depot Staff.</p>
        <LoginForm />
      </section>
    </div>
  );
}
