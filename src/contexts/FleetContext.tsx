import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Vehicle, Driver, Trip, MaintenanceLog, FuelExpense } from '@/types/fleet';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';

interface FleetContextType {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  maintenanceLogs: MaintenanceLog[];
  fuelExpenses: FuelExpense[];
  loading: boolean;
  addVehicle: (v: Omit<Vehicle, 'id'>) => Promise<{ success: boolean; error?: string }>;
  updateVehicle: (id: string, data: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
  addDriver: (d: Omit<Driver, 'id'>) => Promise<void>;
  updateDriver: (id: string, data: Partial<Driver>) => Promise<void>;
  deleteDriver: (id: string) => Promise<void>;
  createTrip: (data: { vehicle_id: string; driver_id: string; cargo_weight: number; start_odometer: number }) => Promise<{ success: boolean; error?: string }>;
  dispatchTrip: (id: string) => Promise<{ success: boolean; error?: string }>;
  completeTrip: (id: string, endOdometer: number) => Promise<{ success: boolean; error?: string }>;
  cancelTrip: (id: string) => Promise<void>;
  addMaintenanceLog: (m: Omit<MaintenanceLog, 'id'>) => Promise<void>;
  resolveMaintenanceLog: (id: string) => Promise<void>;
  addFuelExpense: (f: Omit<FuelExpense, 'id'>) => Promise<void>;
  refreshData: () => Promise<void>;
}

const FleetContext = createContext<FleetContextType | null>(null);

export const useFleet = () => {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error('useFleet must be used within FleetProvider');
  return ctx;
};

export const FleetProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [fuelExpenses, setFuelExpenses] = useState<FuelExpense[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    const [vRes, dRes, tRes, mRes, fRes] = await Promise.all([
      supabase.from('vehicles').select('*'),
      supabase.from('drivers').select('*'),
      supabase.from('trips').select('*'),
      supabase.from('maintenance_logs').select('*'),
      supabase.from('fuel_expenses').select('*'),
    ]);
    setVehicles((vRes.data as Vehicle[]) || []);
    setDrivers((dRes.data as Driver[]) || []);
    setTrips((tRes.data as Trip[]) || []);
    setMaintenanceLogs((mRes.data as MaintenanceLog[]) || []);
    setFuelExpenses((fRes.data as FuelExpense[]) || []);
    setLoading(false);
  }, [isAuthenticated]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const addVehicle = useCallback(async (v: Omit<Vehicle, 'id'>) => {
    const existing = vehicles.find(x => x.license_plate === v.license_plate);
    if (existing) return { success: false, error: 'License plate already exists' };
    const { error } = await supabase.from('vehicles').insert(v as any);
    if (error) return { success: false, error: error.message };
    await fetchAll();
    return { success: true };
  }, [vehicles, fetchAll]);

  const updateVehicle = useCallback(async (id: string, data: Partial<Vehicle>) => {
    await supabase.from('vehicles').update(data as any).eq('id', id);
    await fetchAll();
  }, [fetchAll]);

  const deleteVehicle = useCallback(async (id: string) => {
    await supabase.from('vehicles').delete().eq('id', id);
    await fetchAll();
  }, [fetchAll]);

  const addDriver = useCallback(async (d: Omit<Driver, 'id'>) => {
    await supabase.from('drivers').insert(d as any);
    await fetchAll();
  }, [fetchAll]);

  const updateDriver = useCallback(async (id: string, data: Partial<Driver>) => {
    await supabase.from('drivers').update(data as any).eq('id', id);
    await fetchAll();
  }, [fetchAll]);

  const deleteDriver = useCallback(async (id: string) => {
    await supabase.from('drivers').delete().eq('id', id);
    await fetchAll();
  }, [fetchAll]);

  const createTrip = useCallback(async (data: { vehicle_id: string; driver_id: string; cargo_weight: number; start_odometer: number }) => {
    const vehicle = vehicles.find(v => v.id === data.vehicle_id);
    const driver = drivers.find(d => d.id === data.driver_id);
    if (!vehicle) return { success: false, error: 'Vehicle not found' };
    if (!driver) return { success: false, error: 'Driver not found' };
    if (vehicle.status !== 'Available') return { success: false, error: `Vehicle is currently "${vehicle.status}"` };
    if (driver.status !== 'On Duty') return { success: false, error: `Driver is currently "${driver.status}"` };
    const today = new Date().toISOString().split('T')[0];
    if (driver.license_expiry_date < today) return { success: false, error: 'Driver license has expired' };
    if (data.cargo_weight > vehicle.max_capacity) return { success: false, error: `Cargo weight (${data.cargo_weight} kg) exceeds vehicle capacity (${vehicle.max_capacity} kg)` };

    const { error } = await supabase.from('trips').insert({
      vehicle_id: data.vehicle_id,
      driver_id: data.driver_id,
      cargo_weight: data.cargo_weight,
      start_odometer: data.start_odometer,
      status: 'Draft',
    } as any);
    if (error) return { success: false, error: error.message };
    await fetchAll();
    return { success: true };
  }, [vehicles, drivers, fetchAll]);

