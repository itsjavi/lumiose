const noop = () => {};

export function Part({ "on:input": onInput = noop, "aria-label": label = "Search", ...rest }: Props) {
  return <input {...rest} aria-label={label} on:input={onInput} />;
}

export function Caption(props: Props) {
  const { "data-x": x, "label": title, info: { "full name": name } } = props;
  return <p title={title} data-x={x}>{name}</p>;
}
