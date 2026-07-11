export type VehicleStatus = 'Available' | 'On Trip' | 'In Shop' | 'Retired';
export type DriverStatus = 'On Duty' | 'Off Duty' | 'Suspended' | 'On Trip';
export type TripStatus = 'Draft' | 'Dispatched' | 'Completed' | 'Cancelled';
export type UserRole = 'Fleet Manager' | 'Dispatcher' | 'Safety Officer' | 'Financial Analyst';
export type AppRole = 'fleet_manager' | 'dispatcher' | 'safety_officer' | 'financial_analyst';
export type ExpenseType = 'Fuel' | 'Maintenance';

export const roleDisplayMap: Record<AppRole, UserRole> = {
  fleet_manager: 'Fleet Manager',
  dispatcher: 'Dispatcher',
  safety_officer: 'Safety Officer',
  financial_analyst: 'Financial Analyst',
};

export const roleDbMap: Record<UserRole, AppRole> = {
  'Fleet Manager': 'fleet_manager',
  'Dispatcher': 'dispatcher',
  'Safety Officer': 'safety_officer',
  'Financial Analyst': 'financial_analyst',
};

export interface Vehicle {
  id: string;
  name: string;
  license_plate: string;
  max_capacity: number;
  odometer: number;
  acquisition_cost: number;
  status: VehicleStatus;
}

export interface Driver {
  id: string;
  name: string;
  license_type: string;
  license_expiry_date: string;
  status: DriverStatus;
}

export interface Trip {
  id: string;
  vehicle_id: string;
  driver_id: string;
  cargo_weight: number;
  start_odometer: number;
  end_odometer: number | null;
  status: TripStatus;
  created_at: string;
}

export interface MaintenanceLog {
  id: string;
  vehicle_id: string;
  description: string;
  cost: number;
  date: string;
  status: 'Pending' | 'Resolved';
}

export interface FuelExpense {
  id: string;
  vehicle_id: string;
  type: ExpenseType;
  liters: number | null;
  cost: number;
  date: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}
