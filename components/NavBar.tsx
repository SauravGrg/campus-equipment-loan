'use client'

import styles from "./styles.module.css";
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';

export default function NavBar()
{
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.site_name}>Campus Equipment Loans</Link>
      <nav className={styles.nav}>
        <ul>
          <li>
            <Link className={pathname === '/equipment' ? styles.active : ''} href="/equipment">
              Equipment
            </Link>
          </li>
          <li>
            <Link className={pathname === '/request' ? styles.active : ''} href="/request">
              Request
            </Link>
          </li>
          <li>
            <Link className={pathname === '/coordinator' ? styles.active : ''} href="/coordinator">
              Coordinator
            </Link>
          </li>
          <li>
            <Link className={pathname === '/depot' ? styles.active : ''} href="/depot">
              Depot
            </Link>
          </li>
          <li>
            {session && session.user ?
              <span>
                Logged in as {session.user.email} &nbsp;
                <button onClick={() => signOut()}>Logout</button>
              </span>
              :
              <Link className={pathname === '/login' ? styles.active : ''} href="/login">
                Staff login
              </Link>
            }
          </li>
        </ul>
      </nav>
    </header>
  )
}
