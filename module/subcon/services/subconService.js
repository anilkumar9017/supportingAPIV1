const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../../../config/database');
const subconCommitService = require('./subconCommitService');

const SUBCON_JWT_SECRET = process.env.SUBCON_JWT_SECRET || process.env.JWT_SECRET || 'super-secret-logistics-key';

async function loginSubconUser({ email, password, databaseName }) {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  const query = `
    SELECT TOP 1
      u.id,
      u.subcontractor_id,
      u.role_name,
      u.is_superadmin,
      u.password_hash,
      s.sap_card_code,
      s.company_name
    FROM [subcon].[users] u
    INNER JOIN [subcon].[subcontractors] s ON u.subcontractor_id = s.id
    WHERE u.email = @email AND u.is_active = 1
  `;

  const users = await db.executeQuery(databaseName, query, { email }, false);

  if (!users || users.length === 0) {
    throw new Error('Invalid credentials');
  }

  const user = users[0];

  let isPasswordValid = false;

  if (user.password_hash) {
    if (typeof user.password_hash === 'string' && user.password_hash.startsWith('$2')) {
      isPasswordValid = await bcrypt.compare(password, user.password_hash);
    } else {
      isPasswordValid = password === user.password_hash;
    }
  }

  if (!isPasswordValid) {
    throw new Error('Invalid credentials');
  }

  const token = jwt.sign(
    {
      id: user.id,
      subcontractor_id: user.subcontractor_id,
      sap_card_code: user.sap_card_code,
      role_name: user.role_name,
      is_superadmin: user.is_superadmin,
      dbname: databaseName
    },
    SUBCON_JWT_SECRET,
    { expiresIn: '12h' }
  );

  await db.executeQuery(
    databaseName,
    `UPDATE [subcon].[users] SET last_login_date = GETUTCDATE(), updatedate = GETUTCDATE(), updatedby = @userId WHERE id = @userId`,
    { userId: user.id },
    false
  );

  return {
    success: true,
    token,
    company: user.company_name,
    userId: user.id
  };
}

async function issueContractorToken({ databaseName, userId, subcontractorId }) {
  if (!userId && !subcontractorId) {
    throw new Error('subcontractor_id or userId is required');
  }

  let query = `
    SELECT TOP 1
      u.id,
      u.subcontractor_id,
      u.role_name,
      u.is_superadmin,
      s.sap_card_code,
      s.company_name
    FROM [subcon].[users] u
    INNER JOIN [subcon].[subcontractors] s ON u.subcontractor_id = s.id
    WHERE u.is_active = 1
  `;

  const params = {};
  if (userId) {
    query += ' AND u.id = @userId';
    params.userId = userId;
  } else {
    query += ' AND u.subcontractor_id = @subcontractorId';
    params.subcontractorId = subcontractorId;
  }

  const users = await db.executeQuery(databaseName, query, params, false);
  if (!users || users.length === 0) {
    throw new Error('Contractor not found or not active');
  }

  const user = users[0];

  const token = jwt.sign(
    {
      id: user.id,
      subcontractor_id: user.subcontractor_id,
      sap_card_code: user.sap_card_code,
      role_name: user.role_name,
      is_superadmin: user.is_superadmin,
      dbname: databaseName
    },
    SUBCON_JWT_SECRET,
    { expiresIn: '12h' }
  );

  await db.executeQuery(
    databaseName,
    `UPDATE [subcon].[users] SET last_login_date = GETUTCDATE(), updatedate = GETUTCDATE(), updatedby = @userId WHERE id = @userId`,
    { userId: user.id },
    false
  );

  return {
    success: true,
    token,
    company: user.company_name,
    userId: user.id
  };
}

