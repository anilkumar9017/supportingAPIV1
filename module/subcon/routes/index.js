const express = require('express');
const router = express.Router();
const upload = require('../../../middleware/upload');
const { authenticateToken } = require('../../../middleware/auth');
const { authenticateSubconToken } = require('../middleware/subconAuth');
const subconController = require('../controllers/subconController');
const subconUserController = require('../controllers/subconUserController');
const subconVehicleController = require('../controllers/subconVehicleController');
const subconIncidentController = require('../controllers/subconIncidentController');
const subconSubcontractorController = require('../controllers/subconSubcontractorController');
const subconLoadAgreementController = require('../controllers/subconLoadAgreementController');
const subconShipmentController = require('../controllers/subconShipmentController');
const subconDemurrageClaimController = require('../controllers/subconDemurrageClaimController');
const {
  validateVehicleCreate,
  validateVehicleUpdate,
  validateSubcontractorCreate,
  validateSubcontractorUpdate,
  validateIncidentCreate,
  validateIncidentUpdate,
  validateShipmentOrderUpdate
} = require('../middleware/subconValidation');

/**
 * @swagger
 * /api/subcon/auth/login:
 *   post:
 *     summary: Login for Subcon users
 *     tags: [Subcon]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               dbname:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post('/auth/login', subconController.login);

/**
 * @swagger
 * /api/subcon/contractor-token:
 *   post:
 *     summary: Issue a subcontractor token for the selected contractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: integer
 *                 description: Subcon user id to impersonate
 *               subcontractor_id:
 *                 type: integer
 *                 description: Subcontractor id to generate a token for
 *     responses:
 *       200:
 *         description: Subcon token issued
 *       403:
 *         description: Not authorized to generate token
 */
router.post('/contractor-token', authenticateToken, subconController.getContractorToken);

/**
 * @swagger
 * /api/subcon/ng-users:
 *   get:
 *     summary: Get all Subcon ngtoken users
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *   post:
 *     summary: Create a new Subcon user
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               subcontractor_id:
 *                 type: integer
 *               role_name:
 *                 type: string
 *               full_name:
 *                 type: string
 *               email:
 *                 type: string
 *               password_hash:
 *                 type: string
 *               is_active:
 *                 type: integer
 *               log_inst:
 *                 type: integer
 *     responses:
 *       201:
 *         description: User created
 */
router.get('/ng-users', authenticateToken, subconUserController.listUsers);
router.post('/ng-users', authenticateToken, subconUserController.createUser);


/**
 * @swagger
 * /api/subcon/ng-users/{id}:
 *   put:
 *     summary: Update a Subcon user
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               subcontractor_id:
 *                 type: integer
 *               role_name:
 *                 type: string
 *               full_name:
 *                 type: string
 *               email:
 *                 type: string
 *               password_hash:
 *                 type: string
 *               is_active:
 *                 type: integer
 *               log_inst:
 *                 type: integer
 *     responses:
 *       200:
 *         description: User updated
 */
router.get('/ng-users/:id', authenticateToken, subconUserController.getUserById);
router.put('/ng-users/:id', authenticateToken, subconUserController.updateUser);

/**
 * @swagger
 * /api/subcon/ng-subcontractors:
 *   get:
 *     summary: Get all subcontractors using ng token
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of subcontractors
 */
router.get('/ng-subcontractors', authenticateToken, subconSubcontractorController.listSubcontractors);


/**
 * @swagger
 * /api/subcon/ng-subcontractors/{id}:
 *   get:
 *     summary: Get subcontractor by id
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Subcontractor details
 */
router.get('/ng-subcontractors/:id', authenticateToken, subconSubcontractorController.getSubcontractorById);

/**
 * @swagger
 * /api/subcon/ng-subcontractors:
 *   post:
 *     summary: Create a new subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sap_card_code:
 *                 type: string
 *               company_name:
 *                 type: string
 *               email_address:
 *                 type: string
 *               phone_number:
 *                 type: string
 *               is_active:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Subcontractor created
 */
router.post('/ng-subcontractors', authenticateToken, validateSubcontractorCreate, subconSubcontractorController.createSubcontractor);

/**
 * @swagger
 * /api/subcon/ng-subcontractors/{id}:
 *   put:
 *     summary: Update a subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Subcontractor updated
 */
