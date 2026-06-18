import { ContainerStatus, ContainerCondition, StorageStatus, DemurrageStatus, LocationType, MovementType, VendorType } from '../../types';

type BadgeVariant = 'green' | 'blue' | 'yellow' | 'red' | 'orange' | 'purple' | 'gray' | 'navy';

const variantClasses: Record<BadgeVariant, string> = {
  green: 'bg-green-100 text-green-700',
  blue: 'bg-blue-100 text-blue-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  red: 'bg-red-100 text-red-700',
  orange: 'bg-orange-100 text-orange-700',
  purple: 'bg-purple-100 text-purple-700',
  gray: 'bg-gray-100 text-gray-600',
  navy: 'bg-blue-900 text-white',
};

export function Badge({ variant, children }: { variant: BadgeVariant; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]}`}>
      {children}
    </span>
  );
}

export function ContainerStatusBadge({ status }: { status: ContainerStatus }) {
  const map: Record<ContainerStatus, { label: string; variant: BadgeVariant }> = {
    AVAILABLE: { label: 'Available', variant: 'green' },
    IN_USE: { label: 'In Use', variant: 'blue' },
    IN_STORAGE: { label: 'In Storage', variant: 'yellow' },
    IN_TRANSIT: { label: 'In Transit', variant: 'purple' },
    UNDER_MAINTENANCE: { label: 'Maintenance', variant: 'red' },
  };
  const { label, variant } = map[status] || { label: status, variant: 'gray' as BadgeVariant };
  return <Badge variant={variant}>{label}</Badge>;
}

export function ContainerConditionBadge({ condition }: { condition: ContainerCondition }) {
  const map: Record<ContainerCondition, { label: string; variant: BadgeVariant }> = {
    GOOD: { label: 'Good', variant: 'green' },
    DAMAGED: { label: 'Damaged', variant: 'red' },
    UNDER_REPAIR: { label: 'Under Repair', variant: 'yellow' },
    SCRAP: { label: 'Scrap', variant: 'gray' },
  };
  const { label, variant } = map[condition] || { label: condition, variant: 'gray' as BadgeVariant };
  return <Badge variant={variant}>{label}</Badge>;
}

export function StorageStatusBadge({ status }: { status: StorageStatus }) {
  return <Badge variant={status === 'ACTIVE' ? 'green' : 'gray'}>{status === 'ACTIVE' ? 'Active' : 'Released'}</Badge>;
}

export function DemurrageStatusBadge({ status }: { status: DemurrageStatus }) {
  const map: Record<DemurrageStatus, { label: string; variant: BadgeVariant }> = {
    RUNNING: { label: 'Running', variant: 'red' },
    SETTLED: { label: 'Settled', variant: 'green' },
    WAIVED: { label: 'Waived', variant: 'blue' },
    DISPUTED: { label: 'Disputed', variant: 'yellow' },
  };
  const { label, variant } = map[status] || { label: status, variant: 'gray' as BadgeVariant };
  return <Badge variant={variant}>{label}</Badge>;
}

export function LocationTypeBadge({ type }: { type: LocationType }) {
  const map: Record<LocationType, { label: string; variant: BadgeVariant }> = {
    PORT: { label: 'Port', variant: 'navy' },
    DEPOT: { label: 'Depot', variant: 'blue' },
    YARD: { label: 'Yard', variant: 'green' },
    WAREHOUSE: { label: 'Warehouse', variant: 'purple' },
    CUSTOMER: { label: 'Customer', variant: 'orange' },
    OTHER: { label: 'Other', variant: 'gray' },
  };
  const { label, variant } = map[type] || { label: type, variant: 'gray' as BadgeVariant };
  return <Badge variant={variant}>{label}</Badge>;
}

export function MovementTypeBadge({ type }: { type: MovementType }) {
  return (
    <Badge variant={type === 'IN' ? 'green' : 'orange'}>
      {type === 'IN' ? '↓ IN' : '↑ OUT'}
    </Badge>
  );
}

export function VendorTypeBadge({ type }: { type: VendorType }) {
  const map: Record<VendorType, { label: string; variant: BadgeVariant }> = {
    TRUCKING: { label: 'Trucking', variant: 'blue' },
    DEPOT: { label: 'Depot', variant: 'green' },
    SHIPPING: { label: 'Shipping', variant: 'navy' },
    CUSTOMS: { label: 'Customs', variant: 'purple' },
    INSURANCE: { label: 'Insurance', variant: 'orange' },
    OTHER: { label: 'Other', variant: 'gray' },
  };
  const { label, variant } = map[type] || { label: type, variant: 'gray' as BadgeVariant };
  return <Badge variant={variant}>{label}</Badge>;
}
