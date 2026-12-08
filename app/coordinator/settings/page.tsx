import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { toggleApi } from "@/components/actions";
import { getUserRole } from "@/lib/auth";
import { AccessDenied } from "@/components/AccessDenied";

export default async function SettingsPage()
{
  // Only a Coordinator can see this page
  const role = await getUserRole();
  if (role !== "coordinator")
  {
    return <AccessDenied roleName="a Coordinator" />;
  }
  
  const settings = await getSettings();

  return (
    <div>
      <h1>Coordinator - Settings</h1>

      <h2>Equipment API</h2>
      <p>
        These read-only endpoints are for other systems (for example a lobby display or kiosk).
        Your own pages do not use them.
      </p>
      <ul>
        <li><Link href="/api/equipment">/api/equipment</Link> - all equipment</li>
        <li><Link href="/api/equipment/search?name=mic">/api/equipment/search?name=mic</Link> - search by name</li>
        <li><Link href="/api/equipment/search?category=Audio-Visual">/api/equipment/search?category=Audio-Visual</Link> - filter by category</li>
      </ul>

      <p>
        The API is currently: <strong>{settings.api_enabled ? "ON" : "OFF"}</strong>
      </p>

      <form action={toggleApi}>
        <input type="submit" value={settings.api_enabled ? "Turn API off" : "Turn API on"} />
      </form>
    </div>
  );
}