import { PrismaClient, UserRole, ContainerSize, ContainerType, LocationType, VendorType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@ckb.co.id',
      password: hashedPassword,
      name: 'Administrator',
      role: UserRole.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { username: 'manager' },
    update: {},
    create: {
      username: 'manager',
      email: 'manager@ckb.co.id',
      password: await bcrypt.hash('manager123', 10),
      name: 'Manager CKB',
      role: UserRole.MANAGER,
    },
  });

  await prisma.user.upsert({
    where: { username: 'staff' },
    update: {},
    create: {
      username: 'staff',
      email: 'staff@ckb.co.id',
      password: await bcrypt.hash('staff123', 10),
      name: 'Staff Operasional',
      role: UserRole.STAFF,
    },
  });

  // Shipping Lines
  const shippingLines = [
    { name: 'Maersk Line', code: 'MAEU', scac: 'MAEU', city: 'Jakarta' },
    { name: 'Mediterranean Shipping Co', code: 'MSC', scac: 'MSCU', city: 'Jakarta' },
    { name: 'CMA CGM', code: 'CMACGM', scac: 'CMDU', city: 'Jakarta' },
    { name: 'COSCO Shipping', code: 'COSCO', scac: 'COSU', city: 'Jakarta' },
    { name: 'Hapag-Lloyd', code: 'HLAG', scac: 'HLCU', city: 'Jakarta' },
    { name: 'Samudera Indonesia', code: 'SMDR', scac: 'SMDR', city: 'Jakarta' },
    { name: 'Meratus Line', code: 'MRL', scac: 'MRL', city: 'Surabaya' },
    { name: 'PELNI', code: 'PELNI', scac: 'PELNI', city: 'Jakarta' },
  ];

  for (const sl of shippingLines) {
    await prisma.shippingLine.upsert({
      where: { code: sl.code },
      update: {},
      create: sl,
    });
  }

  // Vendors
  const vendors = [
    { name: 'PT Adi Logistics', code: 'ADL', type: VendorType.TRUCKING, city: 'Jakarta' },
    { name: 'PT Nusantara Container Depot', code: 'NCD', type: VendorType.DEPOT, city: 'Jakarta' },
    { name: 'PT Maju Bersama Transport', code: 'MBT', type: VendorType.TRUCKING, city: 'Surabaya' },
    { name: 'PT Prima Depot Indonesia', code: 'PDI', type: VendorType.DEPOT, city: 'Semarang' },
    { name: 'PT Bahari Customs Service', code: 'BCS', type: VendorType.CUSTOMS, city: 'Tanjung Priok' },
  ];

  for (const v of vendors) {
    await prisma.vendor.upsert({
      where: { code: v.code },
      update: {},
      create: v,
    });
  }

  // Locations
  const locations = [
    { name: 'Pelabuhan Tanjung Priok', code: 'TPRIOK', type: LocationType.PORT, city: 'Jakarta Utara', province: 'DKI Jakarta' },
    { name: 'Pelabuhan Tanjung Perak', code: 'TPERAK', type: LocationType.PORT, city: 'Surabaya', province: 'Jawa Timur' },
    { name: 'Pelabuhan Belawan', code: 'BELAWAN', type: LocationType.PORT, city: 'Medan', province: 'Sumatera Utara' },
    { name: 'Pelabuhan Makassar', code: 'MKSPORT', type: LocationType.PORT, city: 'Makassar', province: 'Sulawesi Selatan' },
    { name: 'Depo Marunda', code: 'MARUNDA', type: LocationType.DEPOT, city: 'Jakarta Utara', province: 'DKI Jakarta' },
    { name: 'Depo Cakung', code: 'CAKUNG', type: LocationType.DEPOT, city: 'Jakarta Timur', province: 'DKI Jakarta' },
    { name: 'CKB Yard Cilandak', code: 'CILANDAK', type: LocationType.YARD, city: 'Jakarta Selatan', province: 'DKI Jakarta', address: 'Gedung TMT 1, 7th Floor, Jl. Cilandak KKO No. 1' },
    { name: 'CKB Warehouse Bekasi', code: 'BEKASI', type: LocationType.WAREHOUSE, city: 'Bekasi', province: 'Jawa Barat' },
    { name: 'Pelabuhan Semarang', code: 'SMGPORT', type: LocationType.PORT, city: 'Semarang', province: 'Jawa Tengah' },
    { name: 'Pelabuhan Pontianak', code: 'PTKNPORT', type: LocationType.PORT, city: 'Pontianak', province: 'Kalimantan Barat' },
  ];

  const locationMap: Record<string, string> = {};
  for (const loc of locations) {
    const created = await prisma.location.upsert({
      where: { code: loc.code },
      update: {},
      create: loc,
    });
    locationMap[loc.code] = created.id;
  }

  // Routes
  const routes = [
    { name: 'Jakarta - Surabaya', code: 'JKT-SBY', originId: locationMap['TPRIOK'], destinationId: locationMap['TPERAK'], distance: 780, estimatedDays: 2 },
    { name: 'Jakarta - Medan', code: 'JKT-MDN', originId: locationMap['TPRIOK'], destinationId: locationMap['BELAWAN'], distance: 1500, estimatedDays: 4 },
    { name: 'Jakarta - Makassar', code: 'JKT-MKS', originId: locationMap['TPRIOK'], destinationId: locationMap['MKSPORT'], distance: 2000, estimatedDays: 5 },
    { name: 'Jakarta - Semarang', code: 'JKT-SMG', originId: locationMap['TPRIOK'], destinationId: locationMap['SMGPORT'], distance: 450, estimatedDays: 1 },
    { name: 'Surabaya - Makassar', code: 'SBY-MKS', originId: locationMap['TPERAK'], destinationId: locationMap['MKSPORT'], distance: 1200, estimatedDays: 3 },
  ];

  for (const route of routes) {
    await prisma.route.upsert({
      where: { code: route.code },
      update: {},
      create: route,
    });
  }

  // Sample Containers
  const shippingLineRec = await prisma.shippingLine.findFirst({ where: { code: 'MAEU' } });
  const containers = [
    { containerNumber: 'MAEU1234567', size: ContainerSize.TWENTY_FT, type: ContainerType.DRY, shippingLineId: shippingLineRec?.id },
    { containerNumber: 'MAEU2345678', size: ContainerSize.FORTY_FT, type: ContainerType.DRY, shippingLineId: shippingLineRec?.id },
    { containerNumber: 'MSCU3456789', size: ContainerSize.FORTY_HC, type: ContainerType.DRY },
    { containerNumber: 'CMDU4567890', size: ContainerSize.TWENTY_FT, type: ContainerType.REEFER },
    { containerNumber: 'COSU5678901', size: ContainerSize.FORTY_FT, type: ContainerType.OPEN_TOP },
    { containerNumber: 'HLCU6789012', size: ContainerSize.TWENTY_FT, type: ContainerType.TANK },
  ];

  for (const c of containers) {
    await prisma.container.upsert({
      where: { containerNumber: c.containerNumber },
      update: {},
      create: c,
    });
  }

  console.log('✅ Seeding completed!');
  console.log('📋 Default credentials:');
  console.log('   Admin    → username: admin    | password: admin123');
  console.log('   Manager  → username: manager  | password: manager123');
  console.log('   Staff    → username: staff    | password: staff123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
