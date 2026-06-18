export type ContainerSize = 'TWENTY_FT' | 'FORTY_FT' | 'FORTY_HC' | 'FORTY_FIVE_FT' | 'TEN_FT';
export type ContainerType = 'DRY' | 'REEFER' | 'OPEN_TOP' | 'FLAT_RACK' | 'TANK' | 'BULK' | 'SPECIAL';
export type ContainerCondition = 'GOOD' | 'DAMAGED' | 'UNDER_REPAIR' | 'SCRAP';
export type ContainerStatus = 'AVAILABLE' | 'IN_USE' | 'IN_STORAGE' | 'IN_TRANSIT' | 'UNDER_MAINTENANCE';
export type LocationType = 'PORT' | 'DEPOT' | 'YARD' | 'WAREHOUSE' | 'CUSTOMER' | 'OTHER';
export type MovementType = 'IN' | 'OUT';
export type StorageStatus = 'ACTIVE' | 'RELEASED';
export type VendorType = 'TRUCKING' | 'DEPOT' | 'SHIPPING' | 'CUSTOMS' | 'INSURANCE' | 'OTHER';
export type DemurrageStatus = 'RUNNING' | 'SETTLED' | 'WAIVED' | 'DISPUTED';
export type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF';

export interface User {
  id: string;
  username: string;
  name: string;
  email?: string;
  role: UserRole;
  createdAt: string;
  updatedAt?: string;
}

export interface Container {
  id: string;
  containerNumber: string;
  size: ContainerSize;
  type: ContainerType;
  condition: ContainerCondition;
  status: ContainerStatus;
  shippingLineId?: string;
  vendorId?: string;
  notes?: string;
  shippingLine?: { name: string; code: string };
  vendor?: { name: string; code: string };
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  name: string;
  code: string;
  type: LocationType;
  address?: string;
  city: string;
  province?: string;
  country: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}

export interface ContainerMovement {
  id: string;
  movementCode: string;
  containerId: string;
  locationId: string;
  type: MovementType;
  movementDate: string;
  truckPlate?: string;
  driverName?: string;
  sealNumber?: string;
  bookingNumber?: string;
  blNumber?: string;
  notes?: string;
  container?: { containerNumber: string; size: string; type: string };
  location?: { name: string; code: string };
  createdAt: string;
}

export interface ContainerStorage {
  id: string;
  containerId: string;
  locationId: string;
  startDate: string;
  endDate?: string;
  bayNumber?: string;
  rowNumber?: string;
  tierNumber?: string;
  status: StorageStatus;
  notes?: string;
  container?: { containerNumber: string; size: string; type: string; status: string };
  location?: { name: string; code: string };
  createdAt: string;
}

export interface Route {
  id: string;
  name: string;
  code: string;
  originId: string;
  destinationId: string;
  distance?: number;
  estimatedDays?: number;
  description?: string;
  isActive: boolean;
  origin?: { name: string; code: string; city: string };
  destination?: { name: string; code: string; city: string };
  createdAt: string;
}

export interface Tariff {
  id: string;
  name: string;
  routeId?: string;
  containerSize: ContainerSize;
  containerType?: ContainerType;
  price: number;
  currency: string;
  validFrom: string;
  validTo?: string;
  description?: string;
  isActive: boolean;
  route?: { name: string; origin: { name: string }; destination: { name: string } };
  createdAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  code: string;
  type: VendorType;
  address?: string;
  city?: string;
  province?: string;
  phone?: string;
  email?: string;
  npwp?: string;
  pic?: string;
  isActive: boolean;
  createdAt: string;
}

export interface ShippingLine {
  id: string;
  name: string;
  code: string;
  scac?: string;
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
  website?: string;
  isActive: boolean;
  createdAt: string;
}

export interface ContainerDemurrage {
  id: string;
  containerId: string;
  locationId: string;
  freeDays: number;
  startDate: string;
  endDate?: string;
  dailyRate: number;
  currency: string;
  totalDays?: number;
  totalAmount?: number;
  calculatedDays?: number;
  calculatedAmount?: number;
  status: DemurrageStatus;
  invoiceNumber?: string;
  notes?: string;
  container?: { containerNumber: string; size: string; type: string };
  location?: { name: string; code: string };
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const CONTAINER_SIZE_LABELS: Record<ContainerSize, string> = {
  TWENTY_FT: "20'",
  FORTY_FT: "40'",
  FORTY_HC: "40' HC",
  FORTY_FIVE_FT: "45'",
  TEN_FT: "10'",
};

export const CONTAINER_TYPE_LABELS: Record<ContainerType, string> = {
  DRY: 'Dry',
  REEFER: 'Reefer',
  OPEN_TOP: 'Open Top',
  FLAT_RACK: 'Flat Rack',
  TANK: 'Tank',
  BULK: 'Bulk',
  SPECIAL: 'Special',
};

export const CONTAINER_STATUS_LABELS: Record<ContainerStatus, string> = {
  AVAILABLE: 'Available',
  IN_USE: 'In Use',
  IN_STORAGE: 'In Storage',
  IN_TRANSIT: 'In Transit',
  UNDER_MAINTENANCE: 'Maintenance',
};

export const LOCATION_TYPE_LABELS: Record<LocationType, string> = {
  PORT: 'Port',
  DEPOT: 'Depot',
  YARD: 'Yard',
  WAREHOUSE: 'Warehouse',
  CUSTOMER: 'Customer',
  OTHER: 'Other',
};

export const VENDOR_TYPE_LABELS: Record<VendorType, string> = {
  TRUCKING: 'Trucking',
  DEPOT: 'Depot',
  SHIPPING: 'Shipping',
  CUSTOMS: 'Customs',
  INSURANCE: 'Insurance',
  OTHER: 'Other',
};

export const DEMURRAGE_STATUS_LABELS: Record<DemurrageStatus, string> = {
  RUNNING: 'Running',
  SETTLED: 'Settled',
  WAIVED: 'Waived',
  DISPUTED: 'Disputed',
};
