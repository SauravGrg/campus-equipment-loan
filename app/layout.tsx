import type { Metadata } from "next";
import "./globals.css";
import NavBar from "@/components/NavBar";
import SessionWrapper from "./SessionWrapper";

export const metadata: Metadata = {
  title: "Campus Equipment Loans",
  description: "Borrow AV gear and other equipment from the Mohawk College depot",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SessionWrapper>
          <div className="page">
            <NavBar />
            <main>{children}</main>
          </div>
        </SessionWrapper>
      </body>
    </html>
  );
}
