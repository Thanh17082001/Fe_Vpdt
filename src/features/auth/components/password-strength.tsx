interface PasswordStrengthBarProps {
  password: string;
}

export function PasswordStrengthBar({ password }: PasswordStrengthBarProps) {
  if (!password) return null;

  // Tính điểm độ mạnh mật khẩu
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const strengthLabels = ["Rất yếu", "Yếu", "Trung bình", "Khá mạnh", "Rất mạnh"];
  const strengthColors = [
    "bg-destructive",
    "bg-destructive",
    "bg-orange-500",
    "bg-primary",
    "bg-emerald-500",
  ];

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">Độ an toàn mật khẩu:</span>
        <span className="font-medium text-foreground">{strengthLabels[score]}</span>
      </div>
      <div className="flex h-1.5 w-full gap-1.5">
        {[0, 1, 2, 3].map((step) => (
          <div
            key={step}
            className={`h-full flex-1 rounded-full transition-all duration-300 ${
              step < score ? strengthColors[score] : "bg-muted"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
