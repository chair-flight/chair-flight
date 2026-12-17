export const renderQuestionExplanation = (
  explanation: string,
  variables: Record<string, string | number>,
) => {
  return explanation.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (_, name: string) => {
    if (!Object.hasOwn(variables, name)) {
      throw new Error(`Unknown explanation variable "${name}".`);
    }
    return String(variables[name]);
  });
};