async function getAgreements(databaseName, subcontractorId) {
  /* const query = `
    SELECT l.id, l.dcc_offer_ref, l.origin_location, l.destination_location, l.cargo_description, l.tonnage, l.agreed_rate_lc, l.agreed_rate_sys, v.vehicle_reg_no, l.driver_name l.status
    FROM [subcon].[load_agreements] l
    INNER JOIN [subcon].[vehicles] v ON l.vehicle_id = v.id
    WHERE subcontractor_id = @subId AND status = 'pending'
  `; */

  const query = `	SELECT
        l.id, l.dcc_offer_ref, l.origin_location,l.destination_location, l.cargo_description, l.tonnage, l.agreed_rate_lc, l.agreed_rate_sys, v.vehicle_reg_no, l.driver_name, l.status
        FROM [subcon].[load_agreements] l
        LEFT JOIN [subcon].[vehicles] v ON l.vehicle_id = v.id
        WHERE l.subcontractor_id = @subId
        AND l.status = 'pending';`

  return db.executeQuery(databaseName, query, { subId: subcontractorId }, false);
}

async function acceptAgreement(databaseName, objAgreement, subcontractorId, userId) {
  //agreementId, signature, remarks, status=accepted/rejected
  await db.executeQuery(
    databaseName,
    `
      UPDATE [subcon].[load_agreements]
      SET status = @status, signature = @signature, remarks = @remarks, responded_at = GETUTCDATE(), updatedate = GETUTCDATE(), updatedby = @userId
      WHERE id = @id AND subcontractor_id = @subId
    `,
    { id: objAgreement?.agreementId, status: objAgreement?.status, signature: objAgreement?.signature, remarks: objAgreement?.remarks, subId: subcontractorId, userId },
    false
  );

  return { success: true, message: `Agreement updated.` };
}

async function updateMilestones(databaseName, updates, userId, subcontractorId) {
  for (const update of updates) {
    const query = `
      UPDATE [subcon].[shipment_orders]
      SET ${update.milestoneField} = @timestampVal,
          status = @status,
          updatedate = GETUTCDATE(),
          updatedby = @updatedBy
      OUTPUT INSERTED.id AS id
      WHERE id = @shipmentId AND subcontractor_id = @subcontractorId
    `;

    const updatedRows = await db.executeQuery(
      databaseName,
      query,
      {
        shipmentId: update.shipmentId,
        subcontractorId,
        timestampVal: update.timestamp,
        status: update?.status || 'in_transit',
        updatedBy: userId
      },
      false
    );

    if (!updatedRows || updatedRows.length === 0) {
      const error = new Error('Shipment not found for the authenticated subcontractor');
      error.code = 'NOT_FOUND';
      throw error;
    }

    await subconCommitService.commit(databaseName, 'subcon.shipment_orders', 'U', update.shipmentId);
  }

  return { success: true, message: 'Tracking milestones updated successfully.' };
}

async function requestAdvance(databaseName, { shipmentId, type, amount, amountSys, remarks }, subcontractorId) {
  const result = await db.executeQuery(
    databaseName,
    `
      INSERT INTO [subcon].[advance_requests] (subcontractor_id, shipment_id, advance_type, amount_requested_lc, amount_requested_sys, status, requested_at, remarks)
      OUTPUT INSERTED.id
      SELECT s.subcontractor_id, s.id, @type, @amountLc, @amountSys, 'pending', GETUTCDATE(), @remarks
      FROM [subcon].[shipment_orders] s
      WHERE s.id = @shipmentId AND s.subcontractor_id = @subcontractorId
    `,
    {
      shipmentId,
      subcontractorId,
      type,
      amountLc: amount,
      amountSys: amountSys ?? null,
      remarks: remarks || null
    },
    false
  );

  if (!result || result.length === 0) {
    const error = new Error('Shipment not found for the authenticated subcontractor');
    error.code = 'NOT_FOUND';
    throw error;
  }

  await subconCommitService.commit(databaseName, 'subcon.advance_requests', 'C', result[0]?.id);
  return { success: true, message: 'Advance request queued for SAP B1.' };
}

