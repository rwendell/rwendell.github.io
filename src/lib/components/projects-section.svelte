<script lang="ts">
	import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
	import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
	import BrandIcon from "$lib/components/brand-icon.svelte";
	import ProjectCard from "$lib/components/project-card.svelte";
	import { Button } from "$lib/components/ui/button/index.js";
	import { projects } from "$lib/data/projects";
	import { site } from "$lib/data/site";

	const pageSize = 6;
	const pageCount = Math.ceil(projects.length / pageSize);
	let page = $state(1);
	let visibleProjects = $derived(
		projects.slice((page - 1) * pageSize, page * pageSize)
	);

	function goTo(next: number) {
		page = next;
		document.getElementById("projects")?.scrollIntoView();
	}
</script>

<section id="projects" class="scroll-mt-24 py-20 sm:py-28">
	<div class="container-page">
		<div class="flex flex-wrap items-end justify-between gap-4">
			<h2
				class="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl"
			>
				Projects
			</h2>
			<Button
				variant="outline"
				href={site.github}
				target="_blank"
				rel="noreferrer"
				class="gap-2"
			>
				<BrandIcon name="github" class="size-4" />
				More on GitHub
			</Button>
		</div>

		<div class="mt-6 grid gap-5 md:grid-cols-2">
			{#each visibleProjects as project (project.slug)}
				<ProjectCard {project} />
			{/each}
		</div>

		{#if pageCount > 1}
			<nav
				class="mt-8 flex items-center justify-center gap-3"
				aria-label="Project pages"
			>
				<Button
					variant="outline"
					size="icon-sm"
					disabled={page === 1}
					onclick={() => goTo(page - 1)}
					aria-label="Previous projects page"
				>
					<ChevronLeftIcon />
				</Button>
				<span class="mono-label text-muted-foreground" aria-live="polite">
					Page {page} of {pageCount}
				</span>
				<Button
					variant="outline"
					size="icon-sm"
					disabled={page === pageCount}
					onclick={() => goTo(page + 1)}
					aria-label="Next projects page"
				>
					<ChevronRightIcon />
				</Button>
			</nav>
		{/if}
	</div>
</section>
