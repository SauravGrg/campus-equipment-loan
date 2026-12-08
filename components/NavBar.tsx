'use client'

import styles from "./styles.module.css";
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function NavBar()
{
  const pathname = usePathname();

  return (
    <nav className={styles.nav}>
      <ul>
        <li>
          <Link className={pathname === '/' ? styles.active : ''} href="/">
            Home
          </Link>
        </li>
        <li>
          <Link className={pathname === '/equipment' ? styles.active : ''} href="/equipment">
            Equipment
          </Link>
        </li>
        <li>
          <Link className={pathname === '/request' ? styles.active : ''} href="/request">
            Request Equipment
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
      </ul>
    </nav>
  )
}