async function listAdvanceRequests(databaseName, subcontractorId, shipmentId = null) {
  return db.executeQuery(
    databaseName,
    `
      SELECT id, shipment_id, advance_type, amount_requested_lc, amount_requested_sys,
             status, sap_down_payment_ref, requested_at, remarks, expense_id,
             sap_expense_lineid, subcontractor_id
      FROM [subcon].[advance_requests]
      WHERE subcontractor_id = @subId
        AND (@shipmentId IS NULL OR shipment_id = @shipmentId)
      ORDER BY requested_at DESC, id DESC
    `,
    { subId: subcontractorId, shipmentId },
    false
  );
}

async function getAdvanceRequestById(databaseName, advanceRequestId, subcontractorId) {
  const rows = await db.executeQuery(
    databaseName,
    `
      SELECT id, shipment_id, advance_type, amount_requested_lc, amount_requested_sys,
             status, sap_down_payment_ref, requested_at, remarks, expense_id,
             sap_expense_lineid, subcontractor_id
      FROM [subcon].[advance_requests]
      WHERE id = @id AND subcontractor_id = @subId
    `,
    { id: advanceRequestId, subId: subcontractorId },
    false
  );

  return rows && rows.length > 0 ? rows[0] : null;
}

async function updateAdvanceRequest(databaseName, advanceRequestId, payload, subcontractorId) {
  const allowedFields = [
    'shipment_id',
    'advance_type',
    'amount_requested_lc',
    'amount_requested_sys',
    'requested_at',
    'remarks'
  ];
  const updates = [];
  const params = { id: advanceRequestId, subId: subcontractorId };
  const updatesShipment = payload.shipment_id !== undefined;

  allowedFields.forEach((field) => {
    if (payload[field] !== undefined) {
      updates.push(`${field} = @${field}`);
      params[field] = payload[field];
    }
  });

  if (updates.length === 0) {
    const error = new Error('No valid fields provided for update.');
    error.code = 'INVALID';
    throw error;
  }

  const shipmentOwnershipFilter = updatesShipment
    ? 'AND EXISTS (SELECT 1 FROM [subcon].[shipment_orders] s WHERE s.id = @shipment_id AND s.subcontractor_id = @subId)'
    : '';
  const updatedRows = await db.executeQuery(
    databaseName,
    `
      UPDATE [subcon].[advance_requests]
      SET ${updates.join(', ')}
      OUTPUT INSERTED.id
      WHERE id = @id AND subcontractor_id = @subId
      ${shipmentOwnershipFilter}
    `,
    params,
    false
  );

  if (!updatedRows || updatedRows.length === 0) {
    const error = new Error('Advance request not found for the authenticated subcontractor');
    error.code = 'NOT_FOUND';
    throw error;
  }

  await subconCommitService.commit(databaseName, 'subcon.advance_requests', 'U', advanceRequestId);
  return { success: true, message: 'Advance request updated successfully.' };
}

async function deleteAdvanceRequest(databaseName, advanceRequestId, subcontractorId) {
  const deletedRows = await db.executeQuery(
    databaseName,
    `
      DELETE FROM [subcon].[advance_requests]
      OUTPUT DELETED.id
      WHERE id = @id AND subcontractor_id = @subId
    `,
    { id: advanceRequestId, subId: subcontractorId },
    false
  );

  if (!deletedRows || deletedRows.length === 0) {
    const error = new Error('Advance request not found for the authenticated subcontractor');
    error.code = 'NOT_FOUND';
    throw error;
  }

  await subconCommitService.commit(databaseName, 'subcon.advance_requests', 'D', advanceRequestId);
  return { success: true, message: 'Advance request deleted successfully.' };
}

async function getFinancials(databaseName, subcontractorId) {
  const query = `
    SELECT shipment_id, dcc_shipment_ref, vehicle_reg_no, origin_location, destination_location,
           status, gross_rate_lc, gross_rate_sys, total_advances_lc, total_advances_sys, net_payable_lc, net_payable_sys, offloaded_time
    FROM [subcon].[vw_shipment_financial_summary]
    WHERE subcontractor_id = @subId
    ORDER BY offloaded_time DESC
  `;

  return db.executeQuery(databaseName, query, { subId: subcontractorId }, false);
}

