<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import * as d3 from "d3";
  import { watchReducedMotion } from "../lib/reducedMotion";

  interface Props {
    contentWidth?: number;
    contentHeight?: number;
    children?: Snippet<[]>;
  }

  let { contentWidth = 0, contentHeight = 0, children }: Props = $props();

  let svgRef: SVGSVGElement | null = null;
  let animationId: number | null = null;
  let reduceMotion = false;

  function createOrbitalSystem() {
    if (!svgRef || contentWidth <= 0 || contentHeight <= 0) return;

    const svg = d3.select(svgRef);
    svg.selectAll("*").interrupt();
    svg.selectAll("*").remove();

    const svgWidth = 800;
    const svgHeight = 600;
    const centerX = svgWidth / 2;
    const centerY = svgHeight / 2;

    const minRadius = Math.max(contentWidth, contentHeight) / 2 + 30;

    const planets = [
      { id: "planet1", color: "#facc15", radius: 6, orbitRadius: minRadius, speed: 1.2, startAngle: 0 },
      { id: "planet2", color: "#7c3aed", radius: 5, orbitRadius: minRadius + 40, speed: 0.8, startAngle: Math.PI / 2 },
      { id: "planet3", color: "#4ade80", radius: 4, orbitRadius: minRadius + 80, speed: 0.5, startAngle: Math.PI },
      { id: "planet4", color: "#38bdf8", radius: 5, orbitRadius: minRadius + 120, speed: 0.3, startAngle: Math.PI * 1.5 }
    ];

    svg.selectAll(".orbit").data(planets).enter().append("circle")
      .attr("class", "orbit").attr("cx", centerX).attr("cy", centerY)
      .attr("r", d => d.orbitRadius).attr("fill", "none")
      .attr("stroke", "rgba(255, 255, 255, 0.2)").attr("stroke-width", 1).attr("stroke-dasharray", "3,3");

    const planetGroups = svg.selectAll(".planet").data(planets).enter().append("g").attr("class", "planet");

    planetGroups.append("circle").attr("r", d => d.radius * 2.5).attr("fill", d => d.color).attr("opacity", 0.3).attr("filter", "blur(3px)");
    planetGroups.append("circle").attr("r", d => d.radius).attr("fill", d => d.color).attr("stroke", "rgba(255, 255, 255, 0.8)").attr("stroke-width", 1);

    const placePlanets = (elapsed: number) => {
      planetGroups.attr("transform", d => {
        const angle = d.startAngle + elapsed * d.speed;
        const x = centerX + Math.cos(angle) * d.orbitRadius;
        const y = centerY + Math.sin(angle) * d.orbitRadius;
        return `translate(${x}, ${y})`;
      });
    };

    // Reduced motion: one static frame with the planets at their start angles (a quarter turn apart).
    if (reduceMotion) {
      placePlanets(0);
      return;
    }

    let startTime: number | null = null;
    const animate = (timestamp: number) => {
      if (!svgRef) return;
      if (startTime === null) startTime = timestamp;
      placePlanets((timestamp - startTime) * 0.001);
      animationId = window.requestAnimationFrame(animate);
    };

    animationId = window.requestAnimationFrame(animate);
  }

  function reset() {
    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }
    createOrbitalSystem();
  }

  // onDestroy also runs during SSR, so browser-only teardown lives in onMount's cleanup.
  onMount(() => {
    // Calls back immediately with the current preference; reset() redraws (or no-ops until sized).
    const stopWatchingMotion = watchReducedMotion(reduce => {
      reduceMotion = reduce;
      reset();
    });

    return () => {
      stopWatchingMotion();
      if (animationId !== null) {
        window.cancelAnimationFrame(animationId);
        animationId = null;
      }
      if (svgRef) {
        const svg = d3.select(svgRef);
        svg.selectAll("*").interrupt();
        svg.selectAll("*").remove();
      }
    };
  });

  $effect(() => {
    if (contentWidth > 0 && contentHeight > 0) {
      reset();
    }
  });
</script>

<div class="relative">
  <svg bind:this={svgRef} width="800" height="600" class="absolute overflow-visible pointer-events-none" style={`left: ${-(800 / 2 - contentWidth / 2)}px; top: ${-(600 / 2 - contentHeight / 2)}px; z-index: 1`} />
  <div class="relative z-10 pointer-events-auto">
    {@render children?.()}
  </div>
</div>
