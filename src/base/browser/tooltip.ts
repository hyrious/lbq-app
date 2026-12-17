import './tooltip.css';
import { Disposable } from '../common/lifecycle.ts';
import { $, listen } from './dom.ts';

let nextId = 0;
let instantHoverUntil = 0;

export class Tooltip extends Disposable {
	private readonly element = $('.tooltip.popover', { popover: 'hint', role: 'tooltip' });
	private readonly target: HTMLElement;
	private readonly description: string | null;
	private readonly text: string;
	private pinned = false;
	private timer: ReturnType<typeof setTimeout> | undefined;

	constructor(target: HTMLElement, text: string) {
		super();
		this.target = target;
		this.text = text;
		this.description = target.getAttribute('aria-describedby');
		this.element.id = `tooltip-${++nextId}`;
		this.element.textContent = text;
		target.setAttribute('aria-describedby', [this.description, this.element.id].filter(Boolean).join(' '));
		target.after(this.element);
		this.register(listen(target, 'pointerenter', () => this.schedule(performance.now() < instantHoverUntil)));
		this.register(listen(target, 'pointerleave', () => this.hide(true)));
		this.register(listen(target, 'focus', () => this.schedule()));
		this.register(listen(target, 'blur', () => this.hide()));
		this.register(listen(target, 'pointerdown', () => this.hide()));
		this.register(listen(target, 'keydown', event => {
			if (event.key == 'Escape') this.hide();
		}));
		const owner = target.closest<HTMLElement>('[popover]');
		if (owner) this.register(listen(owner, 'beforetoggle', event => {
			if (event.newState == 'closed') this.hide();
		}));
	}

	private schedule(instant = false): void {
		if (this.pinned) return;
		clearTimeout(this.timer);
		if (instant) this.show(true);
		else this.timer = setTimeout(() => this.show(false), 500);
	}

	private show(instant: boolean): void {
		if (!this.target.checkVisibility()) return;
		this.element.classList.toggle('instant', instant);
		this.element.showPopover({ source: this.target });
	}

	private hide(pointerLeave = false): void {
		clearTimeout(this.timer);
		if (this.pinned || !this.element.matches(':popover-open')) return;
		if (pointerLeave) {
			instantHoverUntil = performance.now() + 200;
			this.element.classList.add('instant');
		}
		this.element.hidePopover();
	}

	/** Keep this tooltip visible alongside other pinned tooltips. */
	pin(content: Node | string): void {
		this.unpin();
		this.hide();
		this.pinned = true;
		this.element.popover = 'manual';
		this.element.replaceChildren(content);
		this.show(false);
	}

	unpin(): void {
		if (!this.pinned) return;
		this.pinned = false;
		this.hide();
		this.element.popover = 'hint';
		this.element.textContent = this.text;
	}

	override dispose(): void {
		this.unpin();
		this.hide();
		this.element.remove();
		if (this.description == null) this.target.removeAttribute('aria-describedby');
		else this.target.setAttribute('aria-describedby', this.description);
		super.dispose();
	}
}
