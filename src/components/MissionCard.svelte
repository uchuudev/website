<script lang="ts">
  import {
    DEFAULT_EDGE_FADE,
    MISSION_IMAGE_HEIGHT,
    MISSION_IMAGE_WIDTH,
    type Mission,
  } from "../data/missions";

  interface Props {
    mission: Mission;
  }

  const { mission }: Props = $props();

  const fade = $derived({ ...DEFAULT_EDGE_FADE, ...mission.edgeFade });

  // An elliptical vignette removes the corners, so no rectangle shows against the page;
  // the linear fades let a single edge (e.g. a lighter bottom) dissolve further.
  const mask = $derived(
    [
      `radial-gradient(ellipse closest-side, #000 ${fade.vignette}%, transparent 100%)`,
      `linear-gradient(to right, transparent 0%, #000 ${fade.left}%, #000 ${100 - fade.right}%, transparent 100%)`,
      `linear-gradient(to bottom, transparent 0%, #000 ${fade.top}%, #000 ${100 - fade.bottom}%, transparent 100%)`,
    ].join(", "),
  );

  const imageStyle = $derived(
    [
      `mask-image: ${mask}`,
      `-webkit-mask-image: ${mask}`,
      "mask-composite: intersect",
      "-webkit-mask-composite: source-in, source-in",
      "mask-size: 100% 100%",
      "mask-repeat: no-repeat",
    ].join("; "),
  );
</script>

<article>
  <img
    src={mission.image.src}
    alt={mission.image.alt}
    width={MISSION_IMAGE_WIDTH}
    height={MISSION_IMAGE_HEIGHT}
    loading="lazy"
    decoding="async"
    class="block w-full h-auto aspect-video"
    style={imageStyle}
  />
  <h3 class="mt-4 font-mono text-2xl" style={`color: ${mission.accent};`}>
    {#if mission.href}
      <a href={mission.href} class="hover:underline">{mission.name}</a>
    {:else}
      {mission.name}
    {/if}
  </h3>
  <div
    class="mt-2 h-0.5 w-8 rounded-full"
    style={`background-color: ${mission.accent}; opacity: 0.6;`}
  ></div>
  <p class="mt-3 text-stone-50/80">{mission.description}</p>
</article>
