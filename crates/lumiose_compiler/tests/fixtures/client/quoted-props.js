import { template, bind, setAttr, insertText, restProps, mergeProps, spread } from "lumiose/dom";
const _t0 = /* @__PURE__ */ template(`<input>`);
const _t1 = /* @__PURE__ */ template(`<p> `);
const _a0 = (el, v) => setAttr(el, "title", v);
const _a1 = (el, v) => setAttr(el, "data-x", v);
const noop = () => {};
export function Part(props) {
	const rest = restProps(props, ["on:input", "aria-label"]);
	const _el = _t0();
	spread(_el, () => mergeProps(rest, {
		get "aria-label"() {
			return props["aria-label"] === void 0 ? "Search" : props["aria-label"];
		},
		get "on:input"() {
			return props["on:input"] === void 0 ? noop : props["on:input"];
		}
	}));
	return _el;
}
export function Caption(props) {
	const _el2 = _t1(), _text = _el2.firstChild;
	bind(_el2, () => props["label"], _a0);
	bind(_el2, () => props["data-x"], _a1);
	insertText(_text, () => props.info["full name"]);
	return _el2;
}
