import type { CSSProperties, ReactNode } from 'react';

interface DashboardPanelProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  headerAction?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  id?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

function DashboardPanel({
  title,
  description,
  icon,
  headerAction,
  children,
  className = '',
  style,
  id,
  collapsible = false,
  defaultOpen = true,
}: DashboardPanelProps) {
  const panelStyle: CSSProperties = {
    backgroundColor: 'var(--color-surface)',
    borderColor: 'var(--color-border)',
    boxShadow: 'var(--shadow-sm)',
    ...style,
  };

  const headingStyle = {
    color: 'var(--color-text)',
  };

  const descriptionStyle = {
    color: 'var(--color-text-secondary)',
  };

  const panelClassName = `rounded-xl border ${className}`;

  if (collapsible) {
    return (
      <details
        id={id}
        className={`${panelClassName} group`}
        style={panelStyle}
        open={defaultOpen}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 [&::-webkit-details-marker]:hidden">
          <div>
            <div className="flex items-center gap-2">
              {icon && (
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {icon}
                </span>
              )}
              <h3
                className="text-sm font-bold"
                style={headingStyle}
              >
                {title}
              </h3>
            </div>

            {description && (
              <p
                className="mt-0.5 text-xs"
                style={descriptionStyle}
              >
                {description}
              </p>
            )}
          </div>

          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform group-open:rotate-180"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m6 9 6 6 6-6"
              />
            </svg>
          </span>
        </summary>

        <div
          className="border-t p-4"
          style={{ borderColor: 'var(--color-border-subtle)' }}
        >
          {children}
        </div>
      </details>
    );
  }

  return (
    <section
      id={id}
      className={`${panelClassName} flex flex-col p-4`}
      style={panelStyle}
    >
      <div className="mb-3 flex shrink-0 flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {icon && (
              <span
                aria-hidden="true"
                className="inline-flex shrink-0"
                style={{ color: 'var(--color-primary-text)' }}
              >
                {icon}
              </span>
            )}
            <h3
              className="text-sm font-bold"
              style={headingStyle}
            >
              {title}
            </h3>
          </div>

          {description && (
            <p
              className="mt-0.5 text-xs"
              style={descriptionStyle}
            >
              {description}
            </p>
          )}
        </div>

        {headerAction && (
          <div className="shrink-0">{headerAction}</div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  );
}

export default DashboardPanel;
