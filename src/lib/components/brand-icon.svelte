<script lang="ts">
	import { siGithub, siGo, siLinkedin, siNpm, siUpwork } from "simple-icons";

	interface Props {
		name: "github" | "go" | "linkedin" | "npm" | "upwork";
		class?: string;
	}

	let { name, class: className }: Props = $props();

	const icons = {
		github: siGithub,
		go: siGo,
		linkedin: siLinkedin,
		npm: siNpm,
		upwork: siUpwork,
	};

	let icon = $derived(icons[name]);
</script>

<svg
	class={className}
	viewBox="0 0 24 24"
	fill="currentColor"
	aria-hidden="true"
	focusable="false"
>
	<path d={icon.path} />
</svg>
