import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from 'react';

/** Small set of reusable form pieces. Swap for shadcn/ui components when you add them. */

export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <header className="safe-top sticky top-0 z-10 flex items-center justify-between border-b border-brand bg-stone-50/95 px-4 py-3 backdrop-blur mb-10">
      <h1 className="text-xl font-semibold">{title}</h1>
      {action}
    </header>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-stone-600">{label}</span>
      {children}
    </label>
  );
}

const control =
  'min-h-11 rounded-lg border border-stone-300 bg-white px-3 text-base focus:border-brand focus:outline-none';

export const Input = (props: InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} className={`${control} ${props.className ?? ''}`} />
);

export const Select = (props: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...props} className={`${control} ${props.className ?? ''}`} />
);

export function Button({
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' }) {
  const style =
    variant === 'primary'
      ? 'bg-brand text-white disabled:opacity-50'
      : 'text-brand hover:bg-brand-light';
  return (
    <button
      {...props}
      className={`min-h-11 rounded-lg px-4 font-medium ${style} ${props.className ?? ''}`}
    />
  );
}

export function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="flex gap-1" role={onChange ? 'radiogroup' : undefined} aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(n)}
            className={`min-h-11 min-w-11 text-2xl ${n <= value ? 'text-amber-500' : 'text-stone-300'}`}
          >
            ★
          </button>
        ) : (
          <span key={n} className={n <= value ? 'text-amber-500' : 'text-stone-300'}>
            ★
          </span>
        ),
      )}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-4 py-10 text-center text-stone-500">{children}</p>;
}

export function ErrorText({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-red-700">
      {error instanceof Error ? error.message : 'Something went wrong'}
    </p>
  );
}

export const humanize = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replaceAll('_', ' ');
