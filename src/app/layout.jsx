import "./globals.css";

export const metadata = {
  title: "Let's Celebrate — turn your photos into a website",
  description:
    "Upload your photos, add a memory for each, pick a look, and share a page your people will want to open twice.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