async function getActionCenter(databaseName, subcontractorId) {
  const pendingAgreementsQuery = `
    SELECT COUNT(1) AS count
    FROM [subcon].[load_agreements]
    WHERE subcontractor_id = @subId AND status = 'pending'
  `;

  const missingTrackingUpdatesQuery = `
    SELECT COUNT(1) AS count
    FROM [subcon].[shipment_orders]
    WHERE subcontractor_id = @subId
      AND status IN ('dispatched', 'in_transit', 'delayed')
      AND (
        dep_origin_time IS NULL
        OR arr_border1_time IS NULL
        OR arr_dest_time IS NULL
        OR offloaded_time IS NULL
      )
  `;

  const pendingAdvanceRequestsQuery = `
    SELECT COUNT(1) AS count
    FROM [subcon].[advance_requests] ar
    INNER JOIN [subcon].[shipment_orders] so ON so.id = ar.shipment_id
    WHERE so.subcontractor_id = @subId AND ar.status = 'pending'
  `;

  const missingDocumentsQuery = `
    SELECT COUNT(1) AS count
    FROM [subcon].[shipment_orders]
    WHERE subcontractor_id = @subId
      AND (pod_document_url IS NULL OR final_invoice_url IS NULL)
  `;

  const [pendingAgreements] = await db.executeQuery(databaseName, pendingAgreementsQuery, { subId: subcontractorId }, false);
  const [missingTrackingUpdates] = await db.executeQuery(databaseName, missingTrackingUpdatesQuery, { subId: subcontractorId }, false);
  const [pendingAdvanceRequests] = await db.executeQuery(databaseName, pendingAdvanceRequestsQuery, { subId: subcontractorId }, false);
  const [missingDocuments] = await db.executeQuery(databaseName, missingDocumentsQuery, { subId: subcontractorId }, false);

  return {
    actionCenter: {
      widgets: [
        {
          key: 'pendingAgreements',
          label: 'Pending Agreements',
          count: pendingAgreements?.count || 0,
          description: 'Accept agreements that require your review.',
          route: '/agreements'
        },
        {
          key: 'missingTrackingUpdates',
          label: 'Missing Tracking Updates',
          count: missingTrackingUpdates?.count || 0,
          description: 'Update shipment milestones before the next checkpoint.',
          route: '/shipments'
        },
        {
          key: 'pendingAdvanceRequests',
          label: 'Pending Advance Requests',
          count: pendingAdvanceRequests?.count || 0,
          description: 'Review advance requests that are awaiting approval.',
          route: '/shipments/advance'
        },
        {
          key: 'missingDocuments',
          label: 'Missing POD / Invoice',
          count: missingDocuments?.count || 0,
          description: 'Upload missing Proof of Delivery or invoice documents.',
          route: '/financials/upload'
        }
      ]
    }
  };
}

