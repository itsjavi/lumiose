import { ssr, SSRHtml, insertText, attr, spreadAttrs, restProps, mergeProps } from "lumiose/server";
const _s0 = ["<input", ">"];
const _c0 = (h0) => typeof h0 === "string" ? new SSRHtml("<input" + h0 + ">") : ssr(_s0, h0);
const _s1 = [
	"<p",
	"",
	">",
	"</p>"
];
const _c1 = (h0, h1, h2) => typeof h0 === "string" && typeof h1 === "string" && typeof h2 === "string" ? new SSRHtml("<p" + h0 + h1 + ">" + h2 + "</p>") : ssr(_s1, h0, h1, h2);
const noop = () => {};
export function Part(props) {
	const rest = restProps(props, ["on:input", "aria-label"]);
	return _c0(spreadAttrs(mergeProps(rest, {
		get "aria-label"() {
			return props["aria-label"] === void 0 ? "Search" : props["aria-label"];
		},
		get "on:input"() {
			return props["on:input"] === void 0 ? noop : props["on:input"];
		}
	})));
}
export function Caption(props) {
	return _c1(attr("title", props["label"]), attr("data-x", props["data-x"]), insertText(props.info["full name"]));
}
