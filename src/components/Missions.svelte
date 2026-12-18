<script lang="ts">
  import { missions } from "../data/missions";
  import MissionCard from "./MissionCard.svelte";
</script>

<section class="max-w-screen-md mx-auto p-4" id="missions" aria-labelledby="missions-heading">
  <h3 id="missions-heading" class="text-4xl mb-8">Missions</h3>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
    {#each missions as mission (mission.id)}
      <MissionCard {mission} />
    {/each}
  </div>
</section>
