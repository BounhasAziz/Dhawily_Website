import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Pacifico, Raleway, Poppins, Montserrat, Orbitron, Satisfy } from 'next/font/google';
import './globals.css';

const chunkyRetro = localFont({
  src: '../../public/fonts/Chunky_Retro-Demo.ttf',
  variable: '--font-chunky',
  display: 'swap',
});
const pacifico = Pacifico({ weight:'400', subsets:['latin'], variable:'--font-display', display:'swap' });
const raleway = Raleway({ subsets:['latin'], variable:'--font-body', display:'swap' });
const poppins = Poppins({ weight:['400','600','700'], subsets:['latin'], variable:'--font-poppins', display:'swap' });
const montserrat = Montserrat({ weight:['400','700'], subsets:['latin'], variable:'--font-montserrat', display:'swap' });
const orbitron = Orbitron({ subsets:['latin'], variable:'--font-orbitron', display:'swap' });
const satisfy = Satisfy({ weight:'400', subsets:['latin'], variable:'--font-satisfy', display:'swap' });

export const metadata: Metadata = {
  title: 'Dhawily — Custom Neon Flex Signs Tunisia',
  description: 'Design and order custom neon flex signs. Real-time preview and pricing.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const vars = [chunkyRetro, pacifico, raleway, poppins, montserrat, orbitron, satisfy].map(f => f.variable).join(' ');
  return (
    <html lang="en" className={vars}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-dark-950 text-white font-body antialiased">{children}</body>
    </html>
  );
}
