module.exports = {

    menuCode: 'maintenance-type',

    sheetName: 'Maintenance Type',

    tableName: 'm_maintenance_type',

    primaryKey: 'id',

    uniqueKey: 'name',

    columns: [

        {
            header: 'Name',
            key: 'name',
            type: 'text',
            required: true
        },

        {
            header: 'Is Active',
            key: 'is_active',
            type: 'checkbox',
            values: ['Y', 'N']
        },

        { header: 'log_inst', key: 'log_inst', type: 'number', width: 15 }

    ]

};