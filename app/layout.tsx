import "./globals.css";
export const metadata = {
  title: "GitPulse · Card Studio",
  description: "Design a developer profile card for your README.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
