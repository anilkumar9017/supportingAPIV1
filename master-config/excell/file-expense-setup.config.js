module.exports = {
    menuCode: 'file-expense-setup',
    sheetName: 'File Expenses',
    tableName: 'm_file_expense_type',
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

        {
            header: 'Revenue Account',
            key: 'revenue_account',
            type: 'dropdown',
            data_type: 'text',
            dropdown: {
                sheetName: 'AccountMaster',
                query: `select id, account_code from m_chartofaccounts where is_postable='Y'`,
                labelField: 'account_code',
                valueField: 'id'
            }
        },

        {
            header: 'Expense Account',
            key: 'expense_account',
            type: 'dropdown',
            data_type: 'text',
            dropdown: {
                sheetName: 'AccountMaster',
                query: `select id, account_code from m_chartofaccounts where is_postable='Y'`,
                labelField: 'account_code',
                valueField: 'id'
            }
        },

        {
            header: 'Item Code',
            key: 'item_code',
            type: 'dropdown',
            data_type: 'text',
            dropdown: {
                sheetName: 'Items',
                query: `select id, item_code from m_item`,
                labelField: 'item_code',
                valueField: 'id'
            }
        },

        {
            header: 'WIP Account LC',
            key: 'wip_account_lc',
            type: 'dropdown',
            data_type: 'text',
            dropdown: {
                sheetName: 'AccountMaster',
                query: `select id, account_code from m_chartofaccounts where is_postable='Y'`,
                labelField: 'account_code',
                valueField: 'id'
            }
        },

        {
            header: 'BP Code',
            key: 'bp_code',
            type: 'dropdown',
            data_type: 'text',
            dropdown: {
                sheetName: 'BusinessPartners',
                query: `select id, card_code from m_customer`,
                labelField: 'card_code',
                valueField: 'id'
            }
        },

        {
            header: 'WIP Account SC',
            key: 'wip_account_sc',
            type: 'dropdown',
            data_type: 'text',
            dropdown: {
                sheetName: 'AccountMaster',
                query: `select id, account_code from m_chartofaccounts where is_postable='Y'`,
                labelField: 'account_code',
                valueField: 'id'
            }
        },

        {
            header: 'Document Type',
            key: 'doc_type',
            type: 'text'
        },

        {
            header: 'Reimbursable Account',
            key: 'reimbursable_account',
            type: 'dropdown',
            data_type: 'text',
            dropdown: {
                sheetName: 'AccountMaster',
                query: `select id, account_code from m_chartofaccounts where is_postable='Y'`,
                labelField: 'account_code',
                valueField: 'id'
            }
        },

        {
            header: 'Quantity',
            key: 'quantity',
            type: 'number'
        },

        {
            header: 'Unit Price',
            key: 'unit_price',
            type: 'number'
        },

        {
            header: 'Currency',
            key: 'currency',
            type: 'dropdown',
            dropdown: {
                sheetName: 'Currencies',
                query: `select id, cur_code from m_currencies`,
                labelField: 'cur_code',
                valueField: 'id'
            }
        },

        {
            header: 'Total Amount',
            key: 'total_amount',
            type: 'number'
        },

        {
            header: 'Log Inst',
            key: 'log_inst',
            type: 'number'
        }
    ]
};
