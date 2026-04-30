import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import SpriteCutter from "./pages/SpriteCutter.tsx";
import Characters from "./pages/Characters.tsx";
import CharacterDetail from "./pages/CharacterDetail.tsx";
import { loadAllCustomFighters } from "@/game/sprites/customFightersStore";
import { loadJtAnims } from "@/game/sprites/jtSheet";
import { getJtV2Anims } from "@/game/sprites/jtV2";
import { getJtV3Anims } from "@/game/sprites/jtV3";
import { getHewV2Anims } from "@/game/sprites/hewV2";
import { FIGHTER_ANIMS } from "@/game/sprites/manifest";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Pull any saved custom fighters into the runtime sprite registry.
    loadAllCustomFighters().catch(() => {});
    // Slice JT's mega-sheet into per-anim strips and merge into the manifest.
    loadJtAnims()
      .then((anims) => {
        // Layered overrides, lowest → highest priority:
        //   v1 mega-sheet  (covers every AnimKey)
        //   v2 hand-redraw (6 anims in the new style)
        //   v3 Sprite Cutter export (latest, 10 anims wired into engine keys)
        Object.assign(
          FIGHTER_ANIMS.JT,
          anims,
          getJtV2Anims(),
          getJtV3Anims(),
        );
      })
      .catch(() => {});
    // Hew has no v1 mega-sheet — v2 strips ARE his sprite set for now.
    Object.assign(FIGHTER_ANIMS.Hew, getHewV2Anims());
  }, []);
  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/sprite-cutter" element={<SpriteCutter />} />
          <Route path="/characters" element={<Characters />} />
          <Route path="/characters/:id" element={<CharacterDetail />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
