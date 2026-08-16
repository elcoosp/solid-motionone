import {createComponent, dynamic, type JSX} from "@solidjs/web"
import {createContext, createSignal, type FlowProps} from "solid-js"
import {MotionState} from "@motionone/dom"

import type {MotionComponentProps, MotionProxy, MotionProxyComponent} from "./types.js"
import {createAndBindMotionState} from "./primitives.js"

/** Inlined from @solid-primitives/props — merges two CSS style values */
function combineStyle(
	a: JSX.CSSProperties | string | undefined,
	b: Record<string, string> | undefined,
): JSX.CSSProperties | string {
	if (!a) return b as any
	if (!b) return a
	if (typeof a === "string") return a
	return {...a, ...b}
}

export const ParentContext = createContext<MotionState>()

/** @internal */
export const MotionComponent = (
	props: MotionComponentProps & {
		tag?: string
		ref?: any
		style?: JSX.CSSProperties | string
	},
): JSX.Element => {
	const {
		initial,
		animate,
		inView,
		inViewOptions,
		hover,
		press,
		variants,
		transition,
		exit,
		tag,
		ref,
		style: propStyle,
		children,
		...attrs
	} = props

	const options = {initial, animate, inView, inViewOptions, hover, press, variants, transition, exit}

	let root = createSignal<Element | undefined>(undefined)

	const [state, motionStyle] = createAndBindMotionState(
		() => root[0](),
		() => ({...options}),
		undefined,
	)

	const Tag = dynamic(() => tag || "div")

	// `tag` is destructured out above, so `attrs` (a plain object built by the
	// proxy) never carries it — no `tag` attribute leaks onto the element.
	return (
		<ParentContext value={state}>
			<Tag
				{...attrs}
				ref={(el: Element) => {
					root[1](el)
					ref?.(el)
				}}
				style={combineStyle(propStyle, motionStyle)}
			>
				{children}
			</Tag>
		</ParentContext>
	)
}

/**
 * Renders an animatable HTML or SVG element.
 *
 * @component
 * Animation props:
 * - `animate` a target of values to animate to. Accepts all the same values and keyframes as Motion One's [animate function](https://motion.dev/dom/animate). This prop is **reactive** – changing it will animate the transition element to the new state.
 * - `transition` for changing type of animation
 * - `initial` a target of values to animate from when the element is first rendered.
 * - `exit` a target of values to animate to when the element is removed. The element must be a direct child of the `<Presence>` component.
 *
 * @example
 * ```tsx
 * <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}/>
 * ```
 *
 * Interaction animation props:
 *
 * - `inView` animation target for when the element is in view
 * - `hover` animate when hovered
 * - `press` animate when pressed
 *
 * @example
 * ```tsx
 * <Motion.div hover={{ scale: 1.2 }} press={{ scale: 0.9 }}/>
 * ```
 */
export const Motion = new Proxy(MotionComponent, {
	get:
		(_, tag: string): MotionProxyComponent<any> =>
		(props: any) => {
			// Build a *plain* object from the (possibly proxied) Solid props so the
			// element `tag` is a normal own property and every motion prop
			// (`initial`, `animate`, ...) is carried over. Passing a plain object
			// means MotionComponent's rest-destructure cleanly excludes `tag`
			// instead of leaving a getter that `dynamic` re-applies as an attribute.
			const merged: Record<string, unknown> = {}
			for (const key of Object.keys(props)) merged[key] = props[key]
			merged["tag"] = tag
			return createComponent(MotionComponent, merged as any)
		},
}) as MotionProxy