  const dispatchTrip = useCallback(async (id: string) => {
    const trip = trips.find(t => t.id === id);
    if (!trip || trip.status !== 'Draft') return { success: false, error: 'Trip cannot be dispatched' };
    const vehicle = vehicles.find(v => v.id === trip.vehicle_id);
    const driver = drivers.find(d => d.id === trip.driver_id);
    if (!vehicle || vehicle.status !== 'Available') return { success: false, error: 'Vehicle is no longer available' };
    if (!driver || driver.status !== 'On Duty') return { success: false, error: 'Driver is no longer on duty' };
    const today = new Date().toISOString().split('T')[0];
    if (driver.license_expiry_date < today) return { success: false, error: 'Driver license has expired' };

    await Promise.all([
      supabase.from('trips').update({ status: 'Dispatched' } as any).eq('id', id),
      supabase.from('vehicles').update({ status: 'On Trip' } as any).eq('id', trip.vehicle_id),
      supabase.from('drivers').update({ status: 'On Trip' } as any).eq('id', trip.driver_id),
    ]);
    await fetchAll();
    return { success: true };
  }, [trips, vehicles, drivers, fetchAll]);

  const completeTrip = useCallback(async (id: string, endOdometer: number) => {
    const trip = trips.find(t => t.id === id);
    if (!trip || trip.status !== 'Dispatched') return { success: false, error: 'Trip cannot be completed' };
    if (endOdometer <= trip.start_odometer) return { success: false, error: 'End odometer must be greater than start odometer' };

    await Promise.all([
      supabase.from('trips').update({ status: 'Completed', end_odometer: endOdometer } as any).eq('id', id),
      supabase.from('vehicles').update({ status: 'Available', odometer: endOdometer } as any).eq('id', trip.vehicle_id),
      supabase.from('drivers').update({ status: 'On Duty' } as any).eq('id', trip.driver_id),
    ]);
    await fetchAll();
    return { success: true };
  }, [trips, fetchAll]);

  const cancelTrip = useCallback(async (id: string) => {
    const trip = trips.find(t => t.id === id);
    if (!trip) return;
    await supabase.from('trips').update({ status: 'Cancelled' } as any).eq('id', id);
    if (trip.status === 'Dispatched') {
      await supabase.from('vehicles').update({ status: 'Available' } as any).eq('id', trip.vehicle_id);
      await supabase.from('drivers').update({ status: 'On Duty' } as any).eq('id', trip.driver_id);
    }
    await fetchAll();
  }, [trips, fetchAll]);

  const addMaintenanceLog = useCallback(async (m: Omit<MaintenanceLog, 'id'>) => {
    await supabase.from('maintenance_logs').insert({
      vehicle_id: m.vehicle_id,
      description: m.description,
      cost: m.cost,
      date: m.date,
      status: m.status || 'Pending',
    } as any);
    if (m.status !== 'Resolved') {
      await supabase.from('vehicles').update({ status: 'In Shop' } as any).eq('id', m.vehicle_id);
    }
    await fetchAll();
  }, [fetchAll]);

  const resolveMaintenanceLog = useCallback(async (id: string) => {
    const log = maintenanceLogs.find(m => m.id === id);
    if (!log) return;
    await supabase.from('maintenance_logs').update({ status: 'Resolved' } as any).eq('id', id);
    const otherUnresolved = maintenanceLogs.filter(m => m.vehicle_id === log.vehicle_id && m.id !== id && m.status === 'Pending');
    if (otherUnresolved.length === 0) {
      await supabase.from('vehicles').update({ status: 'Available' } as any).eq('id', log.vehicle_id);
    }
    await fetchAll();
  }, [maintenanceLogs, fetchAll]);

  const addFuelExpense = useCallback(async (f: Omit<FuelExpense, 'id'>) => {
    await supabase.from('fuel_expenses').insert(f as any);
    await fetchAll();
  }, [fetchAll]);

  return (
    <FleetContext.Provider value={{
      vehicles, drivers, trips, maintenanceLogs, fuelExpenses, loading,
      addVehicle, updateVehicle, deleteVehicle,
      addDriver, updateDriver, deleteDriver,
      createTrip, dispatchTrip, completeTrip, cancelTrip,
      addMaintenanceLog, resolveMaintenanceLog,
      addFuelExpense, refreshData: fetchAll,
    }}>
      {children}
    </FleetContext.Provider>
  );
};
