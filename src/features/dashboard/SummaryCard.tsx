import { Card } from "@/components/ui/Card";

interface SummaryCardProps {
  label: string;
  value: string;
  tone?: "default" | "danger" | "success";
}

const TONE_CLASS: Record<NonNullable<SummaryCardProps["tone"]>, string> = {
  default: "text-slate-900",
  danger: "text-red-700",
  success: "text-green-700",
};

export function SummaryCard({ label, value, tone = "default" }: SummaryCardProps) {
  return (
    <Card>
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${TONE_CLASS[tone]}`}>{value}</p>
    </Card>
  );
}
