# First Light Field Atlas — entry standard

Glasswing Pilgrim (FL-W001) is the editorial and visual reference for new entries. This is a public companion to the fictional game world, not a game-state export. Keep stable, human-readable species URLs so cards may eventually link via QR. Never include personal player data, save scores or unreleased discoveries without approval.

## Content sequence
1. Species name, world/region/category, short introduction, stable Atlas-only catalog identifier and study status.
2. Large full-width environmental portrait (prefer landscape 16:9, maintain full creature on narrow screens).
3. Section navigation, species profile and field-record facts.
4. Morphology/anatomy: visible structures, with close-up imagery and interpretations distinctly identified.
5. Habitat, behavior, ecological relationships and life history: detailed, mark uncertain observations honestly.
6. Original in-world field journal/story, identified as fictional narrative.
7. Illustrations: target 5 views (environmental hero, habitat, resting/activity, anatomical detail, close portrait); consistent anatomy and palette. Link each to full image, descriptive alt text, dimensions and lazy load below fold. Don't invent established game mechanics, encounter odds, sizes, statistics or biology unless approved; use uncharted/unmeasured and research questions.
8. Confirmed game observations and open research questions; share link and return to Atlas.
9. Standard metadata, canonical URL, share preview, mobile-first responsive styling and accessibility.

## Technical
Reuse atlas.css and share.js (make sharing read the document title rather than a fixed creature name). Use static HTML with no runtime dependency or trackers. Use optimized WebP images, typically 1440x810, target under 220 KiB each where quality permits; reuse identical assets in galleries, not copies. Keep unoptimized sources outside the published Web directory. Future interactive 3D is optional and separate, load only after explicit player action and benchmark first. Keep existing stable paths. Test all images, links and responsive layout on phone/tablet/desktop before acceptance; check deployment after commit.
