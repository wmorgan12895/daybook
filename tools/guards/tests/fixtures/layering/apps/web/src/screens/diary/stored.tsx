export function readStored(): unknown {
  return JSON.parse(localStorage.getItem("x") ?? "null");
}

export const link = `/day/${1}`;
