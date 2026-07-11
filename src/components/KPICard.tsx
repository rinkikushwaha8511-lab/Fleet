import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface KPICardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  variant?: 'default' | 'destructive' | 'warning';
}

const iconStyles = {
  default: 'bg-primary/10 text-primary shadow-[0_0_20px_-5px_hsl(var(--primary)/0.3)]',
  destructive: 'bg-destructive/10 text-destructive shadow-[0_0_20px_-5px_hsl(var(--destructive)/0.3)]',
  warning: 'bg-status-off-duty/10 text-status-off-duty shadow-[0_0_20px_-5px_hsl(var(--status-off-duty)/0.3)]',
};

const borderGlow = {
  default: 'hover:border-primary/30 hover:shadow-[0_0_30px_-10px_hsl(var(--primary)/0.2)]',
  destructive: 'hover:border-destructive/30 hover:shadow-[0_0_30px_-10px_hsl(var(--destructive)/0.2)]',
  warning: 'hover:border-status-off-duty/30 hover:shadow-[0_0_30px_-10px_hsl(var(--status-off-duty)/0.2)]',
};

export const KPICard = ({ icon: Icon, label, value, variant = 'default' }: KPICardProps) => (
  <motion.div whileHover={{ y: -4, scale: 1.02 }} transition={{ type: 'spring', stiffness: 300 }}>
    <Card className={`glass border-border/30 transition-all duration-300 ${borderGlow[variant]}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{label}</p>
            <p className="text-3xl font-bold mt-1 tracking-tight">{value}</p>
          </div>
          <div className={`p-3.5 rounded-2xl ${iconStyles[variant]}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);