router.put('/ng-subcontractors/:id', authenticateToken, validateSubcontractorUpdate, subconSubcontractorController.updateSubcontractor);


router.use(authenticateSubconToken);

/**
 * @swagger
 * /api/subcon/users:
 *   get:
 *     summary: Get all Subcon users
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *   post:
 *     summary: Create a new Subcon user
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               subcontractor_id:
 *                 type: integer
 *               role_name:
 *                 type: string
 *               full_name:
 *                 type: string
 *               email:
 *                 type: string
 *               password_hash:
 *                 type: string
 *               is_active:
 *                 type: integer
 *               log_inst:
 *                 type: integer
 *     responses:
 *       201:
 *         description: User created
 */
router.get('/users', subconUserController.listUsers);
router.post('/users', subconUserController.createUser);

/**
 * @swagger
 * /api/subcon/users/{id}:
 *   get:
 *     summary: Get one Subcon user by id
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User details
 *   put:
 *     summary: Update a Subcon user
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User updated
 *   delete:
 *     summary: Delete a Subcon user
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User deleted
 */
router.get('/users/:id', subconUserController.getUserById);
router.put('/users/:id', subconUserController.updateUser);
router.delete('/users/:id', subconUserController.deleteUser);

/**
 * @swagger
 * /api/subcon/agreements:
 *   get:
 *     summary: Get pending agreements for the authenticated subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of agreements
 */
router.get('/agreements', subconController.getAgreements);

/**
 * @swagger
 * /api/subcon/agreements/accept:
 *   post:
 *     summary: Accept a load agreement
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               agreementId:
 *                 type: integer
 *               signature:
 *                type: string
 *               remarks:
 *                type: string
 *               status:
 *                type: string
 *     responses:
 *       200:
 *         description: Agreement accepted
 */
router.post('/agreements/accept', subconController.acceptAgreement);

/**
 * @swagger
 * /api/subcon/load-agreements:
 *   get:
 *     summary: Get load agreements for the authenticated subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of load agreements
 *   post:
 *     summary: Create a load agreement
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dcc_offer_ref:
 *                 type: string
 *               origin_location:
 *                 type: string
 *               destination_location:
 *                 type: string
 *               cargo_description:
 *                 type: string
 *               tonnage:
 *                 type: number
 *               status:
 *                 type: string
 *               vehicle_id:
 *                 type: integer
 *               driver_name:
 *                 type: string
 *               agreed_rate_lc:
 *                 type: number
 *               agreed_rate_sys:
 *                 type: number
 *               available_from:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Load agreement created
 */
router.get('/load-agreements', subconLoadAgreementController.listLoadAgreements);
router.post('/load-agreements', subconLoadAgreementController.createLoadAgreement);

/**
 * @swagger
 * /api/subcon/load-agreements/{id}:
 *   get:
 *     summary: Get a load agreement by id
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Load agreement details
 *   put:
 *     summary: Update a load agreement
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dcc_offer_ref:
 *                 type: string
 *               origin_location:
 *                 type: string
 *               destination_location:
 *                 type: string
 *               cargo_description:
 *                 type: string
 *               tonnage:
 *                 type: number
 *               status:
 *                 type: string
 *               vehicle_id:
 *                 type: integer
 *               driver_name:
 *                 type: string
 *               agreed_rate_lc:
 *                 type: number
 *               agreed_rate_sys:
 *                 type: number
 *               available_from:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Load agreement updated
 *   delete:
 *     summary: Delete a load agreement
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Load agreement deleted
 */
router.get('/load-agreements/:id', subconLoadAgreementController.getLoadAgreementById);
router.put('/load-agreements/:id', subconLoadAgreementController.updateLoadAgreement);
router.delete('/load-agreements/:id', subconLoadAgreementController.deleteLoadAgreement);

/**
 * @swagger
 * /api/subcon/load-agreements/accept:
 *   post:
 *     summary: Accept a load agreement
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               agreementId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Agreement accepted
 */
router.post('/load-agreements/accept', subconLoadAgreementController.acceptAgreement);

