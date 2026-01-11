import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Digital Sky Board - Flight Information Display',
    description: 'Real-time flight departure information display system for Soekarno-Hatta International Airport',
    keywords: ['flight', 'airport', 'departure', 'CGK', 'Soekarno-Hatta'],
    authors: [{ name: 'Digital Sky Board Team' }],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="id">
            <head>
                <link
                    rel="icon"
                    href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%231e40af'/><text y='.9em' x='50%' text-anchor='middle' font-size='80'>✈️</text></svg>"
                    type="image/svg+xml"
                />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </head>
            <body className="bg-animated min-h-screen">
                {children}
            </body>
        </html>
    );
}

