import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from 'next-themes'
import { portfolioMetadata } from '@/lib/site-content'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/space-mono/latin-400.css'
import '@fontsource/space-mono/latin-700.css'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(portfolioMetadata.siteUrl),
  title: portfolioMetadata.title,
  description: portfolioMetadata.description,
  alternates: {
    canonical: '/',
  },
  authors: [{ name: 'Brandon Bartlett', url: portfolioMetadata.siteUrl }],
  creator: 'Brandon Bartlett',
  openGraph: {
    title: portfolioMetadata.title,
    description: portfolioMetadata.description,
    type: 'website',
    url: '/',
    siteName: 'Bartlett Builds',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: portfolioMetadata.title,
    description: portfolioMetadata.description,
  },
  icons: {
    icon: '/icon.svg',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: portfolioMetadata.viewportThemeColor,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
