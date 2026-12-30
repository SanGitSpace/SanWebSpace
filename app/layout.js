import './globals.css';
import { getSite } from '../lib/data';
import Starfield from '../components/Starfield';

export function generateMetadata() {
  const { tabTitle, description } = getSite();
  return { title: tabTitle, description };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Starfield />
        {children}
      </body>
    </html>
  );
}
