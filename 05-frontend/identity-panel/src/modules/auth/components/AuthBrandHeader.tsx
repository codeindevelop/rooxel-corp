import { Link } from 'react-router';

interface AuthBrandHeaderProps {
  title: string;
  description?: string;
}

export function AuthBrandHeader({ title, description }: AuthBrandHeaderProps) {
  return (
    <div className="mb-8 text-center">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
          R
        </span>
        <span>ROOXEL</span>
      </Link>
      <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
      {description ? (
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