/**
 * @swagger
 * /api/subcon/shipments:
 *   get:
 *     summary: Get active shipments for the authenticated subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [dispatched, in_transit, delayed, complete]
 *         description: Filter shipments by status. Defaults to all active shipment statuses.
 *     responses:
 *       200:
 *         description: List of shipments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   dcc_shipment_ref:
 *                     type: string
 *                   vehicle_reg_no:
 *                     type: string
 *                   origin_location:
 *                     type: string
 *                   destination_location:
 *                     type: string
 *                   dep_origin_time:
 *                     type: string
 *                     format: date-time
 *                   arr_border1_time:
 *                     type: string
 *                     format: date-time
 *                   dep_border1_time:
 *                     type: string
 *                     format: date-time
 *                   arr_border2_time:
 *                     type: string
 *                     format: date-time
 *                   dep_border2_time:
 *                     type: string
 *                     format: date-time
 *                   arr_dest_time:
 *                     type: string
 *                     format: date-time
 *                   offloaded_time:
 *                     type: string
 *                     format: date-time
 *                   status:
 *                     type: string
 */
router.get('/shipments', subconShipmentController.getShipments);

router.get('/shipments/advance', subconController.listAdvanceRequests);

/**
 * @swagger
 * /api/subcon/shipmentPOD:
 *   post:
 *     summary: Get pod shipments for the authenticated subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: List of shipments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   arr_border2_time:
 *                     type: string
 *                     format: date-time
 *                   dep_border2_time:
 *                     type: string
 *                     format: date-time
 */
router.post('/shipmentPOD', subconShipmentController.getShipmentsPOD);


/**
 * @swagger
 * /api/subcon/shipments/{id}:
 *   get:
 *     summary: Get shipment order by id
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Shipment order details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 subcontractor_id:
 *                   type: integer
 *                 dcc_shipment_ref:
 *                   type: string
 *                 sap_doc_num:
 *                   type: integer
 *                 vehicle_id:
 *                   type: integer
 *                 origin_location:
 *                   type: string
 *                 destination_location:
 *                   type: string
 *                 dep_origin_time:
 *                   type: string
 *                   format: date-time
 *                 arr_border1_time:
 *                   type: string
 *                   format: date-time
 *                 dep_border1_time:
 *                   type: string
 *                   format: date-time
 *                 arr_border2_time:
 *                   type: string
 *                   format: date-time
 *                 dep_border2_time:
 *                   type: string
 *                   format: date-time
 *                 arr_dest_time:
 *                   type: string
 *                   format: date-time
 *                 offloaded_time:
 *                   type: string
 *                   format: date-time
 *                 gross_rate_lc:
 *                   type: number
 *                 gross_rate_sys:
 *                   type: number
 *                 status:
 *                   type: string
 *                 pod_document_url:
 *                   type: string
 *                 final_invoice_url:
 *                   type: string
 *                 last_sync_date:
 *                   type: string
 *                   format: date-time
 *                 createdate:
 *                   type: string
 *                   format: date-time
 *                 updatedate:
 *                   type: string
 *                   format: date-time
 *                 createdby:
 *                   type: integer
 *                 updatedby:
 *                   type: integer
 *                 log_inst:
 *                   type: integer
 *                 delivery_date:
 *                   type: string
 *                   format: date,
 *                 exception:
 *                   type: string
 *                 deliver_qty:
 *                   type: number
 *                 short_qty:
 *                   type: number
 *                 damage_qty:
 *                   type: number
 *                 receiver_name:
 *                   type: string
 *       404:
 *         description: Shipment order not found
 */
router.get('/shipments/:id', subconShipmentController.getShipmentById);

/**
 * @swagger
 * /api/subcon/shipments/{id}:
 *   put:
 *     summary: Update a shipment order
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dcc_shipment_ref:
 *                 type: string
 *               sap_doc_num:
 *                 type: integer
 *               vehicle_id:
 *                 type: integer
 *               origin_location:
 *                 type: string
 *               destination_location:
 *                 type: string
 *               dep_origin_time:
 *                 type: string
 *                 format: date-time
 *               arr_border1_time:
 *                 type: string
 *                 format: date-time
 *               dep_border1_time:
 *                 type: string
 *                 format: date-time
 *               arr_border2_time:
 *                 type: string
 *                 format: date-time
 *               dep_border2_time:
 *                 type: string
 *                 format: date-time
 *               arr_dest_time:
 *                 type: string
 *                 format: date-time
 *               offloaded_time:
 *                 type: string
 *                 format: date-time
 *               gross_rate_lc:
 *                 type: number
 *               gross_rate_sys:
 *                 type: number
 *               status:
 *                 type: string
 *               pod_document_url:
 *                 type: string
 *               final_invoice_url:
 *                 type: string
 *               last_sync_date:
 *                 type: string
 *                 format: date-time
 *               delivery_date:
 *                 type: string
 *                 format: date,
 *               exception:
 *                 type: string
 *               deliver_qty:
 *                 type: number
 *               short_qty:
 *                 type: number
 *               damage_qty:
 *                 type: number
 *               receiver_name:
 *                 type: string
 *               log_inst:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Shipment order updated
 *       409:
 *         description: Conflict - record was modified by another user
 */
