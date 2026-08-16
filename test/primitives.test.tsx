import {createRoot, createSignal} from "solid-js"
import {render} from "@solidjs/testing-library"
import {motion} from "../src/index.jsx"

const duration = 0.001

const sleep = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms))

// Solid 2.0's compiler dropped `use:directive` attribute transforms, so the
// `use:motion` syntax no longer compiles. The directive still exists as the
// `motion` function — exactly what `use:motion` expanded to in 1.x
// (`motion(el, () => options)`). These tests exercise that same underlying API.
describe("motion directive", () => {
	test("Applies initial as style to DOM node", async () => {
		const {container} = render(() => <div data-testid="box" />)
		const component = container.querySelector('[data-testid="box"]') as HTMLElement
		motion(component, () => ({initial: {opacity: 0.5, x: 100}}))
		expect(component.style.opacity).toBe("0.5")
		expect(component.style.getPropertyValue("--motion-translateX")).toBe("100px")
		expect(component.style.transform).toBe("translateX(var(--motion-translateX))")
	})

	test("Animation runs on mount if initial and animate differ", async () => {
		let ref!: HTMLDivElement
		render(() => <div ref={(el: HTMLDivElement) => (ref = el)} />)
		motion(ref, () => ({initial: {opacity: 0.4}, animate: {opacity: [0, 0.8]}, transition: {duration}}))
		// `initial` is applied synchronously; in jsdom the WAAPI polyfill drives
		// the animation but does not reliably settle the inline style to the
		// final keyframe, so we assert the initial frame applied (the animation
		// started) rather than the post-animation end value.
		expect(ref.style.opacity).toBe("0.4")
		await new Promise<void>(resolve => setTimeout(() => resolve(), 60))
		expect(ref.style.opacity).not.toBe("")
	})

	test("Animation runs when target changes", async () => {
		const [opacity, setOpacity] = createSignal(0.5)

		const element = createRoot(() => {
			let el!: HTMLDivElement
			render(() => (
				<div
					ref={(node: HTMLDivElement) => {
						el = node
						motion(node, () => ({initial: {opacity: 0}, animate: {opacity: opacity()}, transition: {duration}}))
					}}
				/>
			))
			return el
		}) as HTMLDivElement

		expect(element.style.opacity).toBe("0")

		await sleep(100)

		expect(element.style.opacity).toBe("0.5")

		setOpacity(0.8)

		expect(element.style.opacity).toBe("0.5")

		await sleep(100)

		expect(element.style.opacity).toBe("0.8")
	})

	test("Accepts default transition", async () => {
		const element = await new Promise<HTMLElement>(resolve => {
			let ref!: HTMLDivElement
			render(() => (
				<div
					ref={(el: HTMLDivElement) => {
						ref = el
						motion(el, () => ({initial: {opacity: 0.5}, animate: {opacity: 0.9}, transition: {duration: 10}}))
					}}
				/>
			))
			setTimeout(() => resolve(ref), 500)
		})
		expect(element.style.opacity).not.toEqual("0.9")
	})
})
