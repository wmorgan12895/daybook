export function Good({ items }: { readonly items: readonly string[] }) {
  const [, setChosen] = useState("");
  const choose = () => setChosen(items[0] ?? "");
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
      <button onClick={choose} type="button" />
    </ul>
  );
}
