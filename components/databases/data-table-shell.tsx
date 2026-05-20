import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type DataTableShellProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
  children: React.ReactNode;
};

export function DataTableShell({
  title,
  description,
  action,
  children,
}: DataTableShellProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
