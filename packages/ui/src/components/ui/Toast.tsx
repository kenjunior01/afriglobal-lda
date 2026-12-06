import { Toaster as SonnerToaster, type ToasterProps } from 'sonner';

export function Toaster({ className, ...props }: ToasterProps) {
  return (
    <SonnerToaster
      className={className}
      theme="system"
      toastOptions={{
        classNames: {
          toast: 'bg-card border border-border',
          description: 'text-muted-foreground',
          actionButton: 'bg-primary text-primary-foreground hover:bg-primary/90',
          cancelButton: 'bg-muted text-muted-foreground hover:bg-muted/80',
        },
      }}
      {...props}
    />
  );
}

export { toast } from 'sonner';