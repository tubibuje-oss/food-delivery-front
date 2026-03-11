import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AppProvider } from "@/contexts/AppProvider";

export const metadata = {
  title: "NomNom",
  description: "Food delivery app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AppProvider>
          {children}
          <Toaster position="top-center" />
        </AppProvider>
      </body>
    </html>
  );
}