async function getDashboardOverview(databaseName, subcontractorId) {
  const activeShipmentsQuery = `
    SELECT TOP 20
      id,
      dcc_shipment_ref,
      vehicle_id,
      origin_location,
      destination_location,
      dep_origin_time,
      arr_dest_time,
      offloaded_time,
      status
    FROM [subcon].[shipment_orders]
    WHERE subcontractor_id = @subId
    ORDER BY dep_origin_time DESC
  `;

  const pendingAgreementsQuery = `
    SELECT TOP 20
      id,
      dcc_offer_ref,
      origin_location,
      destination_location,
      cargo_description,
      tonnage,
      agreed_rate_lc,
      status
    FROM [subcon].[load_agreements]
    WHERE subcontractor_id = @subId
    ORDER BY id DESC
  `;

  const advanceRequestsQuery = `
    SELECT TOP 20
      ar.id,
      ar.shipment_id,
      ar.advance_type,
      ar.amount_requested_lc,
      ar.amount_requested_sys,
      ar.status,
      ar.requested_at,
      ar.remarks
    FROM [subcon].[advance_requests] ar
    INNER JOIN [subcon].[shipment_orders] so ON so.id = ar.shipment_id
    WHERE so.subcontractor_id = @subId
    ORDER BY ar.requested_at DESC
  `;

  const financialRowsQuery = `
    SELECT TOP 20
      shipment_id,
      dcc_shipment_ref,
      vehicle_reg_no,
      origin_location,
      destination_location,
      gross_rate_lc,
      total_advances_lc,
      net_payable_lc,
      offloaded_time,
      status
    FROM [subcon].[vw_shipment_financial_summary]
    WHERE subcontractor_id = @subId
    ORDER BY offloaded_time DESC
  `;

  const activeShipments = await db.executeQuery(databaseName, activeShipmentsQuery, { subId: subcontractorId }, false);
  const pendingAgreements = await db.executeQuery(databaseName, pendingAgreementsQuery, { subId: subcontractorId }, false);
  const advanceRequests = await db.executeQuery(databaseName, advanceRequestsQuery, { subId: subcontractorId }, false);
  const financialRows = await db.executeQuery(databaseName, financialRowsQuery, { subId: subcontractorId }, false);

  return {
    tables: {
      activeShipments,
      pendingAgreements,
      advanceRequests,
      financialRows
    }
  };
}

async function uploadDocuments(databaseName, { shipmentId, podFile, invFile, invoiceNumber, userId }, subcontractorId) {
  const shipments = await db.executeQuery(
    databaseName,
    `SELECT id FROM [subcon].[shipment_orders] WHERE id = @shipmentId AND subcontractor_id = @subcontractorId`,
    { shipmentId, subcontractorId },
    false
  );

  if (!shipments || shipments.length === 0) {
    const error = new Error('Shipment not found for the authenticated subcontractor');
    error.code = 'NOT_FOUND';
    throw error;
  }

  const path = require('path');
  const os = require('os');
  const mimeTypes = require('mime-types');
  const uploadFile = require('../../../tools/backplace');
  const uploadDocument = async (file, docType) => {
    if (!file) {
      return null;
    }

    const fileName = path.basename(file);
    const mimeType = mimeTypes.lookup(fileName);
    if (!mimeType) {
      throw new Error(`Unsupported ${docType} document type: ${path.extname(fileName)}`);
    }

    const uploadResponse = await uploadFile({
      filePath: path.join(process.env.UPLOAD_TMP_DIR || os.tmpdir(), fileName),
      fileName,
      mimeType,
      docType,
      domain: databaseName,
      databaseName,
      useApi: false
    });
    const publicUrl = uploadResponse?.data?.public_url || uploadResponse?.public_url;

    if (!publicUrl) {
      throw new Error(`${docType} document upload failed`);
    }

    return publicUrl;
  };

  const podUrl = await uploadDocument(podFile, 'POD');
  const invUrl = await uploadDocument(invFile, 'invoice');

  const updatedRows = await db.executeQuery(
    databaseName,
    `
      UPDATE [subcon].[shipment_orders]
      SET pod_document_url = @podUrl,
          final_invoice_url = @invUrl,
          status = 'invoiced',
          updatedate = GETUTCDATE(),
          updatedby = @userId
      OUTPUT INSERTED.id AS id
      WHERE id = @id AND subcontractor_id = @subcontractorId
    `,
    {
      id: shipmentId,
      subcontractorId,
      podUrl,
      invUrl,
      userId
    },
    false
  );

  if (!updatedRows || updatedRows.length === 0) {
    const error = new Error('Shipment not found for the authenticated subcontractor');
    error.code = 'NOT_FOUND';
    throw error;
  }

  return { success: true, message: 'Documents uploaded and sent to SAP B1.' };
}

module.exports = {
  loginSubconUser,
  issueContractorToken,
  getAgreements,
  acceptAgreement,
  getActionCenter,
  updateMilestones,
  requestAdvance,
  listAdvanceRequests,
  getAdvanceRequestById,
  updateAdvanceRequest,
  deleteAdvanceRequest,
  getFinancials,
  getDashboardOverview,
  uploadDocuments
};
