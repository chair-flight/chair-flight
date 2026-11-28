export const dedent = (strings: TemplateStringsArray, ...values: unknown[]) => {
  const text = strings.reduce((result, string, index) => {
    return (
      result + string + (index < values.length ? String(values[index]) : "")
    );
  }, "");
  const lines = text
    .replace(/^(?:[^\S\n]*\n)+|(?:\n[^\S\n]*)+$/g, "")
    .split("\n");
  const indents = lines
    .filter((line) => line.trim())
    .map((line) => line.search(/\S/));
  const indent = Math.min(...indents);
  return lines.map((line) => line.slice(indent)).join("\n");
};
