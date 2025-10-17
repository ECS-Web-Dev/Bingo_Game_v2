import './globals.css';
import ClientProviders from './ClientProviders';

export const metadata = {
  title: 'Bingo Game',
  description: 'CSUF Diversity and Leadership Summit',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ClientProviders>{children}</ClientProviders>
        </body>
    </html>
  );
}
