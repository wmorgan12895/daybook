const mode = import.meta.env.MODE;

export async function load() {
  return await fetch(`/api/entries?mode=${mode}`);
}
