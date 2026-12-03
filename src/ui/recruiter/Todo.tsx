import { Fragment } from 'react';
import { TODO_CONFIRM } from '@/data/profile';

/** Renders text, wrapping each deliberate "[TODO: confirm]" placeholder in a subtle mark. */
export default function Todo({ text }: { text: string }) {
  const parts = text.split(TODO_CONFIRM);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part}
          {i < parts.length - 1 && <mark className="todo">{TODO_CONFIRM}</mark>}
        </Fragment>
      ))}
    </>
  );
}
