<script lang="ts">
  import Missions from "./components/Missions.svelte";
  import NightSky from "./components/NightSky.svelte";
  import OrbitalPlanets from "./components/OrbitalPlanets.svelte";
  import { onMount } from "svelte";

  let contentEl: HTMLDivElement | null = null;
  let contentWidth = $state(0);
  let contentHeight = $state(0);

  onMount(() => {
    if (!contentEl) return;
    contentHeight = contentEl.clientHeight;
    contentWidth = contentEl.clientWidth;
  });
</script>

<!-- The document scrolls, so Space, Page Down and End work on load. Keep these wrappers on overflow-x-clip:
     overflow-x-hidden would make them scroll containers, which ignore those keys until focused. -->
<div class="relative text-stone-50 font-mono overflow-x-clip bg-gradient-to-b from-[#1a1a2e] to-[#0f0f1a] bg-fixed pointer-coarse:bg-none min-h-screen">
  <!-- The backdrop stays put while the page scrolls. iOS Safari may not support bg-fixed, so touch devices get a
       fixed element. Elsewhere that would put the text on its own layer and change how Chromium smooths it. -->
  <div class="hidden pointer-coarse:block fixed inset-x-0 top-0 h-screen bg-gradient-to-b from-[#1a1a2e] to-[#0f0f1a]"></div>
  <NightSky>
    <main class="h-screen w-screen flex justify-center items-center overflow-hidden font-sans">
      <div class="relative flex justify-center items-center">
        <OrbitalPlanets {contentWidth} {contentHeight}>
          <div class="text-center px-8" bind:this={contentEl}>
            <h1 class="text-6xl tracking-wide whitespace-nowrap">- 宇宙 -</h1>
            <p class="mt-1">
              from <a href="https://tomo.uchuu.dev" class="hover:underline">thomas</a> & friends
            </p>
          </div>
        </OrbitalPlanets>
      </div>
    </main>

    <Missions />

    <section class="max-w-screen-md mx-auto p-4 mt-12">
      <p class="text-center">
        <a href="https://github.com/uchuudev" class="hover:underline">Github</a>
      </p>
    </section>
  </NightSky>
</div>