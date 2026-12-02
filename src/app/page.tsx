import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { Preloader } from "@/components/ui/Preloader";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { Navbar } from "@/components/layout/Navbar";
import { CodexIndexRail } from "@/components/ui/CodexIndexRail";
import { HeroSection } from "@/components/sections/HeroSection";
import { BookExperienceSection } from "@/components/sections/BookExperienceSection";

export default function Home() {
  return (
    <ThemeProvider>
      <SmoothScrollProvider>
        <Preloader />
        <CustomCursor />
        <Navbar />
        <CodexIndexRail />
        <main className="relative z-10 flex w-full flex-col bg-[var(--bg-primary)]">
          <HeroSection />
          <BookExperienceSection />
        </main>
      </SmoothScrollProvider>
    </ThemeProvider>
  );
}
