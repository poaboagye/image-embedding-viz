// One tooltip for every element with a data-tip attribute, such as the option buttons.
// It shows at once on hover or keyboard focus, sits above the element (below it near the top of the window)
// and stays inside the window.

export function installTooltips(): void
{
	const tip = document.createElement("div");
	tip.className = "option-tip";
	tip.id = "optionTip";
	tip.setAttribute("role", "tooltip");
	tip.hidden = true;
	document.body.appendChild(tip);

	let current: HTMLElement = null;
	const gap = 8;

	function show(el: HTMLElement): void
	{
		const text = el.getAttribute("data-tip");
		if (!text)
		{
			return;
		}
		if (current && current !== el)
		{
			current.removeAttribute("aria-describedby");
		}
		current = el;
		tip.textContent = text;
		tip.hidden = false;
		el.setAttribute("aria-describedby", "optionTip");
		const r = el.getBoundingClientRect();
		const t = tip.getBoundingClientRect();
		let top = r.top - t.height - gap;
		if (top < gap)
		{
			top = r.bottom + gap;
		}
		let left = r.left + r.width / 2 - t.width / 2;
		left = Math.max(gap, Math.min(left, window.innerWidth - t.width - gap));
		tip.style.top = `${top}px`;
		tip.style.left = `${left}px`;
	}

	function hide(): void
	{
		if (current)
		{
			current.removeAttribute("aria-describedby");
		}
		current = null;
		tip.hidden = true;
	}

	function tipTarget(target: EventTarget): HTMLElement
	{
		return target instanceof Element ? target.closest("[data-tip]") as HTMLElement : null;
	}

	document.addEventListener("mouseover", (e: MouseEvent) =>
	{
		const el = tipTarget(e.target);
		if (el)
		{
			show(el);
		}
		else if (current)
		{
			hide();
		}
	});
	document.addEventListener("focusin", (e: FocusEvent) =>
	{
		const el = tipTarget(e.target);
		if (el)
		{
			show(el);
		}
	});
	document.addEventListener("focusout", hide);
	document.addEventListener("keydown", (e: KeyboardEvent) =>
	{
		if (e.key === "Escape")
		{
			hide();
		}
	});
	window.addEventListener("scroll", hide, true);
	window.addEventListener("resize", hide);
}
