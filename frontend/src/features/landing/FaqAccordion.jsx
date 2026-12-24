import clsx from 'clsx';
import { useId, useState } from 'react';

/** Reference FAQ rows: sand pills with a plus that turns into a minus. */
export default function FaqAccordion({ items }) {
  const [openIndex, setOpenIndex] = useState(0);
  const baseId = useId();

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item, index) => {
        const open = openIndex === index;
        const panelId = `${baseId}-panel-${index}`;
        const buttonId = `${baseId}-button-${index}`;
        return (
          <div key={item.question} className="rounded-[10px] bg-sand px-5">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? -1 : index)}
                className="relative flex w-full items-center py-5 pl-10 text-left text-base font-normal tracking-normal text-ink"
              >
                <span className="absolute top-1/2 left-0 size-4 -translate-y-1/2 opacity-40" aria-hidden>
                  <span className="absolute top-1/2 left-0 h-0.5 w-4 -translate-y-1/2 rounded-full bg-black" />
                  <span className={clsx('absolute top-0 left-1/2 h-4 w-0.5 -translate-x-1/2 rounded-full bg-black transition-transform duration-200', open && 'scale-y-0')} />
                </span>
                {item.question}
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!open} className="pb-5 pl-10 text-[15px] text-ink/60">
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
