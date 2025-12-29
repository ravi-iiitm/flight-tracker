import "./globals.css";

export const metadata = {
  title: "Nano Banana Flight Lookup",
  description: "Track your real-time flight status with Nano Banana",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/cesium/Widgets/widgets.css" />
      </head>
      <body suppressHydrationWarning={true}>
        {children}
      </body>
    </html>
  );
}
