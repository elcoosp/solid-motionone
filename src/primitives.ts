import {createMotionState, createStyles, MotionState, style} from "@motionone/dom"
import {Accessor, createEffect} from "solid-js"

import {Options} from "./types.js"

export interface MotionPresenceState {
	initial: boolean
	mount: Accessor<boolean>
}

/** @internal */
export function createAndBindMotionState(
	el: () => Element | undefined,
	options: Accessor<Options>,
	presence_state?: MotionPresenceState,
	parent_state?: MotionState,
): [MotionState, ReturnType<typeof createStyles>] {
	const state = createMotionState(
		presence_state?.initial === false ? {...options(), initial: false} : options(),
		parent_state,
	)

	createEffect(
		() => ({
			skip: presence_state ? !presence_state.mount() : false,
			element: el(),
		}),
		({skip, element}) => {
			if (skip || !element) return

			const unmount = state.mount(element)

			createEffect(
				() => options(),
				(opts) => state.update(opts),
			)

			return () => {
				if (presence_state && options().exit) {
					state.setActive("exit", true)
					element.addEventListener("motioncomplete", unmount)
				} else unmount()
			}
		},
	)

	return [state, createStyles(state.getTarget())] as const
}

/**
 * createMotion provides MotionOne as a compact Solid primitive.
 *
 * @param target Target Element to animate.
 * @param options Options to effect the animation.
 * @param presenceState Optional PresenceContext override.
 * @returns Object to access MotionState
 */
export function createMotion(
	target: Element,
	options: Accessor<Options> | Options,
	presenceState?: MotionPresenceState,
): MotionState {
	const [state, styles] = createAndBindMotionState(
		() => target,
		typeof options === "function" ? options : () => options,
		presenceState,
	)

	for (const key in styles) {
		style.set(target, key, styles[key])
	}

	return state
}

/**
 * motion is a Solid directive that makes binding to elements easier.
 *
 * @param el Target Element to bind to.
 * @param props Options to effect the animation.
 */
export function motion(el: Element, props: Accessor<Options>): void {
	createMotion(el, props)
}
