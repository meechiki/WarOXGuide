# WAROX Board Game Guide — Master Specification

- **Repository**: `https://github.com/meechiki/WarOXProject`
- **Production Preview**: `https://meechiki.github.io/WarOXProject/`
- **Branch**: `main`
- **Tech Stack**: Next.js 15 (Static Export), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, GitHub Pages, Firebase (Final Phase)

## Design Lock
- **Background**: `#FAF6EE`
- **Card**: `#FFFFFF`
- **Primary Gold**: `#C49A50`
- **Primary Brown**: `#503520`
- **Light Gold**: `#FFE4A3`
- **Bottom Navigation**: 3 items only (`หน้าแรก`, `คลังเกม`, `แนะนำเกม`)
- **Constraints**: Mobile-first, iPhone Safe Area (`env(safe-area-inset-bottom)`), no horizontal overflow, no emoji primary icons, no favorites or randomizer, preserve all 204 Game IDs (`BG001`–`BG204`).

## Scope Boundaries
Board Game Guide only. Excluded: table booking, POS/billing, LFG/matchmaking, staff call, customer accounts, promotions, store inventory.
