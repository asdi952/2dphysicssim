<script>
    import { onMount } from "svelte";
	import { buttons, canvas, main, signal_canvasloaded } from "./main";
    import { delay } from "./resource";

	onMount(async ()=>{
		signal_canvasloaded.activate()
		console.log()
	})
	
</script> 



<div class="flex flex-row gap-2 items-start justify-center min-h-screen pt-10 bg-gray-900">
	<canvas
		bind:this={canvas.elm} width={canvas.width} height={canvas.height}
		class="bg-black border-2 border-blue-500"
	></canvas>
	<div class="overflow-y-auto overflow-x-clip pr-2" style="height:{canvas.height}px;">
		<div class="flex flex-col  gap-2 h-auto w-[100px] bg-gray-600 p-2  " >
			{#each buttons as b, i}
			<button class="w-full h-full bg-blue-400 hover:bg-blue-500 active:bg-blue-600" onclick={()=>{b.func()}}>{b.name}</button>
			{/each}
			<!-- <button class="w-full h-full bg-blue-400 hover:bg-blue-500 active:bg-blue-600 mr-2">restart</button> -->
			<!-- <button class="w-full h-full bg-blue-400 hover:bg-blue-500 active:bg-blue-600">restart</button> -->
		</div>
	</div>
</div>


<style>
	/* Scrollbar width */
	div.overflow-y-auto::-webkit-scrollbar {
	  width: 8px;
	}
	/* Track (background) */
	div.overflow-y-auto::-webkit-scrollbar-track {
	  background: #4b5563; /* Tailwind gray-600 */
	  border-radius: 4px;
	}
	/* Thumb (the draggable handle) */
	div.overflow-y-auto::-webkit-scrollbar-thumb {
	  background-color: #2563eb; /* Tailwind blue-600 */
	  border-radius: 4px;
	  border: 2px solid #4b5563; /* Same as track for spacing */
	}
	/* Thumb hover */
	div.overflow-y-auto::-webkit-scrollbar-thumb:hover {
	  background-color: #1d4ed8; /* Tailwind blue-700 */
	}
  
	/* Firefox */
	div.overflow-y-auto {
	  scrollbar-width: thin;
	  scrollbar-color: #2563eb #4b5563;
	}
</style>