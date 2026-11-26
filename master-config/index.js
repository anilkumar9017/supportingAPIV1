const projectConfig = require('./excell/project.config');
const vehicleConfig = require('./excell/vehicle-master.config');
const locationConfig = require('./excell/location-master.config');
const driverConfig = require('./excell/driver-master.config');
const checklistConfig = require('./excell/checklist-setup.config');
const chartOfAccountConfig = require('./excell/chart-of-account.config');
const itemConfig = require('./excell/item-master.config');
const businessPartnerConfig = require('./excell/business-partner-master.config');
const partsTypeConfig = require('./excell/parts-type.config');
const tripExpenseSetupConfig = require('./excell/trip-expense-setup.config');
const routeMasterConfig = require('./excell/route-master.config');
const maintenanceTypeConfig = require('./excell/maintenance-type.config');
const employeeMasterConfig = require('./excell/employee-master.config');
const costCenterConfig = require('./excell/cost-center-master.config');
const tyreMasterConfig = require('./excell/tyre-master.config');
const batteryMasterConfig = require('./excell/battery-master.config');
const importStuffingConfig = require('./excell/import-stuffing.config');
const fileExpenseSetupConfig = require('./excell/file-expense-setup.config');

module.exports = {
    project: projectConfig,
    vehicle: vehicleConfig,
    location: locationConfig,
    driver: driverConfig,
    checklist: checklistConfig,
    chartOfAccount: chartOfAccountConfig,
    item: itemConfig,
    businessPartner: businessPartnerConfig,
    partsType: partsTypeConfig,
    tripExpenseSetup: tripExpenseSetupConfig,
    fileExpenseSetup: fileExpenseSetupConfig,
    tyreMaster: tyreMasterConfig,
    routeMaster: routeMasterConfig,
    maintenanceType: maintenanceTypeConfig,
    employeeMaster: employeeMasterConfig,
    costCenter: costCenterConfig,
    batteryMaster: batteryMasterConfig,
    importStuffing: importStuffingConfig
};