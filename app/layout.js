import "./globals.css";

export const metadata = {
  title: "CrisisCall – AI-Powered Stress Inoculation",
  description:
    "Browser-based stress inoculation platform for emergency dispatchers, suicide prevention volunteers, and high-stakes corporate teams.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-slate-950 text-slate-50 antialiased selection:bg-red-500/30 selection:text-white">
        {/* Ambient Animated Background Lights */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          {/* Cyan Glow Bubble */}
          <div className="absolute -top-32 left-10 h-80 w-80 animate-bubble-slow rounded-full bg-cyan-500/25 blur-3xl opacity-60" />

          {/* Pink Glow Bubble */}
          <div className="absolute top-40 right-0 h-96 w-96 animate-bubble-medium rounded-full bg-fuchsia-500/20 blur-3xl opacity-60" />

          {/* Red Glow Bubble */}
          <div className="absolute bottom-0 left-1/3 h-72 w-72 animate-bubble-fast rounded-full bg-red-500/15 blur-3xl opacity-60" />

          {/* Soft Spotlight Overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.06),_transparent_70%)]" />
        </div>

        {/* Smooth Page Fade In */}
        <div className="animate-fade-in">
          {children}
        </div>
      </body>
    </html>
  );
}
