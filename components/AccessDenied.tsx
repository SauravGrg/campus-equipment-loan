import Link from "next/link";

// Props for this component
interface AccessDeniedProps {
  roleName: string;
}

// Shown instead of a staff page when the user is not logged in with the right role
export function AccessDenied({ roleName }: AccessDeniedProps)
{
  return (
    <div>
      <h2>Access Denied</h2>
      <p>You must be logged in as {roleName} to view this page.</p>
      <Link href="/login">Go to Login</Link>
    </div>
  );
}