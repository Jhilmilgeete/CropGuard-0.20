import { Toaster } from 'react-hot-toast'
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-emerald-900 to-amber-900 text-stone-100">
        <main className="container mx-auto px-4">
          {children}
        </main>
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a4731', // dark green
              color: '#fafaf9', // stone-50
              border: '1px solid #92400e', // amber-800
            },
          }}
        />
      </body>
    </html>
  )
}