interface SelectRootProps {
  value?: string;
  onValueChange?: (value: string) => void;
}

export function Root(props: SelectRootProps) {
  return <p>{props.value}</p>;
}

const Select = { Root };

export const Choices = () => (
  <main>
    <Select.Root onValueChange={(v: number) => v} />
    <Select.Root unknownProp="oops" />
    <Root client:load onValueChange={(v: string) => v} />
    <Root client:load value="one" />
  </main>
);