router.put('/shipments/:id', validateShipmentOrderUpdate, subconShipmentController.updateShipmentOrder);

/**
 * @swagger
 * /api/subcon/shipments/{id}/upload-pod:
 *   post:
 *     summary: Upload POD documents for a shipment
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               podFile:
 *                 type: string
 *                 format: binary
 *               deliveryStatus:
 *                 type: string
 *               receiverName:
 *                 type: string
 *               deliveryDate:
 *                 type: string
 *                 format: date,
 *               exception:
 *                 type: string
 *               deliverQty:
 *                 type: number
 *               shortQty:
 *                 type: number
 *               damageQty:
 *                 type: number
 *     responses:
 *       200:
 *         description: Documents uploaded and sent.
 */
router.post('/shipments/:id/upload-pod', upload.single('podFile'), subconShipmentController.uploadPODDocuments);

/**
 * @swagger
 * /api/subcon/vehicle-status:
 *   get:
 *     summary: Get vehicle status from NG
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of vehicle Status
 */
router.get('/vehicle-status', subconVehicleController.listVehicleStatus);

/**
 * @swagger
 * /api/subcon/vehicles:
 *   get:
 *     summary: Get vehicles for the authenticated subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of vehicles
 */
router.get('/vehicles', subconVehicleController.listVehicles);

/**
 * @swagger
 * /api/subcon/vehicles/{id}:
 *   get:
 *     summary: Get vehicle by id
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Vehicle details
 */
router.get('/vehicles/:id', subconVehicleController.getVehicleById);

/**
 * @swagger
 * /api/subcon/subcontractors:
 *   get:
 *     summary: Get all subcontractors
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of subcontractors
 */
router.get('/subcontractors', subconSubcontractorController.listSubcontractors);

/**
 * @swagger
 * /api/subcon/subcontractors/{id}:
 *   get:
 *     summary: Get subcontractor by id
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Subcontractor details
 */
router.get('/subcontractors/:id', subconSubcontractorController.getSubcontractorById);

/**
 * @swagger
 * /api/subcon/subcontractors:
 *   post:
 *     summary: Create a new subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sap_card_code:
 *                 type: string
 *               company_name:
 *                 type: string
 *               email_address:
 *                 type: string
 *               phone_number:
 *                 type: string
 *               is_active:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Subcontractor created
 */
router.post('/subcontractors', validateSubcontractorCreate, subconSubcontractorController.createSubcontractor);

/**
 * @swagger
 * /api/subcon/subcontractors/{id}:
 *   put:
 *     summary: Update a subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Subcontractor updated
 */
router.put('/subcontractors/:id', validateSubcontractorUpdate, subconSubcontractorController.updateSubcontractor);

/**
 * @swagger
 * /api/subcon/subcontractors/{id}:
 *   delete:
 *     summary: Delete a subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Subcontractor deleted
 */
router.delete('/subcontractors/:id', subconSubcontractorController.deleteSubcontractor);

/**
 * @swagger
 * /api/subcon/vehicles:
 *   post:
 *     summary: Create a new vehicle
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               vehicle_reg_no:
 *                 type: string
 *               asset_type:
 *                 type: string
 *               max_payload_tonnes:
 *                 type: number
 *               sap_equip_code:
 *                 type: string
 *               dcc_ng_status:
 *                 type: string
 *               insurance_expiry_date:
 *                 type: string
 *                 format: date
 *               available_date:
 *                 type: string
 *                 format: date
 *               current_location:
 *                 type: string
 *               route_location:
 *                 type: string
 *               container_size:
 *                 type: string
 *               remarks:
 *                 type: string
 *     responses:
 *       201:
 *         description: Vehicle created
 */
