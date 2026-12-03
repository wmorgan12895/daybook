export function First() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      {/* the first button opens it */}
      <button onClick={() => setOpen(true)} type="button" />
      <button onClick={() => save(open)} type="button" />
      <button
        onClick={() => {
          setOpen(false);
        }}
        type="button"
      />
    </div>
  );
}

const Second = () => <span />;

export { Second };