router.post('/vehicles', validateVehicleCreate, subconVehicleController.createVehicle);

/**
 * @swagger
 * /api/subcon/vehicles/{id}:
 *   put:
 *     summary: Update a vehicle
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               vehicle_reg_no:
 *                 type: string
 *               asset_type:
 *                 type: string
 *               max_payload_tonnes:
 *                 type: number
 *               sap_equip_code:
 *                 type: string
 *               dcc_ng_status:
 *                 type: string
 *               insurance_expiry_date:
 *                 type: string
 *                 format: date
 *               available_date:
 *                 type: string
 *                 format: date
 *               current_location:
 *                 type: string
 *               route_location:
 *                 type: string
 *               container_size:
 *                 type: string
 *               remarks:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vehicle updated
 */
router.put('/vehicles/:id', validateVehicleUpdate, subconVehicleController.updateVehicle);

/**
 * @swagger
 * /api/subcon/incidents:
 *   get:
 *     summary: Get incidents for the authenticated subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: shipmentId
 *         schema:
 *           type: integer
 *         required: false
 *         description: Filter incidents by shipment ID
 *     responses:
 *       200:
 *         description: List of incidents
 */
router.get('/incidents', subconIncidentController.listIncidents);

/**
 * @swagger
 * /api/subcon/incidents/{id}:
 *   get:
 *     summary: Get an incident by id
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Incident details
 */
router.get('/incidents/:id', subconIncidentController.getIncidentById);

/**
 * @swagger
 * /api/subcon/incidents:
 *   post:
 *     summary: Create a new incident
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               shipment_id:
 *                 type: integer
 *               incident_type:
 *                 type: string
 *               incident_description:
 *                 type: string
 *               reported_at:
 *                 type: string
 *                 format: date-time
 *               is_resolved:
 *                 type: string
 *               severity:
 *                 type: string
 *               incident_location:
 *                 type: string
 *               resolution_notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Incident created
 */
router.post('/incidents', validateIncidentCreate, subconIncidentController.createIncident);

/**
 * @swagger
 * /api/subcon/incidents/{id}:
 *   put:
 *     summary: Update an incident
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Incident updated
 */
router.put('/incidents/:id', validateIncidentUpdate, subconIncidentController.updateIncident);

/**
 * @swagger
 * /api/subcon/incidents/{id}:
 *   delete:
 *     summary: Delete an incident
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Incident deleted
 */
router.delete('/incidents/:id', subconIncidentController.deleteIncident);

/**
 * @swagger
 * /api/subcon/vehicles/{id}:
 *   delete:
 *     summary: Delete a vehicle
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Vehicle deleted
 */
router.delete('/vehicles/:id', subconVehicleController.deleteVehicle);

/**
 * @swagger
 * /api/subcon/shipments/milestone:
 *   post:
 *     summary: Update shipment tracking milestones
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               data:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     shipmentId:
 *                       type: integer
 *                     milestoneField:
 *                       type: string
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *             required:
 *               - data
 *     responses:
 *       200:
 *         description: Milestones updated
 */
router.post('/shipments/milestone', subconController.updateMilestones);

/**
 * @swagger
 * /api/subcon/shipments/advance:
 *   post:
 *     summary: Request a financial advance
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Advance request created
 *   get:
 *     summary: List advance requests for the authenticated subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: shipmentId
 *         schema:
 *           type: integer
 *         required: false
 *         description: Filter advance requests by shipment ID
 *     responses:
 *       200:
 *         description: Advance requests
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       shipment_id:
 *                         type: integer
 *                       advance_type:
 *                         type: string
 *                       amount_requested_lc:
 *                         type: number
 *                       amount_requested_sys:
 *                         type: number
 *                       status:
 *                         type: string
 *                       sap_down_payment_ref:
 *                         type: string
 *                       requested_at:
 *                         type: string
 *                         format: date-time
 *                       remarks:
 *                         type: string
 *                       expense_id:
 *                         type: integer
 *                       sap_expense_lineid:
 *                         type: integer
 *                       subcontractor_id:
 *                         type: integer
 */
router.post('/shipments/advance', subconController.requestAdvance);

/**
 * @swagger
 * /api/subcon/shipments/advance/{id}:
 *   get:
 *     summary: Get an advance request by id
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Advance request details
 *       404:
 *         description: Advance request not found
 *   put:
 *     summary: Update an advance request
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               shipment_id:
 *                 type: integer
 *               advance_type:
 *                 type: string
 *               amount_requested_lc:
 *                 type: number
 *               amount_requested_sys:
 *                 type: number
 *               requested_at:
 *                 type: string
 *                 format: date-time
 *               remarks:
 *                 type: string
 *     responses:
 *       200:
 *         description: Advance request updated
 *       400:
 *         description: No editable fields provided
 *       404:
 *         description: Advance request or shipment not found
 *   delete:
 *     summary: Delete an advance request
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Advance request deleted
 *       404:
 *         description: Advance request not found
 */
router.get('/shipments/advance/:id', subconController.getAdvanceRequestById);
router.put('/shipments/advance/:id', subconController.updateAdvanceRequest);
router.delete('/shipments/advance/:id', subconController.deleteAdvanceRequest);

/**
 * @swagger
 * /api/subcon/demurrage-claims:
 *   get:
 *     summary: Get demurrage claims for the authenticated subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: shipmentId
 *         schema:
 *           type: integer
 *         description: Filter demurrage claims by shipment ID
 *     responses:
 *       200:
 *         description: List of demurrage claims
 *   post:
 *     summary: Create a new demurrage claim
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               shipment_id:
 *                 type: integer
 *               arrival_time:
 *                 type: string
 *                 format: date-time
 *               offloaded_time:
 *                 type: string
 *                 format: date-time
 *               turnaround_hours:
 *                 type: number
 *               free_hours:
 *                 type: number
 *               billable_hours:
 *                 type: number
 *               claim_amount:
 *                 type: number
 *               remarks:
 *                 type: string
 *               supporting_document_url:
 *                 type: string
 *               status:
 *                 type: string
 *               sap_document_no:
 *                 type: string
 *               sap_status:
 *                 type: string
 *     responses:
 *       201:
 *         description: Demurrage claim created
 */
router.get('/demurrage-claims', subconDemurrageClaimController.listDemurrageClaims);
router.post('/demurrage-claims', subconDemurrageClaimController.createDemurrageClaim);

/**
 * @swagger
 * /api/subcon/demurrage-claims/{id}:
 *   get:
 *     summary: Get a demurrage claim by id
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Demurrage claim details
 *   put:
 *     summary: Update a demurrage claim
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Demurrage claim updated
 *   delete:
 *     summary: Delete a demurrage claim
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Demurrage claim deleted
 */
router.get('/demurrage-claims/:id', subconDemurrageClaimController.getDemurrageClaimById);
router.put('/demurrage-claims/:id', subconDemurrageClaimController.updateDemurrageClaim);
router.delete('/demurrage-claims/:id', subconDemurrageClaimController.deleteDemurrageClaim);

/**
 * @swagger
 * /api/subcon/demurrage-claims/{id}/upload-document:
 *   post:
 *     summary: Upload supporting document for a demurrage claim
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               supportingDocument:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Supporting document uploaded
 */
router.post('/demurrage-claims/:id/upload-document', upload.single('supportingDocument'), subconDemurrageClaimController.uploadSupportingDocument);

/**
 * @swagger
 * /api/subcon/financials:
 *   get:
 *     summary: Get financial summary for the authenticated subcontractor
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Financial summary
 */
router.get('/financials', subconController.getFinancials);

/**
 * @swagger
 * /api/subcon/dashboard/overview:
 *   get:
 *     summary: Get Subcon dashboard overview
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard overview data
 */
router.get('/dashboard/overview', subconController.getDashboardOverview);

/**
 * @swagger
 * /api/subcon/action-center:
 *   get:
 *     summary: Get Subcon action center widgets
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Action center widget counts
 */
router.get('/action-center', subconController.getActionCenter);

/**
 * @swagger
 * /api/subcon/financials/upload:
 *   post:
 *     summary: Upload POD and invoice documents
 *     tags: [Subcon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               shipmentId:
 *                 type: integer
 *               invoiceNumber:
 *                 type: string
 *               pod:
 *                 type: string
 *                 format: binary
 *               invoice:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Documents uploaded
 */
router.post('/financials/upload', upload.fields([{ name: 'pod' }, { name: 'invoice' }]), subconController.uploadDocuments);

module.exports = router;